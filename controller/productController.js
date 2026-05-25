import express from "express";

import Product from "../models/product.js";
import { isAdmin } from "./userController.js";

export async function createProduct(req, res) {
  try {
    if (isAdmin(req)) {
      const product = new Product(req.body);
      await product.save();
      res.status(201).json({
        message: "Product created successfully",
        product: product,
      });
    } else {
      res.status(403).json({
        message: "Unauthorized: You need to be an admin to perform this action",
      });
      return;
    }
  } catch (err) {
    res.status(400).json({
      message: "Failed to create product",
      error: err.message,
    });
  }
}

export async function getAllProducts(req, res) {
  try {
    //Admin can see all products, including unavailable ones. Regular users can only see available products.
    if (isAdmin(req)) {
      const products = await Product.find();
      res.json(products);
    } else {
      // Regular users can only see available products
      const products = await Product.find({ isAvailable: true });
      res.json(products);
    }
  } catch (err) {
    res.status(400).json({
      message: "Failed to retrieve products",
      error: err.message,
    });
  }
}

export async function deleteProduct(req, res) {
  try {
    const productId = req.params.productId;
    if (isAdmin(req)) {
      const product = await Product.findOne({ productId: productId });
      if (product == null) {
        res.status(404).json({
          message: "Product not found",
        });
        return;
      }

      await Product.findOneAndDelete({ productId: productId });
      res.json({
        message: "Product deleted successfully",
      });
    } else {
      res.status(403).json({
        message: "Unauthorized: You need to be an admin to perform this action",
      });
      return;
    }
  } catch (err) {
    res.status(400).json({
      message: "Failed to delete product",
      error: err.message,
    });
  }
}

export async function updateProduct(req, res) {
  try {
    const productId = req.params.productId;

    if (isAdmin(req)) {
      const product = await Product.findOne({ productId: productId });

      if (product == null) {
        res.status(404).json({
          message: "Product not found",
        });
        return;
      }

      await Product.findOneAndUpdate({ productId: productId }, req.body);

      res.json({
        message: "Product updated successfully",
      });
    } else {
      res.status(403).json({
        message: "Unauthorized: You need to be an admin to perform this action",
      });
      return;
    }
  } catch (err) {
    res.status(400).json({
      message: "Failed to update product",
      error: err.message,
    });
  }
}

export async function getProductById(req, res) {
  try {
    const productId = req.params.productId;
    const product = await Product.findOne({ productId: productId });

    if (product == null) {
      res.status(404).json({
        message: "Product not found",
      });
      return;
    }
    if (product.isAvailable) {
      res.json(product);
    } else {
       if (isAdmin(req)) {
        res.json(product);
      } else {
        res.status(403).json({
          message:
            "Unauthorized: You need to be an admin to view unavailable products",
        });
        return;
      }
    }
  } catch (err) {
    res.status(400).json({
      message: "Failed to retrieve product",
      error: err.message,
    });
  }
}
