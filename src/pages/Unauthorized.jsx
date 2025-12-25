import React from "react";
import { useNavigate } from "react-router-dom";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[var(--deep)] flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        {/* Icon Warning */}
        <div className="relative mb-8 flex justify-center">
          <div className="absolute inset-0 bg-red-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="relative w-24 h-24 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center">
            <ShieldAlert size={48} className="text-red-500" />
          </div>
        </div>

        {/* Text Content */}
        <h1 className="text-4xl font-black text-white mb-4 tracking-tight">
          AKSES DITOLAK
        </h1>
        <p className="text-gray-400 mb-10 leading-relaxed">
          Maaf, akun Anda tidak memiliki izin untuk mengakses halaman ini. 
          Silakan hubungi administrator jika Anda merasa ini adalah kesalahan.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg active:scale-95"
          >
            <Home size={18} /> Kembali ke Dashboard
          </button>
          
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 w-full py-3 bg-white/5 hover:bg-white/10 text-gray-300 font-medium rounded-xl transition-all border border-white/10"
          >
            <ArrowLeft size={18} /> Kembali ke Halaman Sebelumnya
          </button>
        </div>
        
        <p className="mt-12 text-[10px] text-white/20 uppercase tracking-widest font-bold">
          IKIGAI Security System Control
        </p>
      </div>
    </div>
  );
}