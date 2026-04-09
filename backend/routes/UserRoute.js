import express from "express";
import upload from "../middleware/upload.js";
import { registerUser,verifyEmail, resendVerificationCode, validateUser, updateProfile, updateProfileImage,forgotPassword, resetPassword, getUserByEmail, getUsers, getUserById, addUser, updateUser, deleteUser, getLeaderboard, getMySaving, changePassword} from "../controllers/UserController.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

console.log("User routes loaded");

// Public routes
router.post("/register", upload.single("profilePhoto"),registerUser);
router.post("/verify-email", verifyEmail);
router.post("/resend-code", resendVerificationCode);
router.post("/login", validateUser);
router.get("/leaderboard", getLeaderboard);

// Protected routes
router.put("/update-profile", verifyToken, updateProfile);
router.put("/update-profile-image", verifyToken, (req, res, next) => {
  upload.single("profilePhoto")(req, res, (err) => {
    if (err) {
      console.error("MULTER/CLOUDINARY ERROR:", err); // ← this will show the real error
      return res.status(500).json({ message: err.message });
    }
    next();
  });
}, updateProfileImage);
router.post("/forgot-password",forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/email/:email", verifyToken, isAdmin, getUserByEmail);
router.get("/", verifyToken, isAdmin, getUsers);
router.put("/change-password", verifyToken, changePassword);
router.get("/my-saving", verifyToken, getMySaving);
router.get("/:id", verifyToken, getUserById);

router.post("/", verifyToken, isAdmin, upload.single("profilePhoto"), addUser);
router.put("/:id", verifyToken, isAdmin, updateUser);
router.delete("/:id", verifyToken, isAdmin, deleteUser);


export default router;