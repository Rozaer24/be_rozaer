const express = require('express');
const sitemapController = require('../controllers/sitemapController');

const router = express.Router();

// GET /api/sitemap/ynews.xml - Yahoo & Investors.com news sitemap
router.get('/ynews.xml', sitemapController.getYahooNewsSitemap);

// GET /api/sitemap/gnews.xml - Google News sitemap
router.get('/gnews.xml', sitemapController.getGoogleNewsSitemap);

// GET /api/sitemap/bnews.xml - Bing News sitemap
router.get('/bnews.xml', sitemapController.getBingNewsSitemap);

// GET /api/sitemap/posts.xml - All other posts sitemap
router.get('/posts.xml', sitemapController.getPostsSitemap);

// GET /api/sitemap/categories.xml - Categories sitemap
router.get('/categories.xml', sitemapController.getCategoriesSitemap);

module.exports = router;
