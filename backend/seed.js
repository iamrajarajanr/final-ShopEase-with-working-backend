const mongoose = require("mongoose");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");
const Product = require("./models/Product");
const connectDB = require("./config/db");

dotenv.config();

const importData = async () => {
  try {
    await connectDB();
    const productsData = JSON.parse(
      fs.readFileSync(path.join(__dirname, "data", "products.json"), "utf-8")
    );
    await Product.deleteMany();
    const created = await Product.insertMany(productsData);
    console.log(`Inserted ${created.length} products`);
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

if (process.argv[2] === "-r" || process.argv[2] === "--remove") {
  mongoose
    .connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    .then(async () => {
      await Product.deleteMany();
      console.log("Products removed");
      process.exit();
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
} else {
  importData();
}
