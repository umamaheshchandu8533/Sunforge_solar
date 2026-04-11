// controllers/adminController.js
const SiteVisit = require("../models/SiteVisit");
const Product   = require("../models/product.model");

// ─────────────────────────────────────────────────────────────
// GET /admin/visits  —  All scheduled site visits
// ─────────────────────────────────────────────────────────────
exports.getAllVisits = async (req, res) => {
  console.log("[ADMIN] getAllVisits → request received");
  try {
    const visits = await SiteVisit.find()
      .populate("user", "name email") // pulls user name & email from User model
      .sort({ createdAt: -1 });       // newest first

    console.log(`[ADMIN] getAllVisits → ✅ ${visits.length} visit(s) fetched`);
    return res.status(200).json({ visits });
  } catch (err) {
    console.error("[ADMIN] getAllVisits → ❌ Error:", err.message);
    return res.status(500).json({ message: "Failed to fetch visits" });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /admin/products  —  All products with stock info
// ─────────────────────────────────────────────────────────────
exports.getAllProducts = async (req, res) => {
  console.log("[ADMIN] getAllProducts → request received");
  try {
    const products = await Product.find({ isActive: true }).sort({ createdAt: -1 });

    console.log(`[ADMIN] getAllProducts → ✅ ${products.length} product(s) fetched`);
    return res.status(200).json({ products });
  } catch (err) {
    console.error("[ADMIN] getAllProducts → ❌ Error:", err.message);
    return res.status(500).json({ message: "Failed to fetch products" });
  }
};

// ─────────────────────────────────────────────────────────────
// PATCH /admin/products/:id/stock  —  Update stock for one product
// ─────────────────────────────────────────────────────────────
exports.updateProductStock = async (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;

  console.log(`[ADMIN] updateProductStock → request received | productId: ${id} | newStock: ${stock}`);

  // ── Validation ──
  if (stock === undefined || stock === null) {
    console.warn("[ADMIN] updateProductStock → ⚠ Missing stock value in request body");
    return res.status(400).json({ message: "stock is required in request body" });
  }

  const parsed = Number(stock);

  if (!Number.isInteger(parsed) || parsed < 0) {
    console.warn(`[ADMIN] updateProductStock → ⚠ Invalid stock value: ${stock}`);
    return res.status(400).json({ message: "stock must be a non-negative integer" });
  }

  try {
    const product = await Product.findById(id);

    if (!product) {
      console.warn(`[ADMIN] updateProductStock → ⚠ Product not found | id: ${id}`);
      return res.status(404).json({ message: "Product not found" });
    }

    const previousStock = product.stock;
    product.stock = parsed;
    await product.save();

    console.log(
      `[ADMIN] updateProductStock → ✅ Stock updated | product: "${product.name}" | ${previousStock} → ${parsed}`
    );

    return res.status(200).json({
      message: "Stock updated successfully",
      product: {
        _id:      product._id,
        name:     product.name,
        sku:      product.sku,
        stock:    product.stock,
        category: product.category,
        price:    product.price,
      },
    });
  } catch (err) {
    // Mongoose cast error — invalid ObjectId format
    if (err.name === "CastError") {
      console.warn(`[ADMIN] updateProductStock → ⚠ Invalid product id format: ${id}`);
      return res.status(400).json({ message: "Invalid product id" });
    }
    console.error("[ADMIN] updateProductStock → ❌ Error:", err.message);
    return res.status(500).json({ message: "Failed to update stock" });
  }
};