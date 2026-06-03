const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:    { type: String, required: true },
  rating:  { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  description: { type: String, required: [true, 'Description is required'] },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  discountPrice: { type: Number, default: 0 },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Laptops', 'Desktops', 'Monitors', 'Keyboards', 'Mice', 'Headsets', 'Controllers', 'Accessories', 'PC Parts']
  },
  brand: { type: String, required: [true, 'Brand is required'] },
  stock: { type: Number, required: true, min: 0, default: 0 },
  images: [{
    url:       { type: String, required: true },
    public_id: String
  }],
  badge:      { type: String, enum: ['', 'NEW', 'HOT', 'SALE'], default: '' },
  featured:   { type: Boolean, default: false },
  ratings:    { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  reviews:    [reviewSchema],
  tags:       [String],
  specifications: { type: mongoose.Schema.Types.Mixed },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Text search index
productSchema.index({ name: 'text', description: 'text', brand: 'text', category: 'text' });

// Virtual: discount %
productSchema.virtual('discountPercent').get(function() {
  if (this.discountPrice && this.discountPrice < this.price) {
    return Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }
  return 0;
});

productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
