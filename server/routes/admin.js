const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const Product = require('../models/Product');
const Review = require('../models/Review');
const User = require('../models/User');
// const Order = require('../models/Order'); // ⚡ required for sales stats

// ================== VERIFY FUNCTIONS ==================
const JWT_SECRET = process.env.JWT_SECRET || "covid"; // keep this in .env in production

// Verify JWT token
function verifyToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1]; // Expecting "Bearer <token>"
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // attach decoded payload to request
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
}

// Verify admin role
function verifyAdmin(req, res, next) {
  const role = req.user?.role || req.user?.user?.role;
  
  if (role !== 'admin') {
    console.warn("🚨 Admin check failed. Token payload:", req.user);
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admins only.'
    });
  }
  next();
}
// ======================================================
 
// Test admin token
router.get('/test-admin-token', (req, res) => {
  const token = jwt.sign(
    { 
      user: {  
        id: "dummyAdminId", 
        role: "admin"  
      } 
    },
    JWT_SECRET,
    { expiresIn: "1d" }
  );
  res.json({ success: true, token });
});

// ======================================================
// ✅ User stats (monthly signup count)
router.get('/users/stats', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const patientCount = await User.countDocuments({ role: "patient" });
    const hospitalCount = await User.countDocuments({ role: "hospital" });

    res.json({
      success: true,
      data: {
        patients: patientCount,
        hospitals: hospitalCount
      }
    });
  } catch (err) {
    console.error("Error fetching user stats:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching user stats"
    });
  }
});


// ✅ Sales by category
// ✅ Sales (actually stock) by category using only Product model
router.get('/sales/categories', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const sales = await Product.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$category", "Uncategorized"] }, // fallback
          totalStock: { $sum: { $ifNull: ["$stock", 0] } }  // safe sum
        }
      },
      { $sort: { totalStock: -1 } }
    ]);

    res.json({
      success: true,
      data: sales.map(s => ({
        category: s._id,
        totalStock: s.totalStock
      }))
    });
  } catch (err) {
    console.error("❌ Error fetching stock stats:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching stock stats"
    });
  }
});

// ======================================================
// Existing routes…

// Get hospitals with few reviews (admin only)
router.get('/reviews/low-review-hospitals', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const minReviewThreshold = 5;

    const hospitals = await Review.aggregate([
      {
        $group: {
          _id: "$hospital",
          reviewCount: { $sum: 1 },
          latestReview: { $max: "$createdAt" }
        }
      },
      { $match: { reviewCount: { $lt: minReviewThreshold } } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "hospitalInfo"
        }
      },
      { $unwind: "$hospitalInfo" },
      { $match: { "hospitalInfo.role": "hospital" } },
      {
        $project: {
          hospitalId: "$_id",
          hospitalName: "$hospitalInfo.name",
          email: "$hospitalInfo.email",
          reviewCount: 1,
          latestReview: 1,
          _id: 0
        }
      }
    ]);

    res.json({
      success: true,
      data: hospitals,
      threshold: minReviewThreshold
    });
  } catch (err) {
    console.error("Error fetching low review hospitals:", err);
    res.status(500).json({
      success: false,
      message: "Server error while fetching review data"
    });
  }
});

// Products CRUD
router.get('/products', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const products = await Product.find();
    res.json({ success: true, data: products });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching products' });
  }
});

router.post('/products', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { name, description, price, category, stock, image } = req.body;
    const product = new Product({
      name,
      description,
      price,
      category,
      stock: stock || 0,
      image: image || '/images/placeholder-product.jpg'
    });
    await product.save();
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating product' });
  }
});

router.put('/products/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedProduct) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: updatedProduct });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating product' });
  }
});

router.delete('/products/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting product' });
  }
});

// Users
router.get('/users', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching users' });
  }
});

const Purchase = require('../models/Purchase'); // ✅ import purchase model

// ======================================================
// ✅ Purchase Stats (by category + action)
router.get('/purchases/stats', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const stats = await Purchase.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$category", "Uncategorized"] },
          totalQuantity: { $sum: "$quantity" },
          totalValue: { $sum: { $multiply: ["$price", "$quantity"] } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: stats.map(s => ({
        category: s._id,
        totalQuantity: s.totalQuantity,
        totalValue: s.totalValue,
        count: s.count
      }))
    });
  } catch (err) {
    console.error("❌ Error fetching purchase stats:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching purchase stats"
    });
  }
});



module.exports = router;
