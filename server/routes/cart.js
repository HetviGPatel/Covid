const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Temporary in-memory cart (replace with database in production)
let carts = {};

// Helper function to initialize cart
const initializeCart = (sessionId) => {
  if (!carts[sessionId]) {
    carts[sessionId] = { items: [], total: 0 };
  }
};

// Get cart
router.get('/', (req, res) => {
  const sessionId = req.headers['x-session-id'] || 'default';
  initializeCart(sessionId);
  res.json(carts[sessionId]);
});

// Add item to cart
router.post('/add', async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const sessionId = req.headers['x-session-id'] || 'default';
    initializeCart(sessionId);
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    const cart = carts[sessionId];
    const existingItem = cart.items.find(item => item.productId.toString() === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity || 1;
    } else {
      cart.items.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity || 1
      });
    }
    
    // Update total
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update cart item quantity  nope 
router.put('/update/:productId', (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const sessionId = req.headers['x-session-id'] || 'default';
  
  if (!carts[sessionId]) {
    return res.status(404).json({ message: 'Cart not found' });
  }
  
  const cart = carts[sessionId];
  const item = cart.items.find(item => item.productId.toString() === productId);
  
  if (!item) {
    return res.status(404).json({ message: 'Item not found in cart' });
  }
  
  item.quantity = quantity;
  cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  res.json(cart);
});

// Remove item from cart
router.delete('/remove/:productId', (req, res) => {
  const { productId } = req.params;
  const sessionId = req.headers['x-session-id'] || 'default';
  
  if (!carts[sessionId]) {
    return res.status(404).json({ message: 'Cart not found' });
  }
  
  carts[sessionId].items = carts[sessionId].items.filter(
    item => item.productId.toString() !== productId
  );
  
  carts[sessionId].total = carts[sessionId].items.reduce(
    (sum, item) => sum + (item.price * item.quantity), 0
  );
  
  res.json(carts[sessionId]);
});

module.exports = router;