import Users from "../models/User.js";
import UsageLimit from "../models/UsageLimit.js";
//import WaterBill from "../models/WaterBill.js";
import MeterReading from "../models/MeterReading.js";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cloudinary from "../config/cloudinary.js";
import nodemailer from "nodemailer";
import { google } from "googleapis";

const OAuth2 = google.auth.OAuth2;

// CREATE OAUTH2 TRANSPORTER
const createTransporter = async () => {
  const refreshToken = (process.env.GOOGLE_REFRESH_TOKEN || "")
    .replace(/\s+/g, "")
    .trim();

  const oauth2Client = new OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  const accessToken = await oauth2Client.getAccessToken();

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user: process.env.EMAIL_USER,
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      refreshToken: refreshToken,
      accessToken: accessToken?.token,
    },
  });
};

// REGISTER USER
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

      const fname = name?.split(" ")[0] || "";
      const lname = name?.split(" ").slice(1).join(" ") || "";

    const existingUser = await Users.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists!" });

    const hashedPassword = await bcrypt.hash(password, 10);

    let profilePhoto =
      "https://res.cloudinary.com/demo/image/upload/v1690000000/default.jpg";

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "user_profiles",
      });
      profilePhoto = result.secure_url;
    }

    const assignedRole = role || "user";

    const verificationCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    const user = new Users({
      fname,
      lname,
      age: null,
      no_of_family: null,
      location:"",
      email,
      password: hashedPassword,
      profilePhoto,
      role: assignedRole,
      verificationCode,
      verificationCodeExpires: Date.now() + 10 * 60 * 1000,
      isVerified: false,
    });

    await user.save();

    await user.save();


try {
  const transporter = await createTransporter();
  await transporter.sendMail({
    from: `"Verification" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify your email",
    text: `Hi ${fname},\n\nYour verification code is: ${verificationCode}\nThis code will expire in 10 minutes.`,
  });
} catch (emailErr) {
  console.error("Email Error:", emailErr.message);
}

    res.status(201).json({
      message: "User registered successfully!",
      role: assignedRole,
    });
  } catch (err) {
    console.error("Register Error:", err);
    res.status(500).json({ message: "Server error!" });
  }
};

//VERIFY EMAIL

export const verifyEmail = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const code = String(req.body?.code || "").trim();

    if (!email || !code) {
      return res.status(400).json({ message: "Email and verification code are required." });
    }

    const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const user = await Users.findOne({
      email: { $regex: `^${escapedEmail}$`, $options: "i" },
      verificationCode: code,
      verificationCodeExpires: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ message: "Invalid or expired code!" });

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpires = undefined;
    await user.save();

    res.json({ message: "Email verified successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

// RESEND VERIFICATION CODE
export const resendVerificationCode = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const user = await Users.findOne({
      email: { $regex: `^${escapedEmail}$`, $options: "i" },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Email is already verified." });
    }

    const verificationCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    user.verificationCode = verificationCode;
    user.verificationCodeExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    const transporter = await createTransporter();
    await transporter.sendMail({
      from: `"Verification" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Verify your email",
      text: `Hi ${user.fname},\n\nYour verification code is: ${verificationCode}\nThis code will expire in 10 minutes.`,
    });

    res.json({ message: "Verification code resent successfully!" });
  } catch (err) {
    console.error("RESEND VERIFICATION ERROR:", err);
    res.status(500).json({ message: "Server error!" });
  }
};


