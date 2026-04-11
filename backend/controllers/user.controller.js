const User = require("../models/user.model");

// ────────────────────────────────────────────────────────
// GET /api/user/me
// ────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  try {
    console.log("[GET ME] Request received for user:", req.user._id);

    const user = await User.findById(req.user._id).select(
      "-password -googleId"
    );

    if (!user) {
      console.log("[GET ME] ❌ User not found:", req.user._id);
      return res.status(404).json({ message: "User not found." });
    }

    console.log("[GET ME] ✅ Returning user data for:", user.email);
    return res.json(user);
  } catch (err) {
    console.error("[GET ME] ❌ Error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
};

// ────────────────────────────────────────────────────────
// PUT /api/user/me
// ────────────────────────────────────────────────────────
exports.updateMe = async (req, res) => {
  try {
    console.log("[UPDATE ME] Request received for user:", req.user._id);

    const allowed = ["name", "avatar"];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    console.log("[UPDATE ME] Fields to update:", Object.keys(updates));

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select("-password -googleId");

    console.log("[UPDATE ME] ✅ User updated successfully:", user.email);
    return res.json(user);
  } catch (err) {
    console.error("[UPDATE ME] ❌ Error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
};