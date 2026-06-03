// ═══════════════════════════════════════════════════
// Cart Controller
// ═══════════════════════════════════════════════════
const { Cart } = require('../models/Order');
const Product  = require('../models/Product');
const User     = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/auth');

exports.getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price images stock');
  if (!cart) cart = { items: [], totalPrice: 0 };
  res.json({ success: true, cart });
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);
  if (product.stock < quantity) throw new AppError(`Only ${product.stock} in stock`, 400);

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  const existing = cart.items.find(i => i.product.toString() === productId);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, product.stock);
  } else {
    cart.items.push({
      product: productId, name: product.name,
      image: product.images[0]?.url || '',
      price: product.discountPrice > 0 ? product.discountPrice : product.price,
      quantity
    });
  }
  await cart.save();
  await cart.populate('items.product', 'name price images stock');
  res.json({ success: true, message: 'Added to cart', cart });
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found', 404);

  const item = cart.items.find(i => i.product.toString() === req.params.productId);
  if (!item) throw new AppError('Item not in cart', 404);

  if (quantity <= 0) {
    cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
  } else {
    const product = await Product.findById(req.params.productId);
    item.quantity = Math.min(quantity, product.stock);
  }
  await cart.save();
  res.json({ success: true, message: 'Cart updated', cart });
});

exports.removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found', 404);
  cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
  await cart.save();
  res.json({ success: true, message: 'Item removed', cart });
});

exports.clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], totalPrice: 0 });
  res.json({ success: true, message: 'Cart cleared' });
});

// ═══════════════════════════════════════════════════
// Review Controller
// ═══════════════════════════════════════════════════
exports.addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || !comment) throw new AppError('Rating and comment required', 400);

  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError('Product not found', 404);

  const existingIdx = product.reviews.findIndex(r => r.user.toString() === req.user._id.toString());
  const reviewData  = { user: req.user._id, name: req.user.name, rating: Number(rating), comment };

  if (existingIdx > -1) product.reviews[existingIdx] = reviewData;
  else { product.reviews.push(reviewData); product.numReviews = product.reviews.length; }

  product.ratings = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;
  await product.save();

  res.json({ success: true, message: 'Review submitted', ratings: product.ratings, numReviews: product.numReviews });
});

exports.deleteReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError('Product not found', 404);

  const review = product.reviews.id(req.params.reviewId);
  if (!review) throw new AppError('Review not found', 404);
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorised', 403);
  }

  review.deleteOne();
  product.numReviews = product.reviews.length;
  product.ratings = product.reviews.length > 0
    ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length : 0;
  await product.save();
  res.json({ success: true, message: 'Review deleted' });
});

// ═══════════════════════════════════════════════════
// Wishlist Controller
// ═══════════════════════════════════════════════════
exports.getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'name price discountPrice images ratings numReviews category brand stock badge');
  res.json({ success: true, wishlist: user.wishlist });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError('Product not found', 404);

  const user  = await User.findById(req.user._id);
  const index = user.wishlist.indexOf(req.params.productId);
  if (index > -1) { user.wishlist.splice(index, 1); await user.save(); return res.json({ success: true, message: 'Removed from wishlist', added: false }); }
  user.wishlist.push(req.params.productId);
  await user.save();
  res.json({ success: true, message: 'Added to wishlist', added: true });
});

// ═══════════════════════════════════════════════════
// Admin Controller
// ═══════════════════════════════════════════════════
const { Order } = require('../models/Order');

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalProducts, totalOrders, allOrders, recentOrders, recentUsers, categoryStats, monthlyRevenue, orderStatusStats, topProducts] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.find({}, 'totalPrice orderStatus'),
    Order.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name email'),
    User.find().sort({ createdAt: -1 }).limit(10).select('-password'),
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' }, createdAt: { $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $unwind: '$orderItems' },
      { $group: { _id: '$orderItems.product', totalSold: { $sum: '$orderItems.quantity' }, revenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } } } },
      { $sort: { totalSold: -1 } }, { $limit: 5 },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $project: { name: '$product.name', image: { $arrayElemAt: ['$product.images.url', 0] }, totalSold: 1, revenue: 1 } }
    ])
  ]);

  const totalRevenue = allOrders.filter(o => o.orderStatus !== 'Cancelled').reduce((s, o) => s + o.totalPrice, 0);

  res.json({
    success: true,
    stats: { totalUsers, totalProducts, totalOrders, totalRevenue: Math.round(totalRevenue * 100) / 100 },
    recentOrders, recentUsers, categoryStats, monthlyRevenue, orderStatusStats, topProducts
  });
});

exports.getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const query = search
    ? { $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] }
    : {};
  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).select('-password'),
    User.countDocuments(query)
  ]);
  res.json({ success: true, users, total });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { role, isActive }, { new: true, runValidators: true }).select('-password');
  res.json({ success: true, message: 'User updated', user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted' });
});
