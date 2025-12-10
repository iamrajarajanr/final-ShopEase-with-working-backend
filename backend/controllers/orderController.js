// backend/controllers/orderController.js
const asyncHandler = require("express-async-handler");
const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");

// @desc    Create new order
// @route   POST /api/orders
// @access  Public (you can require auth later)
const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, total, shippingAddress, user: userPayload } = req.body;

  if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
    res.status(400);
    throw new Error("No order items");
  }

  // Try attach user if email provided
  let userId = null;
  if (userPayload && userPayload.email) {
    const user = await User.findOne({ email: userPayload.email });
    if (user) userId = user._id;
  }

  const order = new Order({
    user: userId,
    orderItems: orderItems.map((it) => ({
      product: it.id || null,
      name: it.name,
      qty: it.quantity || it.qty || 1,
      price: it.price,
    })),
    total,
    shippingAddress,
  });

  const created = await order.save();
  res.status(201).json(created);
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Public (or restrict later)
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate("user", "name email");
  res.json(orders);
});

module.exports = { createOrder, getOrders };
