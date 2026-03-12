const dbConnect = require('../config/db');
const Category = require('../models/Category');

const categoriesController = {
    // GET /api/categories - Get all categories
    getCategories: async (req, res) => {
        try {
            await dbConnect();
            // Sort by sequence ascending, then by name
            const categories = await Category.find({}).sort({ sequence: 1, name: 1 });
            return res.status(200).json({ 
                success: true, 
                data: categories 
            });
        } catch (error) {
            return res.status(400).json({ 
                success: false, 
                error: error.message 
            });
        }
    },

    // POST /api/categories - Create new category
    createCategory: async (req, res) => {
        try {
            await dbConnect();
            const category = await Category.create(req.body);
            return res.status(201).json({ 
                success: true, 
                data: category 
            });
        } catch (error) {
            return res.status(400).json({ 
                success: false, 
                error: error.message 
            });
        }
    }
};

module.exports = categoriesController;
