require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const productRoutes = require("./routes/productRoute");
const cartRoutes = require("./routes/cartRoute");
const authRoutes = require("./routes/authRoutes");
const app = express();

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  next();
});
app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    maxAge: 600,
  }),
);

app.use(["/api/auth", "/api/cart"], (req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/ecommerce_db";

mongoose
  .connect(MONGO_URL)
  .then(() => {
    console.log("connected to database");
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server Started on ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("Error", err);
    process.exit(1); // let the host restart instead of running with no DB
  });
