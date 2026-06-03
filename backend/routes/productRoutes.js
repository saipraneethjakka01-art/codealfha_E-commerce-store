const express = require('express');
const router  = express.Router();
const { getProducts, getProduct, getFeatured, getCategories, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/featured',   getFeatured);
router.get('/categories', getCategories);
router.get('/',           getProducts);
router.get('/:id',        getProduct);
router.post('/',     protect, adminOnly, upload.array('images', 5), createProduct);
router.put('/:id',   protect, adminOnly, upload.array('images', 5), updateProduct);
router.delete('/:id',protect, adminOnly, deleteProduct);

module.exports = router;
