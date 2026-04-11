const { verifyAccessToken } = require("../utils/jwt.utils");
const User = require("../models/user.model");

const protect = async (req, res, next) => {
  try {
    console.log(`[PROTECT] Checking token for: ${req.method} ${req.originalUrl}`);

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("[PROTECT] ❌ No Bearer token in request headers");
      return res.status(401).json({ message: "Access token required." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyAccessToken(token);
    console.log("[PROTECT] ✅ Token verified for user ID:", decoded.id);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      console.log("[PROTECT] ❌ User not found in DB for ID:", decoded.id);
      return res.status(401).json({ message: "User no longer exists." });
    }

    console.log("[PROTECT] ✅ Access granted to:", user.email);
    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      console.log("[PROTECT] ❌ Token expired");
      return res.status(401).json({ message: "Access token expired.", code: "TOKEN_EXPIRED" });
    }
    console.log("[PROTECT] ❌ Invalid token:", err.message);
    return res.status(401).json({ message: "Invalid access token." });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    console.log(`[AUTHORIZE] User role: ${req.user.role}, Required: ${roles}`);
    if (!roles.includes(req.user.role)) {
      console.log("[AUTHORIZE] ❌ Insufficient permissions for:", req.user.email);
      return res.status(403).json({ message: "You do not have permission." });
    }
    console.log("[AUTHORIZE] ✅ Permission granted");
    next();
  };
};

module.exports = { protect, authorize };