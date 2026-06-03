// ── Order Model ────────────────────────────────────────────────────
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     { type: String, required: true },
  image:    { type: String, required: true },
  price:    { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 }
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [orderItemSchema],
  shippingAddress: {
    fullName: { type: String, required: true },
    address:  { type: String, required: true },
    city:     { type: String, required: true },
    state:    { type: String, required: true },
    zipCode:  { type: String, required: true },
    country:  { type: String, default: 'India' },
    phone:    { type: String, required: true }
  },
  paymentMethod: {
    type: String,
    enum: ['COD', 'UPI', 'Card', 'EMI', 'NetBanking'],
    default: 'COD'
  },
  paymentResult: {
    id: String, status: String, update_time: String, email_address: String
  },
  itemsPrice:    { type: Number, required: true },
  shippingPrice: { type: Number, required: true, default: 0 },
  taxPrice:      { type: Number, required: true, default: 0 },
  totalPrice:    { type: Number, required: true },
  isPaid:        { type: Boolean, default: false },
  paidAt:        Date,
  orderStatus: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  deliveredAt:    Date,
  trackingNumber: String,
  notes:          String
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);

// ── Cart Model ─────────────────────────────────────────────────────
const cartItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     String,
  image:    String,
  price:    Number,
  quantity: { type: Number, required: true, min: 1, default: 1 }
});

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [cartItemSchema],
  totalPrice: { type: Number, default: 0 }
}, { timestamps: true });

cartSchema.pre('save', function(next) {
  this.totalPrice = this.items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  next();
});

const Cart = mongoose.model('Cart', cartSchema);

module.exports = { Order, Cart };
