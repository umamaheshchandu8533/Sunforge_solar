const passport = require("passport");
const { Strategy: GoogleStrategy } = require("passport-google-oauth20");
const User = require("../models/user.model");

console.log("[PASSPORT] Initializing Google OAuth strategy...");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        console.log("[PASSPORT] Google profile received for:", profile.emails?.[0]?.value);

        const email = profile.emails?.[0]?.value;
        if (!email) {
          console.log("[PASSPORT] ❌ No email returned from Google");
          return done(new Error("No email from Google"), null);
        }

        let user = await User.findOne({ email });

        if (user) {
          console.log("[PASSPORT] Existing user found:", email);
          // Link Google to existing email/password account
          if (!user.googleId) {
            console.log("[PASSPORT] Linking Google ID to existing account");
            user.googleId = profile.id;
            user.avatar = profile.photos?.[0]?.value || user.avatar;
            await user.save();
          }
        } else {
          console.log("[PASSPORT] New user — creating account for:", email);
          user = await User.create({
            googleId: profile.id,
            name: profile.displayName,
            email,
            avatar: profile.photos?.[0]?.value || "",
            isVerified: true,
          });
          console.log("[PASSPORT] ✅ New user created:", user._id);
        }

        return done(null, user);
      } catch (err) {
        console.error("[PASSPORT] ❌ Error during Google strategy:", err.message);
        return done(err, null);
      }
    }
  )
);

console.log("[PASSPORT] ✅ Google OAuth strategy registered");