// pages/AdminVisits.jsx
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { logout } from "../services/auth.service";
import "./AdminVisits.css";

// ─────────────────────────────────────────────────────────────
// Products Tab Component
// ─────────────────────────────────────────────────────────────
function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editStock, setEditStock] = useState("");
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [successId, setSuccessId] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      console.log("[ADMIN PRODUCTS] Fetching products...");
      try {
        const res = await api.get("/admin/products");
        console.log("[ADMIN PRODUCTS] ✅ Products fetched:", res.data.products.length);
        setProducts(res.data.products);
      } catch (err) {
        console.error("[ADMIN PRODUCTS] ❌ Fetch error:", err.message);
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
        p.category?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q)
    );
  }, [products, search]);

  const startEdit = (product) => {
    setEditingId(product._id);
    setEditStock(product.stock ?? "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditStock("");
  };

  const saveStock = async (productId) => {
    if (editStock === "" || isNaN(Number(editStock))) return;
    setSaving(true);
    console.log("[ADMIN PRODUCTS] Saving stock for:", productId, "→", editStock);
    try {
      await api.patch(`/admin/products/${productId}/stock`, {
        stock: Number(editStock),
      });
      setProducts((prev) =>
        prev.map((p) =>
          p._id === productId ? { ...p, stock: Number(editStock) } : p
        )
      );
      setSuccessId(productId);
      setTimeout(() => setSuccessId(null), 2000);
      setEditingId(null);
      setEditStock("");
      console.log("[ADMIN PRODUCTS] ✅ Stock updated");
    } catch (err) {
      console.error("[ADMIN PRODUCTS] ❌ Save error:", err.message);
      alert("Failed to update stock. Please try again.");
    } finally {
      setSaving(false);
    }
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
        <div className="av-state-icon">⚠</div>
        <span>{error}</span>
      </div>
    );

  const totalStock = products.reduce((sum, p) => sum + (p.stock ?? 0), 0);
  const lowStock = products.filter((p) => (p.stock ?? 0) <= 5).length;
  const outOfStock = products.filter((p) => (p.stock ?? 0) === 0).length;

  return (
    <>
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
          <p className="av-stat-sub">≤ 5 units remaining</p>
        </div>
        <div className="av-stat-card ap-stat-danger">
          <p className="av-stat-label">Out of Stock</p>
          <p className="av-stat-value">{outOfStock}</p>
          <p className="av-stat-sub">0 units — needs restock</p>
        </div>
      </div>

      {/* Search + count */}
      <div className="av-controls">
        <div className="av-search-wrap">
          <span className="av-search-icon">⌕</span>
          <input
            className="av-search"
            placeholder="Search by name, category or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <p className="av-result-count">
          Showing <span>{filtered.length}</span> of <span>{products.length}</span> products
        </p>
      </div>

      {/* Products Table */}
      <div className="av-table-wrap">
        <table className="av-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="8">
                  <div className="av-empty">
                    <div className="av-empty-icon">📦</div>
                    <p className="av-empty-text">No products found</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((p, i) => {
                const stock = p.stock ?? 0;
                const isEditing = editingId === p._id;
                const isSuccess = successId === p._id;
                const stockStatus =
                  stock === 0
                    ? "out"
                    : stock <= 5
                    ? "low"
                    : "ok";

                return (
                  <tr key={p._id} className={isSuccess ? "ap-row-success" : ""}>
                    <td className="av-row-num">{String(i + 1).padStart(2, "0")}</td>
                    <td>
                      <div className="av-name-cell">
                        {p.image ? (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="ap-product-thumb"
                          />
                        ) : (
                          <div className="av-avatar ap-product-avatar">
                            {p.name?.[0]?.toUpperCase() || "?"}
                          </div>
                        )}
                        <span className="av-name-text">{p.name}</span>
                      </div>
                    </td>
                    <td className="ap-sku">{p.sku || "—"}</td>
                    <td>
                      <span className="ap-category-badge">{p.category || "—"}</span>
                    </td>
                    <td className="ap-price">
                      ₹{p.price?.toLocaleString("en-IN") || "—"}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          className="ap-stock-input"
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveStock(p._id);
                            if (e.key === "Escape") cancelEdit();
                          }}
                          autoFocus
                        />
                      ) : (
                        <span className={`ap-stock-value ap-stock-${stockStatus}`}>
                          {stock}
                        </span>
                      )}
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
                      {isEditing ? (
                        <div className="ap-action-group">
                          <button
                            className="ap-btn-save"
                            onClick={() => saveStock(p._id)}
                            disabled={saving}
                          >
                            {saving ? "..." : "Save"}
                          </button>
                          <button
                            className="ap-btn-cancel"
                            onClick={cancelEdit}
                            disabled={saving}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          className="ap-btn-edit"
                          onClick={() => startEdit(p)}
                        >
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
                          Edit Stock
                        </button>
                      )}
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
  const [activeTab, setActiveTab] = useState("visits"); // "visits" | "products"
  const navigate = useNavigate();

  console.log("[ADMIN VISITS] Component mounted");

  // ── Fetch all visits on mount ──────────────────────────────────────
  useEffect(() => {
    const fetchVisits = async () => {
      console.log("[ADMIN VISITS] Fetching all site visits...");
      try {
        const res = await api.get("/admin/visits");
        console.log("[ADMIN VISITS] ✅ Visits fetched:", res.data.visits.length, "records");
        setVisits(res.data.visits);
      } catch (err) {
        console.error("[ADMIN VISITS] ❌ Fetch error:", err.message);
        if (err.response?.status === 403) {
          console.warn("[ADMIN VISITS] 🚫 403 Forbidden — not an admin");
          setError("Access denied — admins only");
        } else {
          setError("Failed to load visits");
        }
      } finally {
        setLoading(false);
        console.log("[ADMIN VISITS] Loading complete");
      }
    };
    fetchVisits();
  }, []);

  // ── Logout ────────────────────────────────────────────────────────
  const handleLogout = async () => {
    console.log("[ADMIN VISITS] Logout initiated...");
    setLoggingOut(true);
    await logout();
    console.log("[ADMIN VISITS] ✅ Logout complete — redirecting to login");
    navigate("/login");
  };

  // ── Search filter (visits) ─────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return visits.filter(
      (v) =>
        v.name?.toLowerCase().includes(q) ||
        v.phone?.includes(q) ||
        v.user?.email?.toLowerCase().includes(q)
    );
  }, [visits, search]);

  useEffect(() => {
    if (search) {
      console.log(`[ADMIN VISITS] Search: "${search}" → ${filtered.length} result(s)`);
    }
  }, [search]);

  // ── Computed stats ────────────────────────────────────────────────
  const today = new Date().toDateString();
  const todayCount = visits.filter(
    (v) => new Date(v.date).toDateString() === today
  ).length;
  const upcoming = visits.filter((v) => new Date(v.date) >= new Date()).length;

  // ── Loading state ─────────────────────────────────────────────────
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
        <div className="av-state-icon">⚠</div>
        <span>{error}</span>
      </div>
    );
  }

  // ── Main render ───────────────────────────────────────────────────
  return (
    <div className="av-root">

      {/* ── Top Bar ── */}
      <header className="av-topbar">
        <div className="av-logo">
          <span className="av-logo-sun">☀</span>
          SOLARA<span className="av-logo-accent">EPC</span>
        </div>
        <div className="av-topbar-right">
          <span className="av-admin-badge">Admin Panel</span>
          <button
            className="av-logout-btn"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="av-content">

        {/* Page Header */}
        <div className="av-page-header">
          <h1 className="av-page-title">
            Admin <span>Dashboard</span>
          </h1>
          <p className="av-page-sub">Manage visits and product inventory</p>
        </div>

        {/* ── Tab Navigation ── */}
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

        {/* ── Tab Content ── */}
        {activeTab === "visits" ? (
          <>
            {/* Stats */}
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

            {/* Search + Result count */}
            <div className="av-controls">
              <div className="av-search-wrap">
                <span className="av-search-icon">⌕</span>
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

            {/* Visits Table */}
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
                          <div className="av-empty-icon">📭</div>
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