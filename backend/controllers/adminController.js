// controllers/adminController.js
const SiteVisit = require("../models/SiteVisit");
const Product = require("../models/product.model");

// ─────────────────────────────────────────────────────────────
// GET /admin/visits  —  All scheduled site visits
// ─────────────────────────────────────────────────────────────
exports.getAllVisits = async (req, res) => {
  console.log("[ADMIN] getAllVisits → request received");
  try {
    const visits = await SiteVisit.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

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
// POST /admin/products  —  Create a new product
// ─────────────────────────────────────────────────────────────
// controllers/adminController.js

exports.createProduct = async (req, res) => {
  console.log("[ADMIN] createProduct → request received");

  try {
    const { name, category, brand, capacity, price, stock, image, description, isActive } = req.body;

    // duplicate product check

    const existing = await Product.findOne({
      category: category.trim(),
      brand: { $regex: new RegExp(`^${brand.trim()}$`, "i") },
      capacity: { $regex: new RegExp(`^${capacity.trim()}$`, "i") },
    });
    if (existing) {
      return res.status(409).json({ message: "A product with this category, brand and capacity already exists" });
    }

    // ── Basic Validation ─────────────────────────────
    if (!name?.trim()) {
      return res.status(400).json({ message: "Product name is required" });
    }

    if (!category?.trim()) {
      return res.status(400).json({ message: "Category is required" });
    }

    if (!brand?.trim()) {
      return res.status(400).json({ message: "Brand is required" });
    }

    if (!capacity?.trim()) {
      return res.status(400).json({ message: "Capacity is required" });
    }

    const parsedPrice = Number(price);
    if (!price || isNaN(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({ message: "Enter a valid price greater than 0" });
    }

    const parsedStock = Number(stock);
    if (stock === undefined || isNaN(parsedStock) || parsedStock < 0) {
      return res.status(400).json({ message: "Stock must be 0 or more" });
    }

    if (!Number.isInteger(parsedStock)) {
      return res.status(400).json({ message: "Stock must be a whole number" });
    }

    // ── Create Product Object ─────────────────────────
    const productData = {
      name: name.trim(),
      category: category.trim(),
      brand: brand.trim(),       // add
      capacity: capacity.trim(),
      price: parsedPrice,
      stock: parsedStock,
      image: image?.trim() || "",
      description: description?.trim() || "",
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    };

    // ── Save to DB ───────────────────────────────────
    const product = await Product.create(productData);

    console.log(`[ADMIN] createProduct → ✅ Created | id: ${product._id}`);

    return res.status(201).json({
      message: "Product created successfully",
      product,
    });

  } catch (err) {
    console.error("[ADMIN] createProduct → ❌ Error:", err.message);

    // Mongoose validation errors fallback
    if (err.name === "ValidationError") {
      const firstError = Object.values(err.errors)[0].message;
      return res.status(400).json({ message: firstError });
    }

    return res.status(500).json({
      message: "Failed to create product",
    });
  }
};

// ─────────────────────────────────────────────────────────────
// PATCH /admin/products/:id/stock  —  Update stock for one product
// ─────────────────────────────────────────────────────────────
// controllers/adminController.js

exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, category, brand, capacity, price, stock, image, description, isActive } = req.body;

  console.log(`[ADMIN] updateProduct → request | id: ${id}`);

  // duplicate check

  const existing = await Product.findOne({
    category: category.trim(),
    brand: { $regex: new RegExp(`^${brand.trim()}$`, "i") },
    capacity: { $regex: new RegExp(`^${capacity.trim()}$`, "i") },
    _id: { $ne: id },
  });
  if (existing) {
    return res.status(409).json({ message: "A product with this category, brand and capacity already exists" });
  }

  // ── Validation ─────────────────────────────
  if (!name?.trim()) {
    return res.status(400).json({ message: "Product name is required" });
  }

  if (!category?.trim()) {
    return res.status(400).json({ message: "Category is required" });
  }

  if (!brand?.trim()) {
    return res.status(400).json({ message: "Brand is required" });
  }

  if (!capacity?.trim()) {
    return res.status(400).json({ message: "Capacity is required" });
  }

  const parsedPrice = Number(price);
  if (!price || isNaN(parsedPrice) || parsedPrice <= 0) {
    return res.status(400).json({ message: "Enter valid price" });
  }

  const parsedStock = Number(stock);
  if (stock === undefined || isNaN(parsedStock) || parsedStock < 0) {
    return res.status(400).json({ message: "Stock must be ≥ 0" });
  }

  if (!Number.isInteger(parsedStock)) {
    return res.status(400).json({ message: "Stock must be integer" });
  }

  try {
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // ── Update fields ─────────────────────────
    product.name = name.trim();
    product.category = category.trim();
    product.brand = brand.trim();
    product.capacity = capacity.trim();
    product.price = parsedPrice;
    product.stock = parsedStock;
    product.image = image?.trim() || "";
    product.description = description?.trim() || "";
    product.isActive = isActive !== undefined ? Boolean(isActive) : product.isActive;

    await product.save();

    console.log(`[ADMIN] updateProduct → ✅ Updated | ${product.name}`);

    return res.status(200).json({
      message: "Product updated successfully",
      product,
    });

  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid product id" });
    }

    console.error("[ADMIN] updateProduct → ❌ Error:", err.message);

    return res.status(500).json({
      message: "Failed to update product",
    });
  }
};