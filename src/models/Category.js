const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please provide a category name'],
            unique: true,
        },
        slug: {
            type: String,
            required: [true, 'Please provide a slug'],
            unique: true,
        },
        description: {
            type: String,
        },
        sequence: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
        collection: 'Categories',
    }
);

module.exports = mongoose.models.Category || mongoose.model('Category', CategorySchema);