// LOGIN
export const validateUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await Users.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "Invalid Credentials!" });

    if (!user.isVerified)
      return res
        .status(403)
        .json({ message: "Please verify your email first." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid Credentials!" });

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
        profilePhoto: user.profilePhoto,
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({ message: "Login successful!", token, user: safeUser });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

//FORGOT PASSWORD

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await Users.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found!" });

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordCode = resetCode;
    user.resetPasswordCodeExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    const frontendBaseUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
    const resetLink = `${frontendBaseUrl}/reset-password?email=${encodeURIComponent(email)}&code=${encodeURIComponent(resetCode)}`;

    const transporter = await createTransporter();
    await transporter.sendMail({
      from: `"Park Bay" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Password Reset Code",
      text: `Hi ${user.fname},\n\nUse this link to reset your password: ${resetLink}\n\nIf the link does not open, use this code: ${resetCode}\nThis link will expire in 10 minutes.`,
    });

    res.json({ message: "Password reset link sent to email" });
  } catch (err) {
  console.error("FORGOT PASSWORD ERROR:", err); // ADD THIS
  res.status(500).json({ message: err.message }); // show actual error
}
};

//RESET PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    const user = await Users.findOne({
      email,
      resetPasswordCode: code,
      resetPasswordCodeExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: "Invalid or expired code!" });

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordCode = undefined;
    user.resetPasswordCodeExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful!" });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

// UPDATE PROFILE
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Only allow safe profile fields here; password changes are handled by changePassword.
    const allowedFields = ["fname", "lname", "age", "no_of_family", "location", "profilePhoto"];
    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    const updatedUser = await Users.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.json({ message: "Profile updated!", user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

// UPDATE PROFILE IMAGE
export const updateProfileImage = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("req.file:", JSON.stringify(req.file, null, 2));

    console.log("=== updateProfileImage called ===");
    console.log("userId:", userId);
    console.log("req.file:", req.file);   // if this is undefined, multer isn't receiving the file

    if (!req.file) {
      return res.status(400).json({ message: "No image provided" });
    }

    const user = await Users.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // multer/cloudinary can expose the uploaded URL under different keys.
    const cloudinaryUrl = req.file.path || req.file.secure_url || req.file.url;
    if (!cloudinaryUrl) {
      return res.status(500).json({ message: "Uploaded image URL was not returned." });
    }
    console.log("Cloudinary URL:", cloudinaryUrl);

    user.profilePhoto = cloudinaryUrl;
    await user.save();

    console.log("Saved profilePhoto:", user.profilePhoto);

    res.json({ message: "Profile image updated!", user });
  } catch (err) {
    console.error("updateProfileImage error:", err);
    res.status(500).json({ message: "Server error!" });
  }
};

// GET USER BY EMAIL
export const getUserByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    const user = await Users.findOne({ email });

    if (!user)
      return res.status(404).json({ message: "User not found!" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

// GET ALL USERS
export const getUsers = async (req, res) => {
  try {
    const users = await Users.find();

    if (!users || users.length === 0)
      return res.status(404).json({ message: "No users found!" });

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

// GET USER BY ID
export const getUserById = async (req, res) => {
  try {
    const user = await Users.findById(req.params.id).select("-password");

    if (!user)
      return res.status(404).json({ message: "User not found!" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

// ADD USER
export const addUser = async (req, res) => {
  try {
    const { fname, lname, age, no_of_family, location, email, password, role } =
      req.body;

    const existingUser = await Users.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists!" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new Users({
      fname,
      lname,
      age,
      no_of_family,
      location,
      email,
      password: hashedPassword,
      role,
    });

    const savedUser = await user.save();

    res
      .status(201)
      .json({ message: "User added successfully", user: savedUser });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

// UPDATE USER
export const updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const updates = req.body;

    if (updates.password)
      updates.password = await bcrypt.hash(updates.password, 10);

    const updatedUser = await Users.findByIdAndUpdate(userId, updates, {
      new: true,
    });

    res.json({ message: "User updated successfully", user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

// DELETE USER
export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await Users.findByIdAndDelete(userId);
    if (!user)
      return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
};

//leaderboard

export const getLeaderboard = async (req, res) => {
  

  try {

   console.log("Leaderboard Hit");
    const users = await Users.find();
    console.log("Users count:", users.length);

    const leaderboard = await Promise.all(
      users.map(async (user) => {
        try {
          const latestReading = await MeterReading.findOne({
            userId: user._id,
          }).sort({ timeStamp: -1 });

          //if (!latestReading) return null;
          if (!latestReading) {
             console.log("No reading for user:", user._id);
             return null;
          }


          const limitData = await UsageLimit.findOne({
            userId: user._id,
            
          });

          //if (!limitData) return null;

          if (!limitData) {
            console.log("No limit for user:", user._id);
            return null;
          }

          //const usage = Number(latestReading.reading) || 0;
          //const savings = limitData.limit - usage;

          const usage = latestReading ? Number(latestReading.reading) : 0;
          const limit = limitData ? Number(limitData.limit) : 0;

          const savings = limit - usage;

          return {
  userId: user._id,
  name: `${user.fname} ${user.lname}`,
  savings: savings > 0 ? savings : 0,
};
        } catch (err) {
          console.error(`Error for user ${user.email}:`, err);
          return null;
        }
      })
    );

    const top5 = leaderboard
      .filter((u) => u !== null)
      .sort((a, b) => b.savings - a.savings)
      .slice(0, 5);

    res.status(200).json(top5);
  } catch (error) {
    console.error("Leaderboard Main Error:", error);
    res.status(500).json({
      message: "Error generating leaderboard",
      error: error.message,
    });
  }
};

// GET CURRENT USER SAVING
export const getMySaving = async (req, res) => {
  try {
    const userId = req.user.id;

    const latestReading = await MeterReading.findOne({ userId }).sort({ timeStamp: -1 });
    const limitData = await UsageLimit.findOne({ userId });

    const usage = latestReading ? Number(latestReading.reading) : 0;
    const limit = limitData ? Number(limitData.limit) : 0;

    const savings = limit - usage;

    res.json({
      usage,
      limit,
      savings: savings > 0 ? savings : 0
    });

  } catch (err) {
    res.status(500).json({ message: "Error fetching saving" });
  }
};

//change password
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    const user = await Users.findById(userId);
    if (!user)
      return res.status(404).json({ message: "User not found" });

    // check current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Current password is incorrect" });

    // update password
    user.password = await bcrypt.hash(newPassword, 10);

    user.passwordChangedAt = Date.now();

    await user.save();

    res.json({ message: "Password updated successfully" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};