const express = require('express');
const postsRoutes = require('./postsRoutes');
const categoriesRoutes = require('./categoriesRoutes');
const seoRoutes = require('./seoRoutes');
const sitemapRoutes = require('./sitemapRoutes');

const router = express.Router();

// Mount routes
router.use('/posts', postsRoutes);
router.use('/categories', categoriesRoutes);
router.use('/seo', seoRoutes);
router.use('/sitemap', sitemapRoutes);

module.exports = router;
