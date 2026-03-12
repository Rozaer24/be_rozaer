const dbConnect = require('../config/db');
const Post = require('../models/Post');

const postsController = {
    // GET /api/posts - Get posts with pagination and filtering
    getPosts: async (req, res) => {
        await dbConnect();

        const { slug, categorySlug, page = 1, limit = 10 } = req.query;

        try {
            // Scenario 1: Single Post by Slug
            if (slug) {
                const post = await Post.findOne({ slug }).lean();
                if (!post) {
                    return res.status(404).json({
                        success: false,
                        error: 'Post not found'
                    });
                }
                return res.status(200).json({ success: true, post });
            }

            // Scenario 2: List Posts (with Pagination & Category Filter)
            const query = {};
            if (categorySlug) {
                query.categorySlug = categorySlug;
            }

            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit, 10);
            const skip = (pageNum - 1) * limitNum;

            // Debug: Log the query and sorting info
            console.log('Fetching posts with query:', query, 'page:', pageNum, 'limit:', limitNum);

            // Use aggregation to properly handle string dates and sort correctly
            const pipeline = [
                ...(Object.keys(query).length > 0 ? [{ $match: query }] : []),
                {
                    $addFields: {
                        parsedCreatedAt: {
                            $cond: [
                                { $eq: [{ $type: '$createdAt' }, 'string'] },
                                { $toDate: '$createdAt' },
                                '$createdAt'
                            ]
                        }
                    }
                },
                { $sort: { parsedCreatedAt: -1 } },
                { $skip: skip },
                { $limit: limitNum },
                {
                    $project: {
                        parsedCreatedAt: 0
                    }
                }
            ];

            const [posts, totalPosts] = await Promise.all([
                Post.aggregate(pipeline),
                Post.countDocuments(query),
            ]);

            // Debug: Log result count
            console.log(`Found ${posts.length} posts out of ${totalPosts} total`);
            if (posts.length > 0) {
                console.log('First post createdAt:', posts[0].createdAt);
                console.log('Last post createdAt:', posts[posts.length - 1].createdAt);
            }

            const totalPages = Math.ceil(totalPosts / limitNum);

            return res.status(200).json({
                success: true,
                posts,
                pagination: {
                    currentPage: pageNum,
                    totalPages,
                    totalPosts,
                    hasNextPage: pageNum < totalPages,
                    hasPrevPage: pageNum > 1,
                },
            });
        } catch (error) {
            console.error('Error fetching posts:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal Server Error'
            });
        }
    },

    // GET /api/posts/search - Search posts by query
    searchPosts: async (req, res) => {
        await dbConnect();

        const { q, limit = 6 } = req.query;

        if (!q || q.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Search query is required'
            });
        }

        try {
            const limitNum = parseInt(limit, 10);
            const regex = new RegExp(q.trim(), 'i');

            const posts = await Post.find({
                $or: [
                    { 'blogContent.title': regex },
                    { 'blogContent.metaDescription': regex },
                    { 'blogContent.targetKeyword': regex },
                ]
            })
                .select('slug blogContent.title blogContent.metaDescription firebaseImages categorySlug createdAt')
                .sort({ createdAt: -1 }) // Simple sort works best
                .limit(limitNum)
                .lean();

            return res.status(200).json({
                success: true,
                posts,
                total: posts.length,
            });
        } catch (error) {
            console.error('Error searching posts:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal Server Error'
            });
        }
    }
};

module.exports = postsController;
