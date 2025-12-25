// src/components/RequireRole.jsx
import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../services/authService";

export default function RequireRole({ children, allowedRoles }) {
  const user = getCurrentUser();

  // 1. Cek jika user tidak ada, arahkan ke login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Cek jika role user tidak ada dalam daftar yang diizinkan
  // Gunakan optional chaining (user?.role) untuk keamanan tambahan
  if (!allowedRoles || !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}