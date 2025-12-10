// backend/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");

// Import routes
const products = require("./routes/products");
const auth = require("./routes/auth");
const orders = require("./routes/orders");
const users = require("./routes/users");   // <-- NEW

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(cors());
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// Mount routes
app.use("/api/products", products);
app.use("/api/auth", auth);
app.use("/api/orders", orders);
app.use("/api/users", users);   // <-- NEW USERS ROUTE

// Health Check
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Global Error Handler (single handler)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err && (err.stack || err));
  res.status(err.status || 500).json({
    message: err.message || "Server Error",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
