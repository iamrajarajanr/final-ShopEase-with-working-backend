// backend/controllers/productController.js
const asyncHandler = require("express-async-handler");
const Product = require("../models/Product");

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({});
  const mapped = products.map((p) => ({
    id: p._id.toString(),
    name: p.name,
    description: p.description,
    price: p.price,
    image: p.image,
    category: p.category,
    rating: p.rating,
    stock: p.stock,
  }));
  res.json(mapped);
});

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product) {
    res.json({
      id: product._id.toString(),
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category,
      rating: product.rating,
      stock: product.stock,
    });
  } else {
    res.status(404);
    throw new Error("Product not found");
  }
});

// @desc    Create new product
// @route   POST /api/products
// @access  Public (you can add auth later)
const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, image, category, rating = 0, stock = 0 } =
    req.body;

  if (!name || price === undefined) {
    res.status(400);
    throw new Error("Name and price are required");
  }

  const product = new Product({
    name,
    description,
    price,
    image,
    category,
    rating,
    stock,
  });

  const created = await product.save();

  res.status(201).json({
    id: created._id.toString(),
    name: created.name,
    description: created.description,
    price: created.price,
    image: created.image,
    category: created.category,
    rating: created.rating,
    stock: created.stock,
  });
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Public (protect later if needed)
const updateProduct = asyncHandler(async (req, res) => {
  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!updated) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json({
    id: updated._id.toString(),
    name: updated.name,
    description: updated.description,
    price: updated.price,
    image: updated.image,
    category: updated.category,
    rating: updated.rating,
    stock: updated.stock,
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Public (protect later if needed)
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  await product.deleteOne();
  res.json({ message: "Product deleted successfully" });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
