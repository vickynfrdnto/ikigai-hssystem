import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, Activity, ShoppingCart, Box, 
  FileText, Database, User, LogOut, ChevronRight,
  ShieldCheck, Sparkles
} from "lucide-react";
import { getCurrentUser, logout } from "../services/authService";

function SideLink({ href, icon: Icon, label, active }) {
  return (
    <Link
      to={href}
      className={`group relative flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-500
        ${active
          ? "bg-gradient-to-r from-emerald-500/20 to-transparent text-white shadow-[0_8px_32px_rgba(0,0,0,0.1)]"
          : "text-white/50 hover:text-white hover:bg-white/5"}`}
    >
      {/* Active Indicator Bar */}
      <span className={`absolute left-0 w-1 h-6 rounded-full bg-yellow-500 transition-all duration-500 
        ${active ? "opacity-100 scale-y-100" : "opacity-0 scale-y-0"}`}
      ></span>

      {/* Icon with Glow on Active */}
      <div className={`transition-all duration-300 ${active ? "text-yellow-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "group-hover:text-white"}`}>
        <Icon size={18} strokeWidth={active ? 2.5 : 2} />
      </div>

      <span className={`text-sm tracking-wide transition-all duration-300 ${active ? "font-bold" : "font-medium"}`}>
        {label}
      </span>

      {active && (
        <ChevronRight size={14} className="ml-auto text-yellow-500/50 animate-pulse" />
      )}
    </Link>
  );
}

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const role = user?.role || "Guest";

  const handleLogout = () => {
    if (window.confirm("Keluar dari sistem IKIGAI?")) {
      logout();
      navigate("/login");
    }
  };

  return (
    <aside className="hidden md:flex flex-col w-72 h-screen sticky top-0 bg-[#003d33] overflow-hidden border-r border-white/5 shadow-2xl">
      {/* AMBIENT GLOWS */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-emerald-500/20 blur-[100px] rounded-full"></div>
      <div className="absolute top-1/2 -right-32 w-64 h-64 bg-yellow-500/10 blur-[100px] rounded-full"></div>

      <div className="relative flex flex-col h-full z-10">
        
    {/* LOGO SECTION */}
    <div className="p-6 lg:p-8 w-full">
      <div 
        className="flex items-center gap-4 group cursor-pointer" 
        onClick={() => navigate("/")}
      >
        {/* Avatar/Logo Container: Tetap ukurannya (Shrink-0) */}
        <div className="relative flex-shrink-0">
          <div className="absolute inset-0 bg-yellow-500 blur-md opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <img
            src="/assets/logo_ikigai.png"
            alt="Logo"
            className="relative w-11 h-11 lg:w-12 lg:h-12 rounded-[1.25rem] object-cover border border-white/10 shadow-2xl transition-all duration-500 group-hover:rotate-[10deg] group-hover:scale-110"
          />
        </div>

        {/* Text Container: Fleksibel mengikuti sisa ruang */}
        <div className="flex flex-col min-w-0 flex-1 justify-center">
          {/* Brand Name */}
          <h1 className="text-lg lg:text-xl font-black tracking-tighter text-yellow-500 flex items-center gap-1.5 leading-none">
            <span className="truncate">IKIGAI</span>
          </h1>

          {/* Tagline: Fleksibel Wrap atau Truncate */}
          <div className="mt-1 relative max-w-full">
            <p className="text-[8px] lg:text-[9px] text-emerald-400 font-black uppercase tracking-[0.12em] lg:tracking-[0.2em] leading-tight opacity-90 break-words">
              Hot Stone Massages 
              <span className="mx-0.5 inline-block">&</span> 
              Refloxology
              <span className="mx-0.5 inline-block"></span>
              System
            </p>
          </div>
        </div>
      </div>
    </div>

        {/* PROFILE CARD */}
        <div className="px-6 mb-10">
          <div className="bg-white/5 backdrop-blur-xl rounded-[2rem] p-4 border border-white/10 shadow-inner flex items-center gap-4 group transition-all duration-500 hover:bg-white/10">
            <div 
              className="relative cursor-pointer"
              onClick={() => navigate("/profile")}
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-[#003d33] font-black text-lg shadow-lg group-hover:scale-105 transition-transform">
                {user?.name?.charAt(0) || "U"}
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-[#003d33] rounded-full"></div>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">{user?.name || "User"}</p>
              <div className="flex items-center gap-1">
                <ShieldCheck size={10} className="text-yellow-500" />
                <p className="text-[9px] text-yellow-500/70 font-black uppercase tracking-widest">{role}</p>
              </div>
            </div>

            <button 
              onClick={handleLogout}
              className="p-2 text-white/30 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 px-4 space-y-8 overflow-y-auto no-scrollbar pb-10">
          
          {/* GROUP 1: MAIN OPS */}
          <section>
            <p className="px-4 mb-4 text-[10px] text-white/20 font-black uppercase tracking-[0.3em]">Operational</p>
            <div className="space-y-1">
              {(role === "Admin" || role === "Kasir") && (
                <SideLink href="/admin" icon={LayoutDashboard} label="Admin Dashboard" active={location.pathname === "/admin"} />
              )}
              {(role === "Admin" || role === "Therapist") && (
                <SideLink href="/therapist" icon={Activity} label="Therapy Work" active={location.pathname === "/therapist"} />
              )}
            </div>
          </section>

          {/* GROUP 2: LOGISTICS */}
          <section>
            <p className="px-4 mb-4 text-[10px] text-white/20 font-black uppercase tracking-[0.3em]">Inventory & Stock</p>
            <div className="space-y-1">
              <SideLink href="/order-items" icon={ShoppingCart} label="Daily Checklist" active={location.pathname === "/order-items"} />
              {role === "Admin" && (
                <>
                  <SideLink href="/inventory-master" icon={Box} label="Stock Control" active={location.pathname === "/inventory-master"} />
                  <SideLink href="/inventory-report" icon={FileText} label="Period Reports" active={location.pathname === "/inventory-report"} />
                </>
              )}
            </div>
          </section>

          {/* GROUP 3: SYSTEM */}
          {role === "Admin" && (
            <section>
              <p className="px-4 mb-4 text-[10px] text-white/20 font-black uppercase tracking-[0.3em]">Configuration</p>
              <div className="space-y-1">
                <SideLink href="/masters" icon={Database} label="Master Data" active={location.pathname === "/masters"} />
                <SideLink href="/profile" icon={User} label="My Profile" active={location.pathname === "/profile"} />
              </div>
            </section>
          )}
        </nav>

        {/* FOOTER */}
        <div className="p-8 mt-auto">
          <div className="p-4 rounded-3xl bg-gradient-to-b from-white/5 to-transparent border border-white/5">
            <p className="text-[10px] font-black text-yellow-500/50 tracking-[0.2em] text-center mb-1">IKIGAI SYSTEM</p>
            <p className="text-[9px] text-white/20 text-center font-medium">Build v1.0 Modern Website</p>
          </div>
        </div>

      </div>
    </aside>
  );
}