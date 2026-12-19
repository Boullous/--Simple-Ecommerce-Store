const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const {
  cartItemsValidator,
  createOrderValidator,
  orderIdValidator,
} = require('../validators/orderValidators');

const router = express.Router();

// Public/customer cart synchronization against real DB prices, stock & shipping fee
router.post('/validate-cart', cartItemsValidator, validateRequest, orderController.validateCartHandler);

// Protected customer order endpoints
router.post('/', authenticate, createOrderValidator, validateRequest, orderController.createOrderHandler);
router.get('/my-orders', authenticate, orderController.getMyOrders);
router.get('/:id', authenticate, orderIdValidator, validateRequest, orderController.getOrderByIdHandler);

module.exports = router;
