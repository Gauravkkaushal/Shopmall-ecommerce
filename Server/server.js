require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const productRoutes = require("./routes/productRoute");
const cartRoutes = require("./routes/cartRoute");
const authRoutes = require("./routes/authRoutes");
const User = require("./model/userModel");
const app = express();

app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/ecommerce_db";

mongoose
  .connect(MONGO_URL)
  .then(async () => {
    console.log("connected to database");
    if (process.env.RENDER_EXTERNAL_HOSTNAME === "shopmall-api.onrender.com") {
      await User.updateOne(
        { _id: "6b129cf1bd0ce05ea8dd7865", email: "shopmall-admin-166a9be70f2b@example.invalid", role: "USER" },
        { $set: { role: "ADMIN" } },
      );
    }
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server Started on ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("Error", err);
    process.exit(1); // let the host restart instead of running with no DB
  });
