import express from "express";
import upload from "../middleware/upload.js";
import { registerUser,verifyEmail, validateUser, updateProfile, updateProfileImage,forgotPassword, resetPassword, getUserByEmail, getUsers, getUserById, addUser, updateUser, deleteUser} from "../controllers/UserController.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/register", upload.single("profilePhoto"),registerUser);
router.post("/verify-email", verifyEmail);
router.post("/login", validateUser);

// Protected routes
router.put("/update-profile", verifyToken, updateProfile);
router.put("/update-profile-image", verifyToken, upload.single("profilePhoto"), updateProfileImage);
router.post("/forgot-password",verifyToken,forgotPassword);
router.post("/reset-password", verifyToken, resetPassword);
router.get("/email/:email", verifyToken, isAdmin, getUserByEmail);

router.get("/", verifyToken, isAdmin, getUsers);
router.get("/:id", verifyToken, isAdmin, getUserById);
router.post("/", verifyToken, isAdmin, upload.single("profilePhoto"), addUser);
router.put("/:id", verifyToken, isAdmin, updateUser);
router.delete("/:id", verifyToken, isAdmin, deleteUser);


export default router;