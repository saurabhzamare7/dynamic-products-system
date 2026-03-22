

const Product = require('../models/Product');
const Category = require('../models/Category');

// Create a new product
exports.createProduct = async (req, res) => {
  try {
    const { name, category, attributes, highlights, specifications, description, price, imageUrl } = req.body;

    // Basic validation
    if (!name || !category) {
      return res.status(400).json({ message: "Product name and category are required" });
    }

    // Validate category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({ message: "Invalid category" });
    }

    // Validate attributes based on category schema
    if (attributes && categoryExists.attributes) {
      for (const attr of categoryExists.attributes) {
        const value = attributes[attr.name];
        if (value) {
          // Type validation
          if (attr.type === 'number' && isNaN(Number(value))) {
            return res.status(400).json({ message: `${attr.name} must be a number` });
          }
          if (attr.type === 'boolean' && !['true', 'false'].includes(value.toLowerCase())) {
            return res.status(400).json({ message: `${attr.name} must be true or false` });
          }
        }
      }
    }

    const product = new Product({
      name,
      category,
      attributes,
      highlights,
      specifications,
      description,
      price,
      imageUrl
    });

    await product.save();
    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get products with advanced search and filtering
exports.getProducts = async (req, res) => {
  try {
    console.log('getProducts called with query:', req.query);

    const {
      category,
      attributes,
      search,
      minPrice,
      maxPrice,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};
    let textSearch = {};

    // Category filter
    if (category) query.category = category;

    // Text search (name, description, highlights, specifications)
    if (search) {
      const regex = new RegExp(search, 'i');

      query.$or = [
        { name: { $regex: regex } },
        { description: { $regex: regex } },
        { highlights: { $regex: regex } },
        { specifications: { $regex: regex } }
      ];
    }

    // Attribute filters
    if (attributes) {
      let attrObj = {};

      // Support both JSON string and object payloads for attributes
      if (typeof attributes === 'string') {
        try {
          attrObj = JSON.parse(attributes);
        } catch (err) {
          console.warn('Could not parse attributes string, treating as empty object:', attributes);
          attrObj = {};
        }
      } else if (typeof attributes === 'object') {
        attrObj = attributes;
      }

      // Build attribute filters that support partial/case-insensitive matching
      const attributeMatcher = [];

      for (const key in attrObj) {
        const value = attrObj[key];
        if (value !== undefined && value !== null && value !== '') {
          if (!Number.isNaN(Number(value)) && value !== true && value !== false) {
            // numeric value matching
            attributeMatcher.push({ [`attributes.${key}`]: Number(value) });
          } else if (typeof value === 'boolean' || ['true', 'false'].includes(String(value).toLowerCase())) {
            const boolValue = value === true || String(value).toLowerCase() === 'true';
            attributeMatcher.push({ [`attributes.${key}`]: boolValue });
          } else {
            // partial text match
            attributeMatcher.push({ [`attributes.${key}`]: { $regex: value, $options: 'i' } });
          }
        }
      }

      if (attributeMatcher.length > 0) {
        query.$and = query.$and || [];
        query.$and.push(...attributeMatcher);
      }
    }

    // Price range filters
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Combine text search and filters
    const finalQuery = { ...query, ...textSearch };
    console.log('Final query:', finalQuery);

    // Sorting
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Execute query
    const products = await Product.find(finalQuery)
      .populate('category')
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    console.log('Found products:', products.length);

    // Get total count for pagination
    const total = await Product.countDocuments(finalQuery);
    console.log('Total count:', total);

    res.json({
      products,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalProducts: total,
        hasNext: Number(page) * Number(limit) < total,
        hasPrev: Number(page) > 1
      }
    });
  } catch (err) {
    console.error('Error in getProducts:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get a single product by ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  try {
    const { name, category, attributes, highlights, specifications, description, price, imageUrl } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Validate category if provided
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(400).json({ message: "Invalid category" });
      }
    }

    // Update fields
    if (name) product.name = name;
    if (category) product.category = category;
    if (attributes) product.attributes = attributes;
    if (highlights !== undefined) product.highlights = highlights;
    if (specifications !== undefined) product.specifications = specifications;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (imageUrl !== undefined) product.imageUrl = imageUrl;

    await product.save();
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};