const express = require('express');
const categoriesController = require('../controllers/categoriesController');

const router = express.Router();

// GET /api/categories - Get all categories
router.get('/', categoriesController.getCategories);

// POST /api/categories - Create new category
router.post('/', categoriesController.createCategory);

module.exports = router;
