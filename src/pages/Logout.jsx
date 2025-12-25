import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../services/authService";

export default function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    logout();

    const timer = setTimeout(() => {
      navigate("/login", { replace: true });
    }, 1000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--deep)] text-[var(--offwhite)]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-[var(--bright-green)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xl font-medium text-[var(--bright-green)]">
          Logging out of IKIGAI System...
        </p>
      </div>
    </div>
  );
}