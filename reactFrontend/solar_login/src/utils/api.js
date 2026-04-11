import axios from "axios";

// ── Base instance ────────────────────────────────────────
const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true, // sends HttpOnly cookie (refresh token) automatically
});

// ── Request interceptor: attach Bearer token ─────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(`[AXIOS] Request: ${config.method?.toUpperCase()} ${config.url}`);
    } else {
      console.log(`[AXIOS] Request (no token): ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => {
    console.error("[AXIOS] Request error:", error.message);
    return Promise.reject(error);
  }
);

// ── Response interceptor: handle 401 token expiry ────────
api.interceptors.response.use(
  (response) => {
    console.log(`[AXIOS] Response ${response.status}: ${response.config.url}`);
    return response;
  },
  async (error) => {
    const original = error.config;

    // If 401 and not already retried and not a refresh/login/signup call
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url.includes("/auth/refresh") &&
      !original.url.includes("/auth/login") &&
      !original.url.includes("/auth/signup")
    ) {
      original._retry = true;
      console.log("[AXIOS] 401 received — attempting token refresh...");

      try {
        const res = await api.post("/auth/refresh");
        const newToken = res.data.token;
        localStorage.setItem("token", newToken);
        console.log("[AXIOS] ✅ Token refreshed successfully");

        // Retry original request with new token
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshError) {
        console.log("[AXIOS] ❌ Refresh failed — clearing session and redirecting to login");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    console.error(`[AXIOS] Error ${error.response?.status}: ${error.config?.url} — ${error.response?.data?.message}`);
    return Promise.reject(error);
  }
);

export default api;