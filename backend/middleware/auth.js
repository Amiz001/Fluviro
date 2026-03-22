import jwt from "jsonwebtoken";
import Users from "../models/User.js";

// Check if user is logged in
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer "))
    return res.status(401).json({ message: "Access denied! No token provided." });

  const token = authHeader.split(" ")[1];
  console.log(token)

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (err) {
    console.log("Auth error: ", err)
    return res.status(401).json({ message: "Invalid token!" });
  }
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin")
    return res.status(403).json({ message: "Admin access required!" });
  next();
};

export { verifyToken, isAdmin };