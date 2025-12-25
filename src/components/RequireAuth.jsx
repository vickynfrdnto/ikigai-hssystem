// src/components/RequireAuth.jsx (atau lokasi file Anda)
import { Navigate } from "react-router-dom";
import { isAuthenticated } from "../services/authService"; // Pastikan path-nya benar

export default function RequireAuth({ children }) {
  if (!isAuthenticated()) {
    // Jika tidak terautentikasi, tendang ke halaman login
    return <Navigate to="/login" replace />;
  }

  return children;
}