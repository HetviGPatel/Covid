

// routes/products.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// ✅ Get products with filters
router.get('/', async (req, res) => {
  try {
    const { category, minPrice, maxPrice, sort } = req.query;
    let query = {};

    if (category && category !== 'All') query.category = category;

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let sortOption = { createdAt: -1 };
    switch (sort) {
      case 'price-low': sortOption = { price: 1 }; break;
      case 'price-high': sortOption = { price: -1 }; break;
      case 'name-asc': sortOption = { name: 1 }; break;
      case 'name-desc': sortOption = { name: -1 }; break;
    }

    const products = await Product.find(query).sort(sortOption);
    res.json(products || []);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json([]);
  }
});

// ✅ Get distinct categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(['All', ...(categories || [])]);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json(['All']);
  }
});




const Purchase = require('../models/Purchase'); // ✅ Import Purchase model
// ✅ Update stock after checkout
router.post('/update-stock', async (req, res) => {
  try {
    const { items } = req.body; // [{ productId, quantity }]
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid items data' });
    }

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;

      // Prevent negative stock
      if (product.stock !== undefined) {
        if (product.stock < item.quantity) {
          return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
        }

        // ✅ Deduct stock
        product.stock -= item.quantity;
        await product.save();

        // ✅ Log confirmed purchase in Purchase collection
        try {
          await Purchase.create({
            name: product.name,
            price: product.price,
            category: product.category || 'Uncategorized',
            quantity: item.quantity,
            createdAt: new Date() // useful for analytics
          });
        } catch (err) {
          console.error(`Error saving purchase log for ${product.name}:`, err);
        }
      } else {
        console.warn(`Stock field missing for product ${product._id}`);
      }
    }

    res.json({ success: true, message: 'Stock updated & purchases logged successfully' });
  } catch (err) {
    console.error('Stock update error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});
module.exports = router;
