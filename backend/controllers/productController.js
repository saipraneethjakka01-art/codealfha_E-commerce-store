const Product = require('../models/Product');
const { asyncHandler, AppError } = require('../middleware/auth');

// @desc  Get all products (with filter / search / sort / pagination)
// @route GET /api/products
exports.getProducts = asyncHandler(async (req, res) => {
  const { keyword, category, brand, minPrice, maxPrice, ratings, badge, featured, sort, page = 1, limit = 12 } = req.query;

  const query = {};
  if (keyword)   query.$text = { $search: keyword };
  if (category)  query.category = category;
  if (brand)     query.brand = { $regex: brand, $options: 'i' };
  if (badge)     query.badge = badge.toUpperCase();
  if (featured)  query.featured = true;
  if (ratings)   query.ratings = { $gte: Number(ratings) };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc')  sortOption = { price: 1 };
  if (sort === 'price_desc') sortOption = { price: -1 };
  if (sort === 'rating')     sortOption = { ratings: -1 };
  if (sort === 'popular')    sortOption = { numReviews: -1 };

  const pageNum  = Number(page);
  const limitNum = Number(limit);
  const skip     = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(query).sort(sortOption).skip(skip).limit(limitNum),
    Product.countDocuments(query)
  ]);

  res.json({
    success: true, products,
    pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum), limit: limitNum }
  });
});

// @desc  Get single product + related
// @route GET /api/products/:id
exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('reviews.user', 'name avatar');
  if (!product) throw new AppError('Product not found', 404);

  const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(6);
  res.json({ success: true, product, related });
});

// @desc  Get featured products
// @route GET /api/products/featured
exports.getFeatured = asyncHandler(async (req, res) => {
  const products = await Product.find({ featured: true }).limit(8);
  res.json({ success: true, products });
});

// @desc  Get categories list
// @route GET /api/products/categories
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category');
  res.json({ success: true, categories });
});

// @desc  Create product (Admin)
// @route POST /api/products
exports.createProduct = asyncHandler(async (req, res) => {
  req.body.seller = req.user._id;

  if (req.files && req.files.length > 0) {
    req.body.images = req.files.map(f => ({ url: `/uploads/${f.filename}`, public_id: f.filename }));
  }
  if (!req.body.images || req.body.images.length === 0) {
    req.body.images = [{ url: `https://picsum.photos/seed/${Date.now()}/400/400`, public_id: 'placeholder' }];
  }

  const product = await Product.create(req.body);
  res.status(201).json({ success: true, message: 'Product created', product });
});

// @desc  Update product (Admin)
// @route PUT /api/products/:id
exports.updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  if (req.files && req.files.length > 0) {
    req.body.images = req.files.map(f => ({ url: `/uploads/${f.filename}`, public_id: f.filename }));
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json({ success: true, message: 'Product updated', product });
});

// @desc  Delete product (Admin)
// @route DELETE /api/products/:id
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
});
