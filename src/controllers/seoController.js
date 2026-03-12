const dbConnect = require('../config/db');
const SEO = require('../models/SEO');

const seoController = {
    // GET /api/seo - Get SEO settings
    getSEO: async (req, res) => {
        try {
            await dbConnect();
            const seo = await SEO.findOne({});
            
            if (!seo) {
                return res.status(404).json({
                    success: false,
                    error: 'SEO settings not found'
                });
            }
            
            return res.status(200).json({
                success: true,
                data: seo
            });
        } catch (error) {
            return res.status(400).json({
                success: false,
                error: error.message
            });
        }
    },

    // POST /api/seo - Create or Update SEO settings
    createOrUpdateSEO: async (req, res) => {
        try {
            await dbConnect();
            
            // Check if SEO document exists
            const existingSEO = await SEO.findOne({});
            
            if (existingSEO) {
                // Update existing
                const updatedSEO = await SEO.findByIdAndUpdate(
                    existingSEO._id,
                    req.body,
                    { new: true, runValidators: true }
                );
                
                return res.status(200).json({
                    success: true,
                    data: updatedSEO
                });
            } else {
                // Create new
                const seo = await SEO.create(req.body);
                return res.status(201).json({
                    success: true,
                    data: seo
                });
            }
        } catch (error) {
            return res.status(400).json({
                success: false,
                error: error.message
            });
        }
    },

    // PUT /api/seo - Update SEO settings
    updateSEO: async (req, res) => {
        try {
            await dbConnect();
            
            const existingSEO = await SEO.findOne({});
            
            if (!existingSEO) {
                return res.status(404).json({
                    success: false,
                    error: 'SEO settings not found'
                });
            }
            
            const updatedSEO = await SEO.findByIdAndUpdate(
                existingSEO._id,
                req.body,
                { new: true, runValidators: true }
            );
            
            return res.status(200).json({
                success: true,
                data: updatedSEO
            });
        } catch (error) {
            return res.status(400).json({
                success: false,
                error: error.message
            });
        }
    }
};

module.exports = seoController;
