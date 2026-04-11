const User = require("../models/user.model");
const RefreshToken = require("../models/refreshToken.model");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
} = require("../utils/jwt.utils");

// ────────────────────────────────────────────────────────
// Helper: issue both tokens, save to DB, set cookie
// ────────────────────────────────────────────────────────
const issueTokens = async (res, user) => {
  console.log("[ISSUE TOKENS] Generating tokens for user:", user._id);

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  
  await RefreshToken.deleteMany({ user: user._id });
  await RefreshToken.create({ token: refreshToken, user: user._id });
  console.log("[ISSUE TOKENS] ✅ Refresh token saved to DB");

  setRefreshCookie(res, refreshToken);

  // Fetch fresh Mongoose document to ensure toSafeObject() works
  const freshUser = await User.findById(user._id);
  return { accessToken, user: freshUser.toSafeObject() };
};

// ────────────────────────────────────────────────────────
// POST /api/auth/signup
// ────────────────────────────────────────────────────────
exports.signup = async (req, res) => {
  try {
    console.log("[SIGNUP] Request received for email:", req.body.email);
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      console.log("[SIGNUP] ❌ Missing required fields");
      return res.status(400).json({ message: "All fields are required." });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      console.log("[SIGNUP] ❌ Email already registered:", email);
      return res.status(409).json({ message: "Email already registered." });
    }

    const user = await User.create({ name, email, password });
    console.log("[SIGNUP] ✅ User created:", user._id);

    const { accessToken, user: safeUser } = await issueTokens(res, user);
    console.log("[SIGNUP] ✅ Tokens issued, responding to client");

    return res.status(201).json({ token: accessToken, user: safeUser });
  } catch (err) {
    console.error("[SIGNUP] ❌ Error:", err.message);
    return res.status(500).json({ message: "Server error during signup." });
  }
};

// ────────────────────────────────────────────────────────
// POST /api/auth/login
// ────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    console.log("[LOGIN] Request received for email:", req.body.email);
    const { email, password } = req.body;

    if (!email || !password) {
      console.log("[LOGIN] ❌ Missing email or password");
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log("[LOGIN] ❌ No user found for email:", email);
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      console.log("[LOGIN] ❌ Wrong password for:", email);
      return res.status(401).json({ message: "Invalid email or password." });
    }

    console.log("[LOGIN] ✅ Credentials valid for:", email);
    const { accessToken, user: safeUser } = await issueTokens(res, user);
    console.log("[LOGIN] ✅ Tokens issued, responding to client");

    return res.json({ token: accessToken, user: safeUser });
  } catch (err) {
    console.error("[LOGIN] ❌ Error:", err.message);
    return res.status(500).json({ message: "Server error during login." });
  }
};

// ────────────────────────────────────────────────────────
// GET /api/auth/google/callback
// ────────────────────────────────────────────────────────
exports.googleCallback = async (req, res) => {
  try {
    console.log("[GOOGLE CALLBACK] Hit");

    if (!req.user) {
      console.log("[GOOGLE CALLBACK] ❌ No user from passport");
      return res.redirect(`${process.env.CLIENT_URL}/login?error=no_user`);
    }

    console.log("[GOOGLE CALLBACK] ✅ User from passport:", req.user.email);
    const { accessToken } = await issueTokens(res, req.user);
    console.log("[GOOGLE CALLBACK] ✅ Tokens issued");

    const redirectUrl = `${process.env.CLIENT_URL}/auth/callback?token=${accessToken}`;
    console.log("[GOOGLE CALLBACK] Redirecting to:", redirectUrl);
    return res.redirect(redirectUrl);
  } catch (err) {
    console.error("[GOOGLE CALLBACK] ❌ Error:", err.message);
    return res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`);
  }
};

// ────────────────────────────────────────────────────────
// POST /api/auth/refresh
// ────────────────────────────────────────────────────────
exports.refresh = async (req, res) => {
  try {
    console.log("[REFRESH] Request received");
    const token = req.cookies.refreshToken;

    if (!token) {
      console.log("[REFRESH] ❌ No refresh token in cookie");
      return res.status(401).json({ message: "No refresh token." });
    }

    let payload;
    try {
      payload = verifyRefreshToken(token);
      console.log("[REFRESH] ✅ Refresh token verified for user:", payload.id);
    } catch {
      console.log("[REFRESH] ❌ Refresh token invalid or expired");
      clearRefreshCookie(res);
      return res.status(403).json({ message: "Invalid or expired refresh token." });
    }

    const stored = await RefreshToken.findOne({ token });
    if (!stored) {
      console.log("[REFRESH] ❌ Token not in DB — already revoked");
      clearRefreshCookie(res);
      return res.status(403).json({ message: "Refresh token has been revoked." });
    }

    await RefreshToken.deleteOne({ token });
    console.log("[REFRESH] Old token deleted from DB");

    const user = await User.findById(payload.id);
    if (!user) {
      console.log("[REFRESH] ❌ User not found:", payload.id);
      return res.status(404).json({ message: "User not found." });
    }

    const { accessToken, user: safeUser } = await issueTokens(res, user);
    console.log("[REFRESH] ✅ Token rotation complete for:", user.email);

    return res.json({ token: accessToken, user: safeUser });
  } catch (err) {
    console.error("[REFRESH] ❌ Error:", err.message);
    return res.status(500).json({ message: "Server error during token refresh." });
  }
};

// ────────────────────────────────────────────────────────
// POST /api/auth/logout
// ────────────────────────────────────────────────────────
exports.logout = async (req, res) => {
  try {
    console.log("[LOGOUT] Request received");
    const token = req.cookies.refreshToken;

    if (token) {
      await RefreshToken.deleteOne({ token });
      console.log("[LOGOUT] ✅ Refresh token deleted from DB");
    } else {
      console.log("[LOGOUT] No cookie found — nothing to delete from DB");
    }

    clearRefreshCookie(res);
    console.log("[LOGOUT] ✅ Cookie cleared, user logged out");
    return res.json({ message: "Logged out successfully." });
  } catch (err) {
    console.error("[LOGOUT] ❌ Error:", err.message);
    return res.status(500).json({ message: "Server error during logout." });
  }
};

// ────────────────────────────────────────────────────────
// POST /api/auth/logout-all
// ────────────────────────────────────────────────────────
exports.logoutAll = async (req, res) => {
  try {
    console.log("[LOGOUT ALL] Request received for user:", req.user._id);
    const result = await RefreshToken.deleteMany({ user: req.user._id });
    console.log(`[LOGOUT ALL] ✅ Deleted ${result.deletedCount} tokens from DB`);
    clearRefreshCookie(res);
    return res.json({ message: "Logged out from all devices." });
  } catch (err) {
    console.error("[LOGOUT ALL] ❌ Error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
};