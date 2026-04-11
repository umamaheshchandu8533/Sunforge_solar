import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  console.log("[PROTECTED ROUTE] Token check:", token ? "✅ Found" : "❌ Not found — redirecting to login");
  return token ? children : <Navigate to="/login" replace />;
}