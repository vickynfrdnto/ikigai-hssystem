import React, { useEffect, useState } from "react";
import { login } from "../services/authService";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, Loader2 } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const remembered = localStorage.getItem("rememberEmail");
    if (remembered) {
      setEmail(remembered);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    try {
      setLoading(true);
      await login(email, password);
      if (rememberMe) localStorage.setItem("rememberEmail", email);
      else localStorage.removeItem("rememberEmail");
      
      navigate("/", { replace: true });
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#002d25] relative overflow-hidden px-4 font-sans">
      {/* BACKGROUND ELEMENTS */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-yellow-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>

      {/* LOGIN CARD */}
      <div className="relative w-full max-w-[420px] z-10 group">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-yellow-500/20 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
        
        <div className="relative bg-white/5 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-white/10 p-8 md:p-10">
          
          {/* LOGO & HEADER */}
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-yellow-500/20 blur-xl rounded-full"></div>
              <img 
                src="/assets/logo_ikigai.png" 
                alt="Logo" 
                className="relative w-20 h-20 rounded-2xl shadow-2xl border border-white/10 object-cover" 
              />
            </div>
            <h1 className="text-2xl font-black text-yellow-500 tracking-tighter flex items-center gap-2">
              IKIGAI <p className="text-yellow-500" />
            </h1>
            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-[0.3em] mt-1">
              Hot Stone Massages & Reflexology System
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {/* EMAIL FIELD */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group/input">
                <div className="absolute inset-y-0 left-4 flex items-center text-white/30 group-focus-within/input:text-emerald-400 transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-white text-sm outline-none focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-white/10"
                  placeholder="name@ikigai.com"
                  required
                />
              </div>
            </div>

            {/* PASSWORD FIELD */}
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Security Password</label>
              </div>
              <div className="relative group/input">
                <div className="absolute inset-y-0 left-4 flex items-center text-white/30 group-focus-within/input:text-emerald-400 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-12 text-white text-sm outline-none focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-white/10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-4 flex items-center text-white/30 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* REMEMBER & FORGOT */}
            <div className="flex items-center justify-between px-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={() => setRememberMe(!rememberMe)}
                    className="peer appearance-none w-4 h-4 rounded border border-white/20 checked:bg-emerald-500 checked:border-emerald-500 transition-all cursor-pointer"
                  />
                  <div className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity">
                    <svg className="w-3 h-3 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4"><path d="M5 13l4 4L19 7" /></svg>
                  </div>
                </div>
                <span className="text-xs text-white/50 group-hover:text-white/80 transition-colors">Ingat Saya</span>
              </label>
              <button 
                type="button"
                onClick={() => navigate("/reset-password")}
                className="text-xs text-emerald-400 font-bold hover:text-emerald-300 transition-colors"
              >
                Lupa Password?
              </button>
            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-white/10 text-white font-black text-xs uppercase tracking-[0.2em] py-4 rounded-2xl shadow-xl shadow-emerald-900/20 transition-all duration-300 active:scale-95 flex items-center justify-center gap-3 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
              
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Autentikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk ke Sistem</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* FOOTER */}
          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <p className="text-[9px] text-white/20 font-medium tracking-widest uppercase">
              IKIGAI Management Software v1.0.4
            </p>
          </div>
        </div>
      </div>

      {/* CSS For Shimmer Effect */}
      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}