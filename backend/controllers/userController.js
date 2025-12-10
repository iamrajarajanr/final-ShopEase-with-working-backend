// backend/controllers/userController.js
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

// @desc    Get all users
// @route   GET /api/users
// @access  Admin (you can protect later)
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({});
  const mapped = users.map((u) => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    mobile: u.mobile,         // <-- INCLUDE MOBILE
    isAdmin: u.isAdmin,
    createdAt: u.createdAt,
  }));
  res.json(mapped);
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.json({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    mobile: user.mobile,      // <-- INCLUDE MOBILE
    isAdmin: user.isAdmin,
    createdAt: user.createdAt,
  });
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Admin
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const { name, email, mobile, isAdmin } = req.body;

  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = email;
  if (mobile !== undefined) user.mobile = mobile;  // <-- ALLOW MOBILE UPDATE
  if (typeof isAdmin === "boolean") user.isAdmin = isAdmin;

  const updated = await user.save();

  res.json({
    id: updated._id.toString(),
    name: updated.name,
    email: updated.email,
    mobile: updated.mobile,   // <-- INCLUDE MOBILE
    isAdmin: updated.isAdmin,
    createdAt: updated.createdAt,
  });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  await user.deleteOne();
  res.json({ message: "User deleted successfully" });
});

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};
