import express from "express";
import upload from "../middleware/upload.js";
import usersController from "../controllers/usercontroller.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/register", upload.single("profilePhoto"), usersController.registerUser);
router.post("/login", usersController.validateUser);

// Protected routes
router.get("/email/:email", verifyToken, isAdmin, usersController.getUserByEmail);
router.get("/", verifyToken, isAdmin, usersController.getUsers);
router.get("/:id", verifyToken, isAdmin, usersController.getUserById);
router.post("/", verifyToken, isAdmin, upload.single("profilePhoto"), usersController.addUser);
router.put("/:id", verifyToken, isAdmin, usersController.updateUser);
router.delete("/:id", verifyToken, isAdmin, usersController.deleteUser);

export default router;