// backend/controllers/authController.js
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "secret", {
    expiresIn: "7d",
  });
};

// Register user
// POST /api/auth/register
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, mobile } = req.body || {};

  // Validate required fields
  if (!name || !email || !password || !mobile) {
    return res
      .status(400)
      .json({ message: "Name, email, password and mobile are required" });
  }

  // Check if email OR mobile already exist
  const existing = await User.findOne({
    $or: [{ email }, { mobile }],
  });

  if (existing) {
    if (existing.email === email) {
      return res.status(400).json({ message: "Email already in use" });
    }
    if (existing.mobile === mobile) {
      return res.status(400).json({ message: "Mobile number already in use" });
    }
    return res.status(400).json({ message: "User already exists" });
  }

  // Hash password
  const hashed = await bcrypt.hash(password, 10);

  // Create user
  const user = new User({
    name,
    email,
    mobile,
    password: hashed,
  });
  await user.save();

  // You can also return token here if you want auto-login after register
  return res.status(201).json({
    id: user._id,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
  });
});

// Login user (email OR mobile)
// POST /api/auth/login
const loginUser = asyncHandler(async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email/mobile and password are required" });
    }

    // "email" field can be either an email or mobile number
    let user;
    if (email.includes("@")) {
      // looks like an email
      user = await User.findOne({ email });
    } else {
      // treat as mobile number
      user = await User.findOne({ mobile: email });
    }

    if (!user) {
      // don't reveal whether the user exists
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // create token
    const token = generateToken(user._id);

    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      token,
    });
  } catch (err) {
    console.error("loginUser error:", err);
    return res
      .status(500)
      .json({ message: "Server error during login" });
  }
});

module.exports = { registerUser, loginUser };
