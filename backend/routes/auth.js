const express = require("express");
const router = express.Router();
const { loginUser, registerUser } = require("../controllers/authController");

router.post("/login", loginUser);
router.post("/register", registerUser); // NEW

module.exports = router;