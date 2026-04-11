import Users from "../models/User.js";
import UsageLimit from "../models/UsageLimit.js";
import MeterReading from "../models/MeterReading.js";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cloudinary from "../config/cloudinary.js";
import nodemailer from "nodemailer";
import { google } from "googleapis";

const OAuth2 = google.auth.OAuth2;

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

const EMAIL_STYLE = {
  colors: {
    brand: "#185FA5",
    brandLight: "#E6F1FB",
    brandDark: "#0C447C",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    textMuted: "#94A3B8",
    textWhite: "#FFFFFF",
    bgPage: "#F4F6F9",
    bgCard: "#FFFFFF",
    bgFooter: "#F8FAFC",
    borderLight: "#F1F5F9",
    borderCard: "#E2E8F0",
  },
};

const buildBrandedEmail = ({
  preTitle,
  title,
  greetingName,
  intro,
  summaryRows,
  ctaText,
  ctaHref,
  ctaCaption,
  detailsLabel,
  footerText,
}) => {
  const safeName = escapeHtml(greetingName || "User");
  const safePreTitle = escapeHtml(preTitle || "Notification");
  const safeTitle = escapeHtml(title || "Email Alert");
  const safeIntro = escapeHtml(intro || "");
  const safeCtaText = escapeHtml(ctaText || "View details");
  const safeCtaHref = escapeHtml(ctaHref || "#");
  const safeCtaCaption = escapeHtml(ctaCaption || "");
  const safeDetailsLabel = escapeHtml(detailsLabel || "Details");
  const showCta = Boolean(ctaText && ctaHref);
  const safeFooter = escapeHtml(
    footerText || "This is a system-generated email.",
  );

  const rowsHtml = (summaryRows || [])
    .map((row) => {
      const label = escapeHtml(row?.label || "");
      const value = escapeHtml(row?.value || "");
      const isLink = Boolean(row?.isLink);
      const isHighlight = Boolean(row?.highlight);
      return `
        <p style="margin:0 0 8px;font-size:13px;color:${EMAIL_STYLE.colors.textSecondary};">
          ${label}: 
          ${
            isLink
              ? `<a href="${value}" style="font-size:13px;color:${EMAIL_STYLE.colors.brand};text-decoration:none;">${value}</a>`
              : isHighlight
                ? `<span style="display:inline-block;font-size:13px;color:${EMAIL_STYLE.colors.brandDark};font-weight:700;background:${EMAIL_STYLE.colors.brandLight};padding:3px 10px;border-radius:20px;letter-spacing:0.2px;">${value}</span>`
                : `<strong style="font-size:13px;color:${EMAIL_STYLE.colors.textPrimary};font-weight:700;">${value}</strong>`
          }
        </p>
      `;
    })
    .join("");

  return `
    <div style="margin:0;padding:32px 16px;background:${EMAIL_STYLE.colors.bgPage};font-family:Arial,sans-serif;">
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:560px;margin:0 auto;background:${EMAIL_STYLE.colors.bgCard};border:1px solid ${EMAIL_STYLE.colors.borderCard};border-radius:14px;overflow:hidden;">
        <tr>
          <td style="padding:28px 28px 0;">
            <table cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td style="background:${EMAIL_STYLE.colors.brandLight};border-radius:6px;width:28px;height:28px;text-align:center;vertical-align:middle;padding:0 7px;">💧</td>
                <td style="padding-left:8px;font-size:13px;font-weight:700;color:${EMAIL_STYLE.colors.brand};letter-spacing:0.3px;">Fluviro</td>
              </tr>
            </table>

            <p style="margin:20px 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:${EMAIL_STYLE.colors.textMuted};">${safePreTitle}</p>
            <h1 style="margin:0 0 10px;font-size:22px;font-weight:700;color:${EMAIL_STYLE.colors.textPrimary};line-height:1.3;">${safeTitle}</h1>
            <p style="margin:0 0 24px;font-size:14px;color:${EMAIL_STYLE.colors.textSecondary};line-height:1.6;">
              Hello <strong style="color:${EMAIL_STYLE.colors.textPrimary};">${safeName}</strong>, ${safeIntro}
            </p>
          </td>
        </tr>
        ${
          showCta
            ? `<tr>
          <td style="padding:0 28px 24px;">
            <a href="${safeCtaHref}" style="display:block;text-align:center;background:${EMAIL_STYLE.colors.brand};color:${EMAIL_STYLE.colors.textWhite};font-size:14px;font-weight:700;padding:13px 24px;border-radius:8px;text-decoration:none;letter-spacing:0.2px;">
              ${safeCtaText}
            </a>
            <p style="margin:10px 0 0;font-size:12px;color:${EMAIL_STYLE.colors.textMuted};text-align:center;">
              ${safeCtaCaption}
            </p>
          </td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding:0 28px;">
            <div style="border-top:1px solid ${EMAIL_STYLE.colors.borderLight};"></div>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 28px;">
            <p style="margin:0 0 12px;font-size:11px;font-weight:700;color:${EMAIL_STYLE.colors.textMuted};text-transform:uppercase;letter-spacing:0.8px;">${safeDetailsLabel}</p>
            ${rowsHtml}
          </td>
        </tr>
        <tr>
          <td style="background:${EMAIL_STYLE.colors.bgFooter};border-top:1px solid ${EMAIL_STYLE.colors.borderLight};padding:16px 28px;">
            <table width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td style="font-size:12px;color:${EMAIL_STYLE.colors.textMuted};">${safeFooter}</td>
                <td style="text-align:right;font-size:12px;color:${EMAIL_STYLE.colors.textMuted};">Unsubscribe</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `;
};

// CREATE OAUTH2 TRANSPORTER
const createTransporter = async () => {
  const refreshToken = (process.env.GOOGLE_REFRESH_TOKEN || "")
    .replace(/\s+/g, "")
    .trim();

  const oauth2Client = new OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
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
      100000 + Math.random() * 900000,
    ).toString();

    const user = new Users({
      fname,
      lname,
      age: null,
      no_of_family: null,
      location: "",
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
      const frontendBaseUrl = (
        process.env.FRONTEND_URL || "http://localhost:5173"
      ).replace(/\/$/, "");
      const verificationLink = `${frontendBaseUrl}/verify-email?email=${encodeURIComponent(email)}`;
      const verificationHtml = buildBrandedEmail({
        preTitle: "Email verification",
        title: "Confirm your account",
        greetingName: fname || "User",
        intro: "use the details below to complete your registration.",
        summaryRows: [
          {
            label: "Verification Code",
            value: verificationCode,
            highlight: true,
          },
          { label: "Email", value: email },
          { label: "Expires", value: "10 minutes" },
        ],
        ctaText: "",
        ctaHref: "",
        ctaCaption: "",
        detailsLabel: "Account details",
        footerText: "This is a system-generated verification email.",
      });
      await transporter.sendMail({
        from: `"Verification" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Verify your email",
        text: `Hi ${fname},\n\nYour verification code is: ${verificationCode}\nThis code will expire in 10 minutes.`,
        html: verificationHtml,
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
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();
    const code = String(req.body?.code || "").trim();

    if (!email || !code) {
      return res
        .status(400)
        .json({ message: "Email and verification code are required." });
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
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();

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
      100000 + Math.random() * 900000,
    ).toString();

    user.verificationCode = verificationCode;
    user.verificationCodeExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    const transporter = await createTransporter();
    const frontendBaseUrl = (
      process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/$/, "");
    const verificationLink = `${frontendBaseUrl}/verify-email?email=${encodeURIComponent(user.email)}`;
    const verificationHtml = buildBrandedEmail({
      preTitle: "Email verification",
      title: "Confirm your account",
      greetingName: user.fname || "User",
      intro: "use the details below to verify your account.",
      summaryRows: [
        {
          label: "Verification Code",
          value: verificationCode,
          highlight: true,
        },
        { label: "Email", value: user.email },
        { label: "Expires", value: "10 minutes" },
      ],
      ctaText: "",
      ctaHref: "",
      ctaCaption: "",
      detailsLabel: "Account details",
      footerText: "This is a system-generated verification email.",
    });
    await transporter.sendMail({
      from: `"Verification" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Verify your email",
      text: `Hi ${user.fname},\n\nYour verification code is: ${verificationCode}\nThis code will expire in 10 minutes.`,
      html: verificationHtml,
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
    if (!user) return res.status(404).json({ message: "Invalid Credentials!" });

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
      { expiresIn: "2h" },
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

    const frontendBaseUrl = (
      process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/$/, "");
    const resetLink = `${frontendBaseUrl}/reset-password?email=${encodeURIComponent(email)}&code=${encodeURIComponent(resetCode)}`;

    const transporter = await createTransporter();
    const resetHtml = buildBrandedEmail({
      preTitle: "Security Alert",
      title: "Password Reset Request",
      greetingName: user.fname || "User",
      intro:
        "We received a password reset request for your account. Use the link and code below. This request expires in 10 minutes.",
      summaryRows: [
        { label: "Reset Link", value: resetLink, isLink: true },
        { label: "Reset Code", value: resetCode },
        { label: "Expires", value: "10 minutes" },
      ],
      ctaText: "Reset my password",
      ctaHref: resetLink,
      ctaCaption: "Link and code expire in 10 minutes",
      detailsLabel: "Account details",
      footerText: "If you did not request this, you can ignore this email.",
    });
    await transporter.sendMail({
      from: `"Park Bay" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Password Reset Code",
      text: `Hi ${user.fname},\n\nUse this link to reset your password: ${resetLink}\n\nIf the link does not open, use this code: ${resetCode}\nThis link will expire in 10 minutes.`,
      html: resetHtml,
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

    if (!user)
      return res.status(400).json({ message: "Invalid or expired code!" });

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
    const allowedFields = [
      "fname",
      "lname",
      "age",
      "no_of_family",
      "location",
      "profilePhoto",
    ];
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
    console.log("req.file:", req.file); // if this is undefined, multer isn't receiving the file

    if (!req.file) {
      return res.status(400).json({ message: "No image provided" });
    }

    const user = await Users.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // multer/cloudinary can expose the uploaded URL under different keys.
    const cloudinaryUrl = req.file.path || req.file.secure_url || req.file.url;
    if (!cloudinaryUrl) {
      return res
        .status(500)
        .json({ message: "Uploaded image URL was not returned." });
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

    if (!user) return res.status(404).json({ message: "User not found!" });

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

    if (!user) return res.status(404).json({ message: "User not found!" });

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
    if (!user) return res.status(404).json({ message: "User not found" });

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
      }),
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

    const latestReading = await MeterReading.findOne({ userId }).sort({
      timeStamp: -1,
    });
    const limitData = await UsageLimit.findOne({ userId });

    const usage = latestReading ? Number(latestReading.reading) : 0;
    const limit = limitData ? Number(limitData.limit) : 0;

    const savings = limit - usage;

    res.json({
      usage,
      limit,
      savings: savings > 0 ? savings : 0,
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
    if (!user) return res.status(404).json({ message: "User not found" });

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
