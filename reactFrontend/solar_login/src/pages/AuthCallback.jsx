import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMe } from "../services/auth.service"; // ✅ import getMe

export default function AuthCallback() {
  console.log("[AUTH CALLBACK] Component mounted");
  const navigate = useNavigate();

  useEffect(() => {
    console.log("[AUTH CALLBACK] useEffect running");
    console.log("[AUTH CALLBACK] Current URL:", window.location.href);

    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    console.log("[AUTH CALLBACK] Token from URL:", token ? "✅ Found" : "❌ Not found");

    if (token) {
      localStorage.setItem("token", token);
      console.log("[AUTH CALLBACK] ✅ Token saved to localStorage");

      // ✅ Fetch user to get role, then redirect accordingly
      const fetchAndRedirect = async () => {
        try {
          const user = await getMe();
          localStorage.setItem("user", JSON.stringify(user)); // save user with role
          console.log("[AUTH CALLBACK] ✅ User fetched:", user.email, "| Role:", user.role);

          if (user?.role === "admin") {
            console.log("[AUTH CALLBACK] Admin detected → /admin/visits");
            navigate("/admin/visits", { replace: true });
          } else {
            console.log("[AUTH CALLBACK] User detected → /dashboard");
            navigate("/dashboard", { replace: true });
          }
        } catch (err) {
          console.log("[AUTH CALLBACK] ❌ Failed to fetch user:", err.message);
          navigate("/login?error=oauth_failed", { replace: true });
        }
      };

      fetchAndRedirect();
    } else {
      console.log("[AUTH CALLBACK] No token — redirecting to login");
      navigate("/login?error=oauth_failed");
    }
  }, []);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      background: "#0a0f1a",
      color: "#FFB830",
      gap: "16px",
      fontFamily: "sans-serif",
    }}>
      <span style={{ fontSize: "2rem" }}>☀</span>
      <p style={{ fontSize: "1.1rem", color: "#a0aec0" }}>Signing you in...</p>
    </div>
  );
}