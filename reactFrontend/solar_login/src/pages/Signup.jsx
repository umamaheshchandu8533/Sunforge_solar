import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../services/auth.service";
import "../index.css";
import "./Auth.css";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    console.log("[SIGNUP PAGE] Submitting signup for:", form.email);

    try {
      const data = await signup(form.name, form.email, form.password);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      console.log("[SIGNUP PAGE] ✅ Signup success — navigating to dashboard");
      navigate("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.message || "Cannot connect to server.";
      console.log("[SIGNUP PAGE] ❌ Signup failed:", msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    console.log("[SIGNUP PAGE] Redirecting to Google OAuth...");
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
            Join India's<br />
            <span className="title-highlight">Solar Revolution</span>
          </h2>
          <p className="auth-left-sub">
            Create your free account and get instant access to your solar project management dashboard.
          </p>
          <div className="auth-features">
            {["Free project dashboard", "Real-time monitoring", "Expert support", "Subsidy guidance"].map((f) => (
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
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-sub">Start your solar journey today</p>

            {error && (
              <div className="auth-error">
                <span>⚠</span> {error}
              </div>
            )}

            <button className="google-btn" onClick={handleGoogle}>
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign up with Google
            </button>

            <div className="auth-divider">
              <span /><p>or create with email</p><span />
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="field-group">
                <label>Full Name</label>
                <input className="input-field" type="text" name="name"
                  placeholder="Your full name" value={form.name}
                  onChange={handleChange} required />
              </div>
              <div className="field-group">
                <label>Email Address</label>
                <input className="input-field" type="email" name="email"
                  placeholder="you@example.com" value={form.email}
                  onChange={handleChange} required />
              </div>
              <div className="field-group">
                <label>Password</label>
                <input className="input-field" type="password" name="password"
                  placeholder="Min 8 characters" value={form.password}
                  onChange={handleChange} required minLength={8} />
              </div>
              <div className="field-group">
                <label>Confirm Password</label>
                <input className="input-field" type="password" name="confirm"
                  placeholder="Repeat your password" value={form.confirm}
                  onChange={handleChange} required />
              </div>
              <button type="submit" className="btn-primary auth-submit" disabled={loading}>
                {loading ? <span className="spinner" /> : "Create Account →"}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}