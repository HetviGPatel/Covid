require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const productRoutes = require('./routes/products'); 
const cartRoutes = require('./routes/cart');
const authRoutes = require('./routes/user'); 
const bedsRoutes = require('./routes/beds');        // <-- For hospital beds
const bookingsRoutes = require('./routes/bookings'); // <-- For bookings
const hospitalRoutes = require('./routes/hospitals');
const bedsPublicRoutes = require('./routes/bedsPublic');
const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'] // Add this
}));
app.use(express.json());
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// MongoDB connection
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/covid_shield_shop';
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ MongoDB connected successfully!');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('Retrying connection in 5 seconds...');
    setTimeout(connectDB, 5000);
  }
};

// Routes
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/users', authRoutes);

// ADD THESE FOR HOSPITAL DASHBOARD functionality
app.use('/api/hospital/beds', bedsRoutes);        // <--- This is what your React is calling
app.use('/api/bookings', bookingsRoutes);

app.use('/api/hospitals', hospitalRoutes);
app.use('/api/beds', bedsPublicRoutes);
const reviewRoutes = require('./routes/reviews');


app.use('/api/reviews', reviewRoutes);
const adminRoutes = require('./routes/admin'); // make sure the file is saved as admin.js
app.use('/api/admin', adminRoutes);



// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Production setup for static frontend
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist', 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('💥 Error:', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server after DB connection
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}).catch(err => {
  console.error('Failed to connect to MongoDB', err);
  process.exit(1);
});
