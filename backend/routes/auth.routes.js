const router = require("express").Router();
const passport = require("passport");
const {
  signup,
  login,
  googleCallback,
  refresh,
  logout,
  logoutAll,
} = require("../controllers/auth.controller");
const { authLimiter } = require("../middleware/rateLimiter");
const { protect } = require("../middleware/protect");

// ── Email / Password ──────────────────────────────────────
router.post("/signup", authLimiter, signup);
router.post("/login",  authLimiter, login);

// ── Token management ─────────────────────────────────────
router.post("/refresh",      refresh);
router.post("/logout",       logout);
router.post("/logout-all",   protect, logoutAll);

// ── Google OAuth 2.0 ─────────────────────────────────────
// Step 1: Redirect user to Google consent screen
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

// Step 2: Google redirects back here with auth code
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${process.env.CLIENT_URL}/login?error=google_failed`,
    session: false,
  }),
  googleCallback
);

module.exports = router;