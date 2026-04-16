// pages/AdminVisits.jsx
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { logout } from "../services/auth.service";
import "./AdminVisits.css";

// ─────────────────────────────────────────────────────────────
// Add Product Modal
// ─────────────────────────────────────────────────────────────
function AddProductModal({ onClose, onSuccess, initialData = null }) {
  const [form, setForm] = useState({
    name: "",
    brand: "",      // add
    capacity: "",
    category: "",
    price: "",
    stock: "",
    image: "",
    description: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  // To prefill data when user tries to update a product
  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || "",
        brand: initialData.brand || "",
        capacity: initialData.capacity || "",
        category: initialData.category || "",
        price: initialData.price || "",
        stock: initialData.stock || "",
        image: initialData.image || "",
        description: initialData.description || "",
        isActive: initialData.isActive ?? true,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    // Clear that field's error as soon as the user edits it
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const errors = {};

    if (!form.name.trim()) {
      errors.name = "Product name is required";
    }
    if (!form.brand.trim()) {
      errors.brand = "Brand is required";
    }

    if (!form.capacity.trim()) {
      errors.capacity = "Capacity is required";
    }

    if (!form.category) {
      errors.category = "Please select a category";
    }

    if (form.price === "" || form.price === null) {
      errors.price = "Price is required";
    } else if (isNaN(Number(form.price)) || Number(form.price) <= 0) {
      errors.price = "Enter a valid price greater than \u20b90";
    }

    if (form.stock === "" || form.stock === null) {
      errors.stock = "Stock quantity is required";
    } else if (isNaN(Number(form.stock)) || Number(form.stock) < 0) {
      errors.stock = "Stock must be 0 or more";
    } else if (!Number.isInteger(Number(form.stock))) {
      errors.stock = "Stock must be a whole number";
    }

    return errors;
  };

  const handleSubmit = async () => {
    setError("");
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      };
      let res;
      if (initialData) {
        // ✅ UPDATE
        res = await api.put(`/admin/products/${initialData._id}`, payload);
      } else {
        // ✅ CREATE
        res = await api.post("/admin/products", payload);
      }
      onSuccess(res.data.product);
      onClose();
    } catch (err) {
      console.error("[ADD PRODUCT] \u274c", err.message);
      setError(err.response?.data?.message || "Failed to add product. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="apm-backdrop" onClick={handleBackdrop}>
      <div className="apm-modal">
        {/* Header */}
        <div className="apm-header">
          <div className="apm-header-left">
            <div className="apm-header-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
                <line x1="3.27" y1="6.96" x2="12" y2="12.01" />
                <line x1="20.73" y1="6.96" x2="12" y2="12.01" />
              </svg>
            </div>
            <div>
              <h2 className="apm-title">{initialData ? "Update Product" : "Add New Product"}</h2>
              <p className="apm-subtitle">
                Fields marked <span style={{ color: "#f59e0b" }}>*</span> are required
              </p>
            </div>
          </div>
          <button className="apm-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form Body */}
        <div className="apm-body">

          {/* API-level error (e.g. duplicate SKU) */}
          {error && (
            <div className="apm-error">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {/* Row 1 - Name + SKU */}
          <div className="apm-row">
            <div className="apm-field apm-field-grow">
              <label className="apm-label">
                Product Name <span className="apm-required">*</span>
              </label>
              <input
                className={`apm-input${fieldErrors.name ? " apm-input-error" : ""}`}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Tier-1 Monocrystalline Panel"
              />
              {fieldErrors.name && (
                <span className="apm-field-error">{fieldErrors.name}</span>
              )}
            </div>
          </div>

          {/* row for brand and capacity */}

          {/* Row 2 - Brand + Capacity */}
          <div className="apm-row">
            <div className="apm-field apm-field-grow">
              <label className="apm-label">
                Brand <span className="apm-required">*</span>
              </label>
              <input
                className={`apm-input${fieldErrors.brand ? " apm-input-error" : ""}`}
                name="brand"
                value={form.brand}
                onChange={handleChange}
                placeholder="e.g. Waaree, Adani, Tata Power"
              />
              {fieldErrors.brand && (
                <span className="apm-field-error">{fieldErrors.brand}</span>
              )}
            </div>
            <div className="apm-field apm-field-grow">
              <label className="apm-label">
                Capacity <span className="apm-required">*</span>
              </label>
              <input
                className={`apm-input${fieldErrors.capacity ? " apm-input-error" : ""}`}
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                placeholder="e.g. 540W, 10kWh, 5kVA"
              />
              {fieldErrors.capacity && (
                <span className="apm-field-error">{fieldErrors.capacity}</span>
              )}
            </div>
          </div>

          {/* Row 2 - Category + Price + Stock */}
          <div className="apm-row">
            <div className="apm-field apm-field-grow">
              <label className="apm-label">
                Category <span className="apm-required">*</span>
              </label>
              <select
                className={`apm-input apm-select${fieldErrors.category ? " apm-input-error" : ""}`}
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="">Select category...</option>
                <option value="Solar Panels">Solar Panels</option>
                <option value="Inverters">Inverters</option>
                <option value="Battery Storage">Battery Storage</option>
                <option value="Mounting Structures">Mounting Structures</option>
                <option value="Electrical Components">Electrical Components</option>
                <option value="Safety Equipment">Safety Equipment</option>
                <option value="Accessories">Accessories</option>
                <option value="Other">Other</option>
              </select>
              {fieldErrors.category && (
                <span className="apm-field-error">{fieldErrors.category}</span>
              )}
            </div>
            <div className="apm-field apm-field-fixed">
              <label className="apm-label">
                Price (&#8377;) <span className="apm-required">*</span>
              </label>
              <input
                className={`apm-input${fieldErrors.price ? " apm-input-error" : ""}`}
                name="price"
                type="number"
                min="1"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. 18500"
              />
              {fieldErrors.price && (
                <span className="apm-field-error">{fieldErrors.price}</span>
              )}
            </div>
            <div className="apm-field apm-field-narrow">
              <label className="apm-label">
                Stock <span className="apm-required">*</span>
              </label>
              <input
                className={`apm-input${fieldErrors.stock ? " apm-input-error" : ""}`}
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                placeholder="0"
              />
              {fieldErrors.stock && (
                <span className="apm-field-error">{fieldErrors.stock}</span>
              )}
            </div>
          </div>

          {/* Row 3 - Image URL */}
          <div className="apm-row">
            <div className="apm-field apm-field-full">
              <label className="apm-label">
                Image URL <span className="apm-optional">(optional)</span>
              </label>
              <input
                className="apm-input"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/product-image.jpg"
              />
              {form.image && (
                <div className="apm-img-preview-wrap">
                  <img
                    src={form.image}
                    alt="Preview"
                    className="apm-img-preview"
                    onError={(e) => (e.target.style.display = "none")}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Row 4 - Description */}
          <div className="apm-row">
            <div className="apm-field apm-field-full">
              <label className="apm-label">
                Description <span className="apm-optional">(optional)</span>
              </label>
              <textarea
                className="apm-input apm-textarea"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Brief product description, specifications, or notes..."
                rows={3}
              />
            </div>
          </div>

          {/* Row 5 - isActive toggle */}
          <div className="apm-row apm-row-toggle">
            <label className="apm-toggle-label">
              <div
                className={`apm-toggle${form.isActive ? " apm-toggle-on" : ""}`}
                onClick={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}
              >
                <div className="apm-toggle-thumb" />
              </div>
              <span>
                List as <strong>{form.isActive ? "Active" : "Inactive"}</strong>
                <span className="apm-toggle-hint">
                  {form.isActive ? "Visible to customers" : "Hidden from store"}
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="apm-footer">
          <button className="apm-btn-cancel" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="apm-btn-save" onClick={handleSubmit} disabled={saving}>
            {saving ? (
              <>
                <div className="apm-btn-spinner" />
                Saving...
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Save Product
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Products Tab Component
// ─────────────────────────────────────────────────────────────
function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [successId, setSuccessId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      console.log("[ADMIN PRODUCTS] Fetching products...");
      try {
        const res = await api.get("/admin/products");
        console.log("[ADMIN PRODUCTS] Products fetched:", res.data.products.length);
        setProducts(res.data.products);
      } catch (err) {
        console.error("[ADMIN PRODUCTS] Fetch error:", err.message);
        setError("Failed to load products");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }, [products, search]);

  const handleProductAdded = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    setSuccessId(newProduct._id);
    setTimeout(() => setSuccessId(null), 2000);
    console.log("[ADMIN PRODUCTS] Product added:", newProduct.name);
  };

  if (loading)
    return (
      <div className="av-state">
        <div className="av-spinner" />
        <span>Loading products...</span>
      </div>
    );

  if (error)
    return (
      <div className="av-state error">
        <div className="av-state-icon">&#9888;</div>
        <span>{error}</span>
      </div>
    );

  const totalStock = products.reduce((sum, p) => sum + (p.stock ?? 0), 0);
  const lowStock = products.filter((p) => (p.stock ?? 0) <= 5).length;
  const outOfStock = products.filter((p) => (p.stock ?? 0) === 0).length;

  return (
    <>
      {(showAddModal || editProduct) && (
        <AddProductModal
          onClose={() => {
            setShowAddModal(false);
            setEditProduct(null);
          }}
          onSuccess={(product) => {
            if (editProduct) {
              // UPDATE existing product
              setProducts((prev) =>
                prev.map((p) =>
                  p._id === product._id ? product : p
                )
              );
            } else {
              // ADD new product
              handleProductAdded(product);
            }
          }}
          initialData={editProduct}
        />
      )}

      {/* Stats */}
      <div className="av-stats">
        <div className="av-stat-card">
          <p className="av-stat-label">Total Products</p>
          <p className="av-stat-value">{products.length}</p>
          <p className="av-stat-sub">In catalogue</p>
        </div>
        <div className="av-stat-card">
          <p className="av-stat-label">Total Stock</p>
          <p className="av-stat-value">{totalStock}</p>
          <p className="av-stat-sub">Units across all items</p>
        </div>
        <div className="av-stat-card ap-stat-warn">
          <p className="av-stat-label">Low Stock</p>
          <p className="av-stat-value">{lowStock}</p>
          <p className="av-stat-sub">5 or fewer units remaining</p>
        </div>
        <div className="av-stat-card ap-stat-danger">
          <p className="av-stat-label">Out of Stock</p>
          <p className="av-stat-value">{outOfStock}</p>
          <p className="av-stat-sub">0 units - needs restock</p>
        </div>
      </div>

      {/* Search + Add Button */}
      <div className="av-controls">
        <div className="av-search-wrap">
          <span className="av-search-icon">&#8981;</span>
          <input
            className="av-search"
            placeholder="Search by name, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="av-controls-right">
          <p className="av-result-count">
            Showing <span>{filtered.length}</span> of <span>{products.length}</span> products
          </p>
          <button
            className="ap-btn-add-product"
            onClick={() => setShowAddModal(true)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Product
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="av-table-wrap">
        <table className="av-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Category</th>
              <th>Brand</th>      {/* add */}
              <th>Capacity</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Active</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="10">
                  <div className="av-empty">
                    <div className="av-empty-icon">&#128230;</div>
                    <p className="av-empty-text">No products found</p>
                    <button
                      className="ap-btn-add-product ap-btn-empty-add"
                      onClick={() => setShowAddModal(true)}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Add your first product
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((p, i) => {
                const stock = p.stock ?? 0;
                const isSuccess = successId === p._id;
                const stockStatus = stock === 0 ? "out" : stock <= 5 ? "low" : "ok";

                return (
                  <tr key={p._id} className={isSuccess ? "ap-row-success" : ""}>
                    <td className="av-row-num">{String(i + 1).padStart(2, "0")}</td>
                    <td>
                      <div className="av-name-cell">
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="ap-product-thumb" />
                        ) : (
                          <div className="av-avatar ap-product-avatar">
                            {p.name?.[0]?.toUpperCase() || "?"}
                          </div>
                        )}
                        <div>
                          <span className="av-name-text">{p.name}</span>
                          {p.description && (
                            <span className="ap-product-desc" title={p.description}>
                              {p.description.length > 40
                                ? p.description.slice(0, 40) + "…"
                                : p.description}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="ap-category-badge">{p.category || "—"}</span>
                    </td>
                    <td>
                      <span className="ap-category-badge">{p.brand || "—"}</span>
                    </td>
                    <td>
                      <span className="ap-category-badge">{p.capacity || "—"}</span>
                    </td>
                    <td className="ap-price">
                      &#8377;{p.price?.toLocaleString("en-IN") || "—"}
                    </td>
                    <td>
                      <span className={`ap-stock-value ap-stock-${stockStatus}`}>
                        {stock}
                      </span>
                    </td>
                    <td>
                      <span className={`ap-status-badge ap-status-${stockStatus}`}>
                        {stockStatus === "out"
                          ? "Out of Stock"
                          : stockStatus === "low"
                            ? "Low Stock"
                            : "In Stock"}
                      </span>
                    </td>
                    <td>
                      <span className={`ap-active-dot ${p.isActive ? "ap-active-on" : "ap-active-off"}`}>
                        {p.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button className="ap-btn-edit" onClick={() => setEditProduct(p)}>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          width="13"
                          height="13"
                        >
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// Main AdminVisits Component
// ─────────────────────────────────────────────────────────────
export default function AdminVisits() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState("visits");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchVisits = async () => {
      try {
        const res = await api.get("/admin/visits");
        setVisits(res.data.visits);
      } catch (err) {
        if (err.response?.status === 403) {
          setError("Access denied - admins only");
        } else {
          setError("Failed to load visits");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchVisits();
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    navigate("/login");
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return visits.filter(
      (v) =>
        v.name?.toLowerCase().includes(q) ||
        v.phone?.includes(q) ||
        v.user?.email?.toLowerCase().includes(q)
    );
  }, [visits, search]);

  const today = new Date().toDateString();
  const todayCount = visits.filter((v) => new Date(v.date).toDateString() === today).length;
  const upcoming = visits.filter((v) => new Date(v.date) >= new Date()).length;

  if (loading) {
    return (
      <div className="av-state">
        <div className="av-spinner" />
        <span>Loading visits...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="av-state error">
        <div className="av-state-icon">&#9888;</div>
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="av-root">
      {/* Top Bar */}
      <header className="av-topbar">
        <div className="av-logo">
          <span className="av-logo-sun">&#9728;</span>
          SOLARA<span className="av-logo-accent">EPC</span>
        </div>
        <div className="av-topbar-right">
          <span className="av-admin-badge">Admin Panel</span>
          <button className="av-logout-btn" onClick={handleLogout} disabled={loggingOut}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="av-content">
        <div className="av-page-header">
          <h1 className="av-page-title">
            Admin <span>Dashboard</span>
          </h1>
          <p className="av-page-sub">Manage visits and product inventory</p>
        </div>

        {/* Tab Navigation */}
        <div className="av-tabs">
          <button
            className={`av-tab ${activeTab === "visits" ? "av-tab-active" : ""}`}
            onClick={() => setActiveTab("visits")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Site Visits
            <span className="av-tab-count">{visits.length}</span>
          </button>
          <button
            className={`av-tab ${activeTab === "products" ? "av-tab-active" : ""}`}
            onClick={() => setActiveTab("products")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
            Products
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "visits" ? (
          <>
            <div className="av-stats">
              <div className="av-stat-card">
                <p className="av-stat-label">Total Bookings</p>
                <p className="av-stat-value">{visits.length}</p>
                <p className="av-stat-sub">All time</p>
              </div>
              <div className="av-stat-card">
                <p className="av-stat-label">Today's Visits</p>
                <p className="av-stat-value">{todayCount}</p>
                <p className="av-stat-sub">{new Date().toLocaleDateString("en-IN")}</p>
              </div>
              <div className="av-stat-card">
                <p className="av-stat-label">Upcoming</p>
                <p className="av-stat-value">{upcoming}</p>
                <p className="av-stat-sub">From today onwards</p>
              </div>
            </div>

            <div className="av-controls">
              <div className="av-search-wrap">
                <span className="av-search-icon">&#8981;</span>
                <input
                  className="av-search"
                  placeholder="Search by name, phone or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <p className="av-result-count">
                Showing <span>{filtered.length}</span> of <span>{visits.length}</span> visits
              </p>
            </div>

            <div className="av-table-wrap">
              <table className="av-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Visit Date</th>
                    <th>Note</th>
                    <th>Booked On</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan="8">
                        <div className="av-empty">
                          <div className="av-empty-icon">&#128237;</div>
                          <p className="av-empty-text">No visits found</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((v, i) => (
                      <tr key={v._id}>
                        <td className="av-row-num">{String(i + 1).padStart(2, "0")}</td>
                        <td>
                          <div className="av-name-cell">
                            <div className="av-avatar">
                              {v.name?.[0]?.toUpperCase() || "?"}
                            </div>
                            <span className="av-name-text">{v.name}</span>
                          </div>
                        </td>
                        <td>{v.user?.email || "—"}</td>
                        <td>{v.phone}</td>
                        <td>{v.address}</td>
                        <td>
                          <span className="av-date-badge">
                            {new Date(v.date).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </td>
                        <td>
                          <span className="av-note" title={v.note}>
                            {v.note || "—"}
                          </span>
                        </td>
                        <td className="av-booked-on">
                          {new Date(v.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <AdminProducts />
        )}
      </main>
    </div>
  );
}