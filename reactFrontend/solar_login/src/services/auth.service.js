import api from "../utils/api";

// ── Signup ───────────────────────────────────────────────
export const signup = async (name, email, password) => {
  console.log("[AUTH SERVICE] Signing up:", email);
  const res = await api.post("/auth/signup", { name, email, password });
  console.log("[AUTH SERVICE] ✅ Signup successful");
  return res.data; // { token, user }
};

// ── Login ────────────────────────────────────────────────
export const login = async (email, password) => {
  console.log("[AUTH SERVICE] Logging in:", email);
  const res = await api.post("/auth/login", { email, password });
  console.log("[AUTH SERVICE] ✅ Login successful");
  return res.data; // { token, user }
};

// ── Logout — hits backend to delete refresh token from DB ─
export const logout = async () => {
  console.log("[AUTH SERVICE] Logging out — calling backend...");
  try {
    await api.post("/auth/logout");
    console.log("[AUTH SERVICE] ✅ Backend logout successful — refresh token deleted from DB");
  } catch (err) {
    console.error("[AUTH SERVICE] ❌ Backend logout failed:", err.message);
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    console.log("[AUTH SERVICE] localStorage cleared");
  }
};

// ── Get current user ─────────────────────────────────────
export const getMe = async () => {
  console.log("[AUTH SERVICE] Fetching current user...");
  const res = await api.get("/user/me");
  console.log("[AUTH SERVICE] ✅ User fetched:", res.data.email);
  return res.data;
};

// ── SiteVisit ─────────────────────────────────────


export const sitevisit = async (payload) => {
  console.log("[SERVICE] Sending sitevisit request");

  try {
    const res = await api.post("/user/sitevisit", payload);

    return {
      success: true,
      message: res.data.message || "Visit scheduled successfully",
      data: res.data,
    };

  } catch (error) {
    console.error("[SERVICE] ❌ sitevisit error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "There was an error scheduling a visit. Please try again later.",
    };
  }
};

