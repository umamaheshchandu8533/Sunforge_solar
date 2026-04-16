// routes/admin.routes.js
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/protect");
const isAdmin = require("../middleware/isAdmin");
const { getAllVisits, getAllProducts, updateProduct, createProduct } = require("../controllers/adminController");

// All admin routes require a valid JWT + admin role
router.use(protect);
router.use(isAdmin);

// ── Visits ──────────────────────────────────────────────────
router.get("/visits", getAllVisits);

// ── Products ─────────────────────────────────────────────────
router.get("/products", getAllProducts);
router.put("/products/:id/", updateProduct);
router.post("/products", createProduct);

module.exports = router;