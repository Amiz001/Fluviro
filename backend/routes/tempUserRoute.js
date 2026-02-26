import express from "express";
import upload from "../middleware/upload.js";
import { registerUser, validateUser, getUserByEmail, getUsers, getUserById, addUser, updateUser, deleteUser} from "../controllers/tempUserController.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/register", upload.single("profilePhoto"), registerUser);
router.post("/login", validateUser);

// Protected routes
router.get("/email/:email", verifyToken, isAdmin, getUserByEmail);
router.get("/", verifyToken, isAdmin, getUsers);
router.get("/:id", verifyToken, isAdmin, getUserById);
router.post("/", verifyToken, isAdmin, upload.single("profilePhoto"), addUser);
router.put("/:id", verifyToken, isAdmin, updateUser);
router.delete("/:id", verifyToken, isAdmin, deleteUser);

export default router;