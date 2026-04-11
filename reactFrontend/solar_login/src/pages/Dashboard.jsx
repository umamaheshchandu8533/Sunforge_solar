import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";
import { getMe, logout, sitevisit } from "../services/auth.service";
import "./Dashboard.css";
import api from "../utils/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState("visit");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    console.log("[DASHBOARD] Component mounted — fetching user...");
    const token = localStorage.getItem("token");

    if (!token) {
      console.log("[DASHBOARD] ❌ No token — redirecting to login");
      navigate("/login");
      return;
    }

    const fetchUser = async () => {
      try {
        const data = await getMe();
        setUser(data);
        console.log("[DASHBOARD] ✅ User loaded:", data.email);
      } catch (err) {
        console.log("[DASHBOARD] ❌ Failed to fetch user:", err.message);
        navigate("/login");
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    console.log("[DASHBOARD] Logout initiated...");
    await logout(); // calls backend → deletes refresh token from DB
    console.log("[DASHBOARD] ✅ Logout complete — navigating to login");
    navigate("/login");
  };

  const menuItems = [
    {
      id: "visit",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="20" height="20">
          <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      label: "Book a Site Visit",
      desc: "Schedule an expert visit to your location",
    },
    {
      id: "products",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="20" height="20">
          <path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z" />
          <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
          <line x1="12" y1="12" x2="12" y2="16" />
          <line x1="10" y1="14" x2="14" y2="14" />
        </svg>
      ),
      label: "Browse Products",
      desc: "Explore our solar panels, inverters & more",
    },
  ];

  return (
    <div className="dash-layout">
      {/* ── Sidebar ── */}
      <aside className="dash-sidebar">
        {/* Logo */}
        <div className="dash-logo">
          <span className="dash-logo-icon">☀</span>
          <span className="dash-logo-text">SOLARA<span className="dash-logo-accent">EPC</span></span>
        </div>

        {/* Nav */}
        <nav className="dash-nav">
          <p className="dash-nav-label">MENU</p>
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`dash-nav-item ${activeMenu === item.id ? "dash-nav-active" : ""}`}
              onClick={() => {
                console.log(`[DASHBOARD] Menu clicked: ${item.label}`);
                setActiveMenu(item.id);
              }}
            >
              <span className="dash-nav-icon">{item.icon}</span>
              <span className="dash-nav-text">{item.label}</span>
              {activeMenu === item.id && <span className="dash-nav-indicator" />}
            </button>
          ))}
        </nav>

        {/* User + Logout at bottom */}
        <div className="dash-sidebar-footer">
          <div className="dash-user-card">
            <div className="dash-avatar">
              {user?.avatar
                ? <img src={user.avatar} alt="avatar" className="dash-avatar-img" />
                : <span>{user?.name?.[0]?.toUpperCase() || "U"}</span>
              }
            </div>
            <div className="dash-user-info">
              <p className="dash-user-name">{user?.name || "Loading..."}</p>
              <p className="dash-user-email">{user?.email || ""}</p>
            </div>
          </div>

          <button
            className="dash-logout-btn"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="dash-main">
        {activeMenu === "visit" && <BookVisit user={user} />}
        {activeMenu === "products" && <BrowseProducts />}
      </main>
    </div>
  );
}

