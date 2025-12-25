import React, { useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";

// Auth & Layout
import LoginPage from "./pages/Login";
import ResetPasswordPage from "./pages/ResetPassword";
import RequireAuth from "./components/RequireAuth";
import RequireRole from "./components/RequireRole";
import Sidebar from "./components/Sidebar";
import UnauthorizedPage from "./pages/Unauthorized";

// Core Pages
import AdminPage from "./pages/Admin";
import TherapistPage from "./pages/Therapist";
import MastersPage from "./pages/Masters";
import ProfilePage from "./pages/Profile";

// Inventory Pages
import OrderItemsPage from "./pages/OrderItems";
import InventoryMasterPage from "./pages/InventoryMaster";
import InventoryReportPage from "./pages/InventoryReport"; // Tambahan baru

import { getCurrentUser, isAuthenticated } from "./services/authService";

// Komponen Pengarah (Redirector) otomatis berdasarkan Role
const RoleBasedRedirect = () => {
  const user = getCurrentUser();
  if (!user) return <Navigate to="/login" replace />;

  if (user.role === "Admin" || user.role === "Kasir") return <Navigate to="/admin" replace />;
  if (user.role === "Therapist") return <Navigate to="/therapist" replace />;
  
  return <Navigate to="/login" replace />;
};

export default function App() {
  const location = useLocation();
  const loggedIn = isAuthenticated();

  // Scroll ke atas setiap kali pindah halaman
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen bg-[var(--deep)] text-white">
      {/* Sidebar hanya muncul jika sudah login & bukan di halaman auth/error */}
      {loggedIn && !["/login", "/reset-password", "/unauthorized"].includes(location.pathname) && (
        <Sidebar />
      )}

      <main className="flex-1 overflow-x-hidden relative">
        <Routes>
          {/* ROOT & REDIRECTS */}
          <Route path="/" element={<RequireAuth><RoleBasedRedirect /></RequireAuth>} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* TREATMENT DASHBOARDS */}
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <RequireRole allowedRoles={["Admin", "Kasir"]}>
                  <AdminPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/therapist"
            element={
              <RequireAuth>
                <RequireRole allowedRoles={["Admin", "Therapist"]}>
                  <TherapistPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          {/* INVENTORY SYSTEM */}
          <Route
            path="/order-items"
            element={
              <RequireAuth>
                {/* Semua role bisa melakukan checklist barang keluar/masuk */}
                <RequireRole allowedRoles={["Admin", "Kasir", "Therapist"]}>
                  <OrderItemsPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/inventory-master"
            element={
              <RequireAuth>
                {/* Hanya Admin yang bisa mengelola stok gudang */}
                <RequireRole allowedRoles={["Admin"]}>
                  <InventoryMasterPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/inventory-report"
            element={
              <RequireAuth>
                {/* Hanya Admin yang bisa melihat/export laporan bulanan */}
                <RequireRole allowedRoles={["Admin"]}>
                  <InventoryReportPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          {/* MASTER DATA & PROFILE */}
          <Route
            path="/masters"
            element={
              <RequireAuth>
                <RequireRole allowedRoles={["Admin"]}>
                  <MastersPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/profile"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />

          {/* AUTH ROUTES */}
          <Route path="/login" element={!loggedIn ? <LoginPage /> : <Navigate to="/" replace />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* 404 PAGE */}
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center text-center p-10 bg-[var(--deep)]">
              <div className="relative">
                <h1 className="text-[15rem] font-black text-white/5 absolute inset-0 flex items-center justify-center -z-10 select-none">404</h1>
                <h2 className="text-3xl font-bold text-yellow-500 mb-2">Halaman Tidak Ditemukan</h2>
                <p className="text-gray-400 mb-8 max-w-md mx-auto">Link yang Anda tuju mungkin rusak atau role Anda tidak memiliki izin untuk mengaksesnya.</p>
                <button 
                  onClick={() => window.location.href = "/"} 
                  className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black transition-all shadow-xl uppercase tracking-widest text-sm"
                >
                  Kembali ke Dashboard
                </button>
              </div>
            </div>
          } />
        </Routes>
      </main>
    </div>
  );
}