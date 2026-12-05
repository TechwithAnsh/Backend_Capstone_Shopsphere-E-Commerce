const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { register, login } = require('../controllers/authController');
const {
  getCategories,
  createCategory,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const {
  getCart,
  upsertCartItem,
  removeCartItem,
  getWishlist,
  toggleWishlist,
  getAddresses,
  addAddress,
  placeOrder,
  getMyOrders,
  cancelOrder,
  getAdminOverview,
  updateOrderStatus,
} = require('../controllers/cartOrderController');

router.post('/auth/register', register);
router.post('/auth/login', login);

router.get('/categories', getCategories);
router.post('/categories', protect, adminOnly, createCategory);
router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.post('/products', protect, adminOnly, createProduct);
router.put('/products/:id', protect, adminOnly, updateProduct);
router.delete('/products/:id', protect, adminOnly, deleteProduct);

router.get('/cart', protect, getCart);
router.post('/cart', protect, upsertCartItem);
router.delete('/cart/:productId', protect, removeCartItem);

router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/:productId', protect, toggleWishlist);

router.get('/addresses', protect, getAddresses);
router.post('/addresses', protect, addAddress);

router.post('/orders', protect, placeOrder);
router.get('/orders/my', protect, getMyOrders);
router.patch('/orders/:id/cancel', protect, cancelOrder);

router.get('/admin/overview', protect, adminOnly, getAdminOverview);
router.patch('/orders/:id/status', protect, adminOnly, updateOrderStatus);

module.exports = router;
