import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/auth.service";
import "../index.css";
import "./Auth.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    console.log("[LOGIN PAGE] Submitting login for:", form.email);

    try {
      const data = await login(form.email, form.password);
      const user = data.user;
      console.log("user details",user)
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      console.log("[LOGIN PAGE] ✅ Login success — navigating to dashboard");
      if (user?.role === "admin") {
        navigate("/admin/visits");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Cannot connect to server.";
      console.log("[LOGIN PAGE] ❌ Login failed:", msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    console.log("[LOGIN PAGE] Redirecting to Google OAuth...");
    window.location.href = "http://localhost:5000/api/auth/google";
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
        <div className="auth-grid" />
      </div>

      <Link to="/" className="auth-back">← Back to Home</Link>

      <div className="auth-container">
        <div className="auth-left">
          <div className="auth-brand">
            <span className="logo-icon">☀</span>
            <span className="brand-name">SOLARA<span className="logo-accent">EPC</span></span>
          </div>
          <h2 className="auth-left-title">
            Power Your<br />
            <span className="title-highlight">Solar Journey</span>
          </h2>
          <p className="auth-left-sub">
            Access real-time project dashboards, energy monitoring, and performance analytics for your solar installations.
          </p>
          <div className="auth-features">
            {["Live energy monitoring", "Project status tracking", "O&M reports", "ROI analytics"].map((f) => (
              <div key={f} className="auth-feature">
                <span className="feat-check">✓</span> {f}
              </div>
            ))}
          </div>
          <div className="auth-deco-sun">
            <div className="deco-core" />
            <div className="deco-ring" />
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-card glass-card">
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-sub">Sign in to your SolaraEPC portal</p>

            {error && (
              <div className="auth-error">
                <span>⚠</span> {error}
              </div>
            )}

            <button className="google-btn" onClick={handleGoogle}>
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            <div className="auth-divider">
              <span /><p>or sign in with email</p><span />
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="field-group">
                <label>Email Address</label>
                <input className="input-field" type="email" name="email"
                  placeholder="you@example.com" value={form.email}
                  onChange={handleChange} required />
              </div>
              <div className="field-group">
                <label>Password</label>
                <input className="input-field" type="password" name="password"
                  placeholder="Enter your password" value={form.password}
                  onChange={handleChange} required />
              </div>
              <button type="submit" className="btn-primary auth-submit" disabled={loading}>
                {loading ? <span className="spinner" /> : "Sign In →"}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account? <Link to="/signup">Create one free</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}