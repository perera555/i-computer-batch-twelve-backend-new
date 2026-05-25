
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

export async function createUser(req, res) {
  try {
    const password = req.body.password;
    const hashedPassword = bcrypt.hashSync(password, 10);
    const user = new User({
      email: req.body.email,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      password: hashedPassword,
    });

    await user.save();
    res.status(201).json({
      message: "User created successfully",
      user: user,
    });
  } catch (err) {
    res.status(400).json({
      message: "Failed to create user",
      error: err.message,
    });
  }
}

export async function loginUser(req, res) {
  try {
    const email = req.body.email;
    const password = req.body.password;

    const user = await User.findOne({ email: email });

    if (user == null) {
      res.status(404).json({
        message: "User not found",
      });
      return;
    }

    const isPasswordMatching = bcrypt.compareSync(password, user.password);

    if (isPasswordMatching) {
      const userinfo = {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        image: user.image,
        emailVerified: user.emailVerified,
        isAdmin: user.isAdmin,
        isBlocked: user.isBlocked,
      };
      const token = jwt.sign(userinfo, process.env.jwt_key, {
        expiresIn: "1h",
      });

      res.status(200).json({
        token: token,
      });
    } else {
      res.status(401).json({
        message: "Invalid password",
      });
    }
  } catch (err) {
    res.status(400).json({
      message: "Failed to login user",
      error: err.message,
    });
  }
}

export function isAdmin(req) {
  if (req.user == null) {
    return false;
  }
  if (!req.user.isAdmin) {
    return false;
  }
  return true;
}