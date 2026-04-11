const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      minlength: [8, "Password must be at least 8 characters"],
    },
    googleId: {
      type: String,
      default: null,
    },
    avatar: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// ── Hash password before saving ──────────────────────────
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  console.log("[USER MODEL] Hashing password for:", this.email);
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance method: compare password ───────────────────
userSchema.methods.matchPassword = async function (plain) {
  if (!this.password) {
    console.log("[USER MODEL] No password set — Google-only account:", this.email);
    return false;
  }
  return bcrypt.compare(plain, this.password);
};

// ── Never return sensitive fields ────────────────────────
userSchema.methods.toSafeObject = function () {
  const { _id, name, email, avatar, role, isVerified, createdAt } = this;
  return { _id, name, email, avatar, role, isVerified, createdAt };
};

module.exports = mongoose.model("User", userSchema);