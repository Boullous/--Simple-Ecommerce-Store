const express = require('express');
const productController = require('../controllers/productController');
const validateRequest = require('../middleware/validateRequest');
const { productIdValidator } = require('../validators/productValidators');

const router = express.Router();

router.get('/', productController.getProducts);
router.get('/:id', productIdValidator, validateRequest, productController.getProductById);

module.exports = router;
