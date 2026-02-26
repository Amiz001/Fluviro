const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const usersController = require("../controllers/usercontroller");
const { verifyToken, isAdmin } = require("../middleware/auth");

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

module.exports = router;