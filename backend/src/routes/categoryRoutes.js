const express = require('express');
const categoryController = require('../controllers/categoryController');
const validateRequest = require('../middleware/validateRequest');
const { categoryIdValidator } = require('../validators/categoryValidators');

const router = express.Router();

router.get('/', categoryController.getCategories);
router.get('/:id', categoryIdValidator, validateRequest, categoryController.getCategoryById);

module.exports = router;
