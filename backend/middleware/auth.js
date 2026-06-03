const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ── Protect: verify JWT ─────────────────────────────────────────────
exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorised — no token' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'nexus_secret');
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }
    if (!req.user.isActive) {
      return res.status(401).json({ success: false, message: 'Account suspended' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Not authorised — invalid token' });
  }
};

// ── Admin only ──────────────────────────────────────────────────────
exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(403).json({ success: false, message: 'Admin access required' });
};

// ── Generate JWT ────────────────────────────────────────────────────
exports.generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'nexus_secret', {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });

// ── Async handler wrapper ───────────────────────────────────────────
exports.asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// ── Custom error ────────────────────────────────────────────────────
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}
exports.AppError = AppError;
