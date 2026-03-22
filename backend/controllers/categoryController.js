const Category = require('../models/Category');
const Product = require('../models/Product');

exports.createCategory = async (req, res) => {
    try {
        const { name, attributes } = req.body;

        // Validate required fields
        if (!name) {
            return res.status(400).json({ message: "Category name is required" });
        }

        // Check if category already exists
        const existingCategory = await Category.findOne({ name });
        if (existingCategory) {
            return res.status(400).json({ message: "Category with this name already exists" });
        }

        // Validate attributes
        if (attributes && Array.isArray(attributes)) {
            for (const attr of attributes) {
                if (!attr.name) {
                    return res.status(400).json({ message: "Attribute name is required" });
                }
                if (!['string', 'number', 'boolean'].includes(attr.type)) {
                    return res.status(400).json({ message: "Attribute type must be string, number, or boolean" });
                }
            }
        }

        const category = await Category.create(req.body);
        res.status(201).json(category);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find();
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if(!category) return res.status(404).json({ message: 'Category not found' });
        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { name, attributes } = req.body;

        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        // Check if new name conflicts with existing category
        if (name && name !== category.name) {
            const existingCategory = await Category.findOne({ name });
            if (existingCategory) {
                return res.status(400).json({ message: "Category with this name already exists" });
            }
        }

        // Validate attributes if provided
        if (attributes && Array.isArray(attributes)) {
            for (const attr of attributes) {
                if (!attr.name) {
                    return res.status(400).json({ message: "Attribute name is required" });
                }
                if (!['string', 'number', 'boolean'].includes(attr.type)) {
                    return res.status(400).json({ message: "Attribute type must be string, number, or boolean" });
                }
            }
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json(updatedCategory);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        // Check if category has products
        const productsCount = await Product.countDocuments({ category: req.params.id });
        if (productsCount > 0) {
            return res.status(400).json({
                message: `Cannot delete category. ${productsCount} product(s) are associated with this category.`
            });
        }

        await Category.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Category deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};