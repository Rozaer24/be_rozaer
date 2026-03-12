const express = require('express');
const seoController = require('../controllers/seoController');

const router = express.Router();

// GET /api/seo - Get SEO settings
router.get('/', seoController.getSEO);

// POST /api/seo - Create or update SEO settings
router.post('/', seoController.createOrUpdateSEO);

// PUT /api/seo - Update SEO settings
router.put('/', seoController.updateSEO);

module.exports = router;
