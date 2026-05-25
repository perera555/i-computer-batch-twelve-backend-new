import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import userRouter from "./router/userRouter.js";
import productRouter from "./router/productROuter.js";
import authenticateUser from "./middleware/authenticate.js";

dotenv.config();

const app = express();

app.use(express.json());

app.use(authenticateUser);

const mongoUrl = process.env.MONGO_URI;

console.log(mongoUrl);

mongoose
  .connect(mongoUrl)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });

app.use("/users", userRouter);
app.use("/products", productRouter);

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});

