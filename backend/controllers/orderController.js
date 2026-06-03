const { Order, Cart } = require('../models/Order');
const Product = require('../models/Product');
const { asyncHandler, AppError } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

// @desc  Create order
// @route POST /api/orders
exports.createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, notes } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) throw new AppError('Cart is empty', 400);

  // Validate stock
  const orderItems = [];
  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    if (!product) throw new AppError(`Product "${item.name}" not found`, 404);
    if (product.stock < item.quantity) throw new AppError(`Only ${product.stock} left in stock for ${product.name}`, 400);
    orderItems.push({ product: product._id, name: product.name, image: product.images[0]?.url || '', price: item.price, quantity: item.quantity });
  }

  const itemsPrice    = cart.totalPrice;
  const shippingPrice = itemsPrice >= 10000 ? 0 : 199;
  const taxPrice      = Math.round(itemsPrice * 0.18 * 100) / 100;
  const totalPrice    = itemsPrice + shippingPrice + taxPrice;

  const order = await Order.create({
    user: req.user._id, orderItems, shippingAddress, paymentMethod,
    itemsPrice, shippingPrice, taxPrice, totalPrice, notes,
    trackingNumber: `NX${uuidv4().split('-')[0].toUpperCase()}`
  });

  // Reduce stock
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
  }

  // Clear cart
  cart.items = [];
  await cart.save();

  res.status(201).json({ success: true, message: 'Order placed successfully! 🎮', order });
});

// @desc  Get my orders
// @route GET /api/orders/my-orders
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

// @desc  Get single order
// @route GET /api/orders/:id
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw new AppError('Order not found', 404);
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorised to view this order', 403);
  }
  res.json({ success: true, order });
});

// @desc  Cancel order
// @route PUT /api/orders/:id/cancel
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  if (order.user.toString() !== req.user._id.toString()) throw new AppError('Not authorised', 403);
  if (['Shipped', 'Delivered'].includes(order.orderStatus)) {
    throw new AppError('Cannot cancel order after it has been shipped', 400);
  }
  // Restore stock
  for (const item of order.orderItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }
  order.orderStatus = 'Cancelled';
  await order.save();
  res.json({ success: true, message: 'Order cancelled', order });
});

// ── Admin ─────────────────────────────────────────────────────────
// @desc  Get all orders (Admin)
// @route GET /api/orders
exports.getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = status ? { orderStatus: status } : {};
  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).populate('user', 'name email'),
    Order.countDocuments(query)
  ]);
  res.json({ success: true, orders, total });
});

// @desc  Update order status (Admin)
// @route PUT /api/orders/:id/status
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  order.orderStatus = status;
  if (status === 'Delivered') { order.deliveredAt = Date.now(); order.isPaid = true; order.paidAt = Date.now(); }
  await order.save();
  res.json({ success: true, message: `Order status updated to ${status}`, order });
});
