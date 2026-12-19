const express = require('express');
const adminController = require('../controllers/adminController');
const settingsController = require('../controllers/settingsController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');
const { uploadProductImage } = require('../middleware/uploadMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { productIdValidator, productBodyValidator } = require('../validators/productValidators');
const { categoryIdValidator, categoryBodyValidator } = require('../validators/categoryValidators');
const { orderIdValidator, updateOrderStatusValidator } = require('../validators/orderValidators');
const { updateSettingsValidator } = require('../validators/settingsValidators');

const router = express.Router();

// Protect all admin routes on the server
router.use(authenticate, requireAdmin);

// Dashboard stats
router.get('/stats', adminController.getStats);

// Products CRUD
router.get('/products', adminController.getAdminProducts);
router.post(
  '/products',
  uploadProductImage.single('image'),
  productBodyValidator,
  validateRequest,
  adminController.createProduct
);
router.put(
  '/products/:id',
  uploadProductImage.single('image'),
  productIdValidator,
  productBodyValidator,
  validateRequest,
  adminController.updateProduct
);
router.delete('/products/:id', productIdValidator, validateRequest, adminController.deleteProduct);

// Categories CRUD
router.post('/categories', categoryBodyValidator, validateRequest, adminController.createCategory);
router.put(
  '/categories/:id',
  categoryIdValidator,
  categoryBodyValidator,
  validateRequest,
  adminController.updateCategory
);
router.delete(
  '/categories/:id',
  categoryIdValidator,
  validateRequest,
  adminController.deleteCategory
);

// Orders management
router.get('/orders', adminController.getAdminOrders);
router.get('/orders/:id', orderIdValidator, validateRequest, adminController.getAdminOrderById);
router.patch(
  '/orders/:id/status',
  updateOrderStatusValidator,
  validateRequest,
  adminController.updateAdminOrderStatus
);

// Customers management
router.get('/customers', adminController.getAdminCustomers);
router.get('/customers/:id', adminController.getAdminCustomerById);

// Store settings (shipping fee, store info)
router.put('/settings', updateSettingsValidator, validateRequest, settingsController.updateSettings);

module.exports = router;
