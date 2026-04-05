const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
const { sendOtpEmail } = require("../utils/otpEmail");

const router = express.Router();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
const passwordRegex = /^.{6,}$/;

function logRouteError(routeName, err) {
  console.error(`[auth] ${routeName} failed`);
  console.error(err);
}

function normalizeEmail(email) {
  return email.toLowerCase().trim();
}

function normalizeUsername(username) {
  return username.toLowerCase().trim();
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hashOtp(otp) {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

function signUser(user) {
  const token = jwt.sign(
    { id: user._id.toString(), username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  return {
    token,
    user: { id: user._id, username: user.username, email: user.email },
  };
}

router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!usernameRegex.test(username || "")) {
      return res
        .status(400)
        .json({
          error: "Username must be 3-20 chars and use letters, numbers, or _",
        });
    }

    if (!emailRegex.test(email || "")) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (!passwordRegex.test(password || "")) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });
    }

    const normalizedEmail = normalizeEmail(email);
    const normalizedUsername = normalizeUsername(username);
    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });

    if (existing) {
      if (existing.email === normalizedEmail) {
        return res.status(400).json({ error: "Email already exists" });
      }

      return res.status(400).json({ error: "Username already exists" });
    }

    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const otpExpires = new Date(Date.now() + 15 * 60 * 1000);
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      isEmailVerified: false,
      registrationOtpHash: otpHash,
      registrationOtpExpires: otpExpires,
    });

    try {
      await sendOtpEmail({
        to: normalizedEmail,
        subject: "QuickCast account verification OTP",
        otp,
        purpose: "account verification",
        expiresMinutes: 15,
      });
    } catch (mailErr) {
      logRouteError("POST /register (sendOtpEmail)", mailErr);
      await User.findByIdAndDelete(user._id);
      return res
        .status(500)
        .json({ error: "Failed to send verification OTP email" });
    }

    return res.json({
      message: "Registration created. OTP sent to your email.",
      email: normalizedEmail,
    });
  } catch (err) {
    logRouteError("POST /register", err);
    if (err.code === 11000) {
      if (err.keyValue?.email) {
        return res.status(400).json({ error: "Email already exists" });
      }

      if (err.keyValue?.username) {
        return res.status(400).json({ error: "Username already exists" });
      }
    }

    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/verify-registration-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!emailRegex.test(email || "") || !/^\d{6}$/.test(otp || "")) {
      return res.status(400).json({ error: "Invalid verification request" });
    }

    const user = await User.findOne({ email: normalizeEmail(email) });

    if (!user) {
      return res.status(400).json({ error: "Invalid verification request" });
    }

    if (user.isEmailVerified) {
      return res.json(signUser(user));
    }

    const otpHash = hashOtp(otp);
    if (
      user.registrationOtpHash !== otpHash ||
      !user.registrationOtpExpires ||
      user.registrationOtpExpires < new Date()
    ) {
      return res.status(400).json({ error: "OTP is invalid or expired" });
    }

    user.isEmailVerified = true;
    user.registrationOtpHash = undefined;
    user.registrationOtpExpires = undefined;
    await user.save();

    return res.json(signUser(user));
  } catch (err) {
    logRouteError("POST /verify-registration-otp", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!emailRegex.test(email || "") || !passwordRegex.test(password || "")) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const user = await User.findOne({ email: normalizeEmail(email) });
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    if (user.isEmailVerified === false) {
      return res
        .status(403)
        .json({
          error: "Please verify your account with the OTP before logging in",
        });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    return res.json(signUser(user));
  } catch (err) {
    logRouteError("POST /login", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("_id username email");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({
      id: user._id,
      username: user.username,
      email: user.email,
    });
  } catch (err) {
    logRouteError("GET /me", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!emailRegex.test(email || "")) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.json({
        message: "If that email exists, a reset OTP has been generated.",
      });
    }

    const otp = generateOtp();
    user.passwordResetOtpHash = hashOtp(otp);
    user.passwordResetOtpExpires = new Date(Date.now() + 15 * 60 * 1000);

    try {
      await sendOtpEmail({
        to: normalizedEmail,
        subject: "QuickCast password reset OTP",
        otp,
        purpose: "password reset",
        expiresMinutes: 15,
      });
    } catch (mailErr) {
      logRouteError("POST /forgot-password (sendOtpEmail)", mailErr);
      return res
        .status(500)
        .json({ error: "Failed to send password reset OTP email" });
    }

    await user.save();

    return res.json({
      message: "Password reset OTP sent to your email.",
      email: normalizedEmail,
    });
  } catch (err) {
    logRouteError("POST /forgot-password", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, password } = req.body;

    if (
      !emailRegex.test(email || "") ||
      !/^\d{6}$/.test(otp || "") ||
      !passwordRegex.test(password || "")
    ) {
      return res.status(400).json({ error: "Invalid reset request" });
    }

    const user = await User.findOne({ email: normalizeEmail(email) });

    if (!user) {
      return res.status(400).json({ error: "Invalid reset request" });
    }

    const otpHash = hashOtp(otp);
    if (
      user.passwordResetOtpHash !== otpHash ||
      !user.passwordResetOtpExpires ||
      user.passwordResetOtpExpires < new Date()
    ) {
      return res.status(400).json({ error: "OTP is invalid or expired" });
    }

    user.password = await bcrypt.hash(password, 10);
    user.passwordResetOtpHash = undefined;
    user.passwordResetOtpExpires = undefined;
    await user.save();

    return res.json({ message: "Password updated successfully" });
  } catch (err) {
    logRouteError("POST /reset-password", err);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
