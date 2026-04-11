const rateLimit = require("express-rate-limit");

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    console.log(`[RATE LIMIT] General limit hit for IP: ${req.ip}`);
    res.status(429).json({ message: "Too many requests. Please try again later." });
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    console.log(`[RATE LIMIT] Auth limit hit for IP: ${req.ip} on ${req.originalUrl}`);
    res.status(429).json({ message: "Too many auth attempts. Please try again in 15 minutes." });
  },
});

module.exports = { generalLimiter, authLimiter };