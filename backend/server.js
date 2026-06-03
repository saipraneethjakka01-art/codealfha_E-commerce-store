/**
 * NEXUS Gaming — Backend API Server
 * Express + MongoDB
 */
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// ── Allowed Origins (add your Netlify URL here) ─────────────────────
const allowedOrigins = [
  'https://nexus-gaming.netlify.app',   // ← Production frontend
  'http://localhost:3000',               // ← Local dev
  'http://localhost:5500',               // ← VS Code Live Server
  'http://127.0.0.1:5500',
  'http://127.0.0.1:3000'
];

// ── Middleware ──────────────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (Postman, curl, mobile apps)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked: ${origin} not in allowed list`));
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── API Routes ──────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders',   require('./routes/orderRoutes'));
app.use('/api/cart',     require('./routes/cartRoutes'));
app.use('/api/users',    require('./routes/userRoutes'));
app.use('/api/reviews',  require('./routes/reviewRoutes'));
app.use('/api/admin',    require('./routes/adminRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));

// Health check
app.get('/api/health', (req, res) =>
  res.json({
    success: true,
    message: 'NEXUS Gaming API is running 🎮',
    env: process.env.NODE_ENV,
    frontend: 'https://nexus-gaming.netlify.app'
  })
);

// 404
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} not found` })
);

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({ success: false, message: `${field} already exists` });
  }
  if (err.name === 'ValidationError') {
    const msg = Object.values(err.errors).map(e => e.message).join(', ');
    return res.status(400).json({ success: false, message: msg });
  }
  if (err.name === 'JsonWebTokenError')
    return res.status(401).json({ success: false, message: 'Invalid token' });
  if (err.name === 'TokenExpiredError')
    return res.status(401).json({ success: false, message: 'Token expired, please login again' });
  if (err.name === 'CastError')
    return res.status(404).json({ success: false, message: 'Resource not found' });
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ── Database + Start ────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nexus_gaming';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected:', mongoose.connection.host);
    app.listen(PORT, () => {
      console.log(`🚀 NEXUS API running    → https://nexus-gaming-api.railway.app`);
      console.log(`📖 Health check         → https://nexus-gaming-api.railway.app/api/health`);
      console.log(`🌐 Frontend allowed     → https://nexus-gaming.netlify.app`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

module.exports = app;