/* ── Book a Site Visit panel ── */
function BookVisit({ user }) {
  const [form, setForm] = useState({ name: "", phone: "", address: "", date: "", note: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (user?.name) setForm((f) => ({ ...f, name: user.name }));
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("[BOOK VISIT] Form submitted:", form);
    setLoading(true);
    setErrorMsg("");

    const templateParams = {
      name: form.name,
      phone: form.phone,
      address: form.address,
      date: form.date,
      note: form.note || "NA",
      email: user?.email || "test@gmail.com", // 👈 important
    };
    const result = await sitevisit(templateParams);

    // ❌ Handle failure cases only
    if (!result.success) {
      setErrorMsg(result.message);
      //alert(result.message);   // already booked OR server error
      setLoading(false);
      return;
    }

    // ✅ Success case (your existing logic)
    setSubmitted(true);
    setLoading(false);

  };

  if (submitted) {
    return (
      <div className="panel-content">
        <div className="success-card">
          <div className="success-icon">✓</div>
          <h2>Visit Booked!</h2>
          <p>Our team will reach out to confirm your site visit at <strong>{form.address}</strong> on <strong>{form.date}</strong>.</p>
          <button className="btn-primary-dash" onClick={() => setSubmitted(false)}>Book Another</button>
        </div>
      </div>
    );
  }

  if (errorMsg) {
  return (
    <div className="panel-content">
      <div className="success-card" style={{ borderColor: "#ff4d4f" }}>
        <div className="success-icon" style={{ color: "#ff4d4f" }}>✕</div>
        <h2>Booking Failed</h2>
        <p>{errorMsg}</p>
        <button
          className="btn-primary-dash"
          onClick={() => setErrorMsg("")}
        >
          Try Again
        </button>
      </div>
    </div>
  );
}



  return (
    <div className="panel-content">
      <div className="panel-header">
        <h1 className="panel-title">Book a Site Visit</h1>
        <p className="panel-sub">Our solar experts will visit your site for a free assessment and feasibility report.</p>
      </div>

      <div className="visit-grid">
        <form className="visit-form glass-panel" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" required />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 XXXXX XXXXX" required />
            </div>
          </div>
          <div className="form-group">
            <label>Site Address</label>
            <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Full address of the installation site" required />
          </div>
          <div className="form-group">
            <label>Preferred Date</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required min={new Date().toISOString().split("T")[0]} />
          </div>
          <div className="form-group">
            <label>Additional Notes</label>
            <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Roof type, current electricity bill, special requirements..." rows={3} />
          </div>
          <button
            type="submit"
            className="btn-primary-dash"
            disabled={loading}
          >
            {loading ? "Scheduling..." : "Schedule Visit →"}
          </button>
        </form>

        <div className="visit-info">
          <div className="info-card glass-panel">
            <div className="info-icon">🕐</div>
            <h4>Free Assessment</h4>
            <p>No cost, no obligation. Our experts assess your site and provide a detailed report.</p>
          </div>
          <div className="info-card glass-panel">
            <div className="info-icon">📋</div>
            <h4>What We Check</h4>
            <p>Roof strength, shadow analysis, electrical load, grid connection points.</p>
          </div>
          <div className="info-card glass-panel">
            <div className="info-icon">⚡</div>
            <h4>Quick Turnaround</h4>
            <p>Receive your feasibility report within 48 hours of the site visit.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Browse Products panel ── */
function BrowseProducts() {
  const products = [
    { name: "Tier-1 Monocrystalline Panel", watt: "545W", brand: "Waaree / Adani", price: "₹18,500", tag: "Best Seller", color: "#FFB830" },
    { name: "String Inverter", watt: "10 kW", brand: "Solis / Growatt", price: "₹42,000", tag: "Popular", color: "#00D4AA" },
    { name: "Hybrid Inverter + BESS", watt: "5 kW + 10kWh", brand: "Deye / Huawei", price: "₹1,85,000", tag: "Premium", color: "#7C6FFF" },
    { name: "Bifacial Solar Panel", watt: "580W", brand: "Longi / Jinko", price: "₹21,000", tag: "High Yield", color: "#FF6B6B" },
    { name: "ACDB + DCDB Combo", watt: "For up to 25 kW", brand: "SolaraEPC OEM", price: "₹8,500", tag: "Essential", color: "#FFB830" },
    { name: "Earthing & Lightning Kit", watt: "Complete Set", brand: "SolaraEPC OEM", price: "₹4,200", tag: "Safety", color: "#00D4AA" },
  ];

  return (
    <div className="panel-content">
      <div className="panel-header">
        <h1 className="panel-title">Browse Products</h1>
        <p className="panel-sub">Premium solar equipment sourced from Tier-1 manufacturers with full warranty support.</p>
      </div>

      <div className="products-grid">
        {products.map((p) => (
          <div key={p.name} className="product-card glass-panel">
            <div className="product-tag" style={{ color: p.color, background: p.color + "18" }}>{p.tag}</div>
            <div className="product-icon" style={{ color: p.color }}>⚡</div>
            <h3 className="product-name">{p.name}</h3>
            <p className="product-watt">{p.watt}</p>
            <p className="product-brand">{p.brand}</p>
            <div className="product-footer">
              <span className="product-price">{p.price}</span>
              <button className="btn-outline-dash">Enquire</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}