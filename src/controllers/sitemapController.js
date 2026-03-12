const dbConnect = require('../config/db');
const Post = require('../models/Post');
const Category = require('../models/Category');
const config = require('../config/config');

const sitemapController = {
    // GET /api/sitemap/ynews.xml - Yahoo & Investors.com news sitemap
    getYahooNewsSitemap: async (req, res) => {
        try {
            await dbConnect();

            const posts = await Post.find({
                $or: [
                    {
                        postType: 'news',
                        'newsMetadata.originalUrl': { $regex: 'yahoo.com', $options: 'i' },
                    },
                    {
                        postType: 'news',
                        'newsMetadata.originalUrl': { $regex: 'www.investors.com', $options: 'i' },
                    },
                ],
            }, 'slug updatedAt createdAt blogContent.title blogContent.detectedLanguage')
                .sort({ createdAt: -1 })
                .lean();

            const baseUrl = config.baseUrl;

            const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap-style.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
  ${posts
                .map((post) => {
                    const title = post.blogContent?.title || 'Untitled';
                    const language = post.blogContent?.detectedLanguage || 'en';
                    const publicationDate = new Date(post.createdAt || post.updatedAt).toISOString();

                    return `
  <url>
    <loc>${baseUrl}/${post.slug}</loc>
    <news:news>
      <news:publication>
        <news:name>Dunhill News</news:name>
        <news:language>${language}</news:language>
      </news:publication>
      <news:publication_date>${publicationDate}</news:publication_date>
      <news:title>${title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')}</news:title>
    </news:news>
  </url>`;
                })
                .join('')}
</urlset>`;

            return res.status(200).set('Content-Type', 'text/xml').send(sitemap);
        } catch (error) {
            console.error('Error generating Yahoo news sitemap:', error);
            return res.status(500).send('Error generating sitemap');
        }
    },

    // GET /api/sitemap/gnews.xml - Google News sitemap
    getGoogleNewsSitemap: async (req, res) => {
        try {
            await dbConnect();

            const posts = await Post.find({
                postType: 'news',
                'newsMetadata.originalUrl': { $regex: 'news.google.com', $options: 'i' },
            }, 'slug updatedAt createdAt blogContent.title blogContent.detectedLanguage')
                .sort({ createdAt: -1 })
                .lean();

            const baseUrl = config.baseUrl;

            const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap-style.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
  ${posts
                .map((post) => {
                    const title = post.blogContent?.title || 'Untitled';
                    const language = post.blogContent?.detectedLanguage || 'en';
                    const publicationDate = new Date(post.createdAt || post.updatedAt).toISOString();

                    return `
  <url>
    <loc>${baseUrl}/${post.slug}</loc>
    <news:news>
      <news:publication>
        <news:name>Dunhill News</news:name>
        <news:language>${language}</news:language>
      </news:publication>
      <news:publication_date>${publicationDate}</news:publication_date>
      <news:title>${title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')}</news:title>
    </news:news>
  </url>`;
                })
                .join('')}
</urlset>`;

            return res.status(200).set('Content-Type', 'text/xml').send(sitemap);
        } catch (error) {
            console.error('Error generating Google news sitemap:', error);
            return res.status(500).send('Error generating sitemap');
        }
    },

    // GET /api/sitemap/bnews.xml - Bing News sitemap
    getBingNewsSitemap: async (req, res) => {
        try {
            await dbConnect();

            const posts = await Post.find({
                postType: 'news',
                'newsMetadata.originalUrl': { $regex: 'bing.com', $options: 'i' },
            }, 'slug updatedAt createdAt blogContent.title blogContent.detectedLanguage')
                .sort({ createdAt: -1 })
                .lean();

            const baseUrl = config.baseUrl;

            const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap-style.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
  ${posts
                .map((post) => {
                    const title = post.blogContent?.title || 'Untitled';
                    const language = post.blogContent?.detectedLanguage || 'en';
                    const publicationDate = new Date(post.createdAt || post.updatedAt).toISOString();

                    return `
  <url>
    <loc>${baseUrl}/${post.slug}</loc>
    <news:news>
      <news:publication>
        <news:name>Dunhill News</news:name>
        <news:language>${language}</news:language>
      </news:publication>
      <news:publication_date>${publicationDate}</news:publication_date>
      <news:title>${title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')}</news:title>
    </news:news>
  </url>`;
                })
                .join('')}
</urlset>`;

            return res.status(200).set('Content-Type', 'text/xml').send(sitemap);
        } catch (error) {
            console.error('Error generating Bing news sitemap:', error);
            return res.status(500).send('Error generating sitemap');
        }
    },

    // GET /api/sitemap/posts.xml - All other posts sitemap
    getPostsSitemap: async (req, res) => {
        try {
            await dbConnect();

            const posts = await Post.find({
                $nor: [
                    {
                        postType: 'news',
                        'newsMetadata.originalUrl': { $regex: 'news.google.com', $options: 'i' },
                    },
                    {
                        postType: 'news',
                        'newsMetadata.originalUrl': { $regex: 'bing.com', $options: 'i' },
                    },
                    {
                        postType: 'news',
                        'newsMetadata.originalUrl': { $regex: 'yahoo.com', $options: 'i' },
                    },
                    {
                        postType: 'news',
                        'newsMetadata.originalUrl': { $regex: 'www.investors.com', $options: 'i' },
                    },
                ],
            }, 'slug updatedAt createdAt')
                .sort({ createdAt: -1 })
                .lean();

            const baseUrl = config.baseUrl;

            const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap-style.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${posts
                .map((post) => {
                    return `
  <url>
    <loc>${baseUrl}/${post.slug}</loc>
    <lastmod>${new Date(post.updatedAt || post.createdAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
                })
                .join('')}
</urlset>`;

            return res.status(200).set('Content-Type', 'text/xml').send(sitemap);
        } catch (error) {
            console.error('Error generating posts sitemap:', error);
            return res.status(500).send('Error generating sitemap');
        }
    },

    // GET /api/sitemap/categories.xml - Categories sitemap
    getCategoriesSitemap: async (req, res) => {
        try {
            await dbConnect();

            const categories = await Category.find({})
                .sort({ sequence: 1, name: 1 })
                .lean();

            const baseUrl = config.baseUrl;

            const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap-style.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${categories
                .map((category) => {
                    return `
  <url>
    <loc>${baseUrl}/category/${category.slug}</loc>
    <lastmod>${new Date(category.updatedAt || category.createdAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
                })
                .join('')}
</urlset>`;

            return res.status(200).set('Content-Type', 'text/xml').send(sitemap);
        } catch (error) {
            console.error('Error generating categories sitemap:', error);
            return res.status(500).send('Error generating sitemap');
        }
    }
};

module.exports = sitemapController;
