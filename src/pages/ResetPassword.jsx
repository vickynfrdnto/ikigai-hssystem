import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, 
  Loader2, ShieldCheck, Phone, ArrowLeft 
} from "lucide-react";
import { login } from "../services/authService";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true); // State untuk kontrol geser
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#002d25] relative overflow-hidden px-4 font-sans">
      {/* BACKGROUND DECORATIVE */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-yellow-500/10 blur-[120px] rounded-full animate-pulse"></div>

      <div className="relative w-full max-w-[420px] z-10">
        <AnimatePresence mode="wait" initial={false}>
          {isLogin ? (
            <motion.div
              key="login"
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <LoginCard onToggle={() => setIsLogin(false)} />
            </motion.div>
          ) : (
            <motion.div
              key="reset"
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <ResetCard onToggle={() => setIsLogin(true)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// --- SUB-COMPONENT: LOGIN CARD ---
function LoginCard({ onToggle }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-white/10 p-8 md:p-10">
      <div className="flex flex-col items-center mb-8 text-center">
        <img src="/assets/logo_ikigai.png" className="w-16 h-16 rounded-2xl mb-4" />
        <h1 className="text-xl font-black text-white tracking-tighter">IKIGAI SYSTEM</h1>
        <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-[0.3em] mt-1">Welcome Back</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-5">
        <AuthInput icon={<Mail size={18}/>} label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <AuthInput icon={<Lock size={18}/>} label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        
        <div className="flex justify-end px-1">
          <button type="button" onClick={onToggle} className="text-xs text-emerald-400 font-bold hover:text-emerald-300">
            Lupa Password?
          </button>
        </div>

        <button disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest py-4 rounded-2xl transition-all flex items-center justify-center gap-2">
          {loading ? <Loader2 className="animate-spin" size={18} /> : <>Masuk <ArrowRight size={18}/></>}
        </button>
      </form>
    </div>
  );
}

// --- SUB-COMPONENT: RESET PASSWORD CARD ---
function ResetCard({ onToggle }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", phone: "", newPassword: "" });

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Logic fetch Anda di sini...
    setTimeout(() => {
      alert("Simulasi: Password berhasil diubah!");
      setLoading(false);
      onToggle(); // Balik ke login
    }, 2000);
  };

  return (
    <div className="bg-white/5 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-white/10 p-8 md:p-10">
      <button onClick={onToggle} className="flex items-center gap-2 text-white/40 hover:text-emerald-400 transition-colors mb-6 text-[10px] font-black uppercase tracking-widest">
        <ArrowLeft size={16} /> Kembali
      </button>

      <div className="flex flex-col items-center mb-8 text-center">
        <div className="w-14 h-14 bg-yellow-500/20 text-yellow-500 rounded-2xl flex items-center justify-center mb-4 border border-yellow-500/20">
          <ShieldCheck size={28} />
        </div>
        <h1 className="text-xl font-black text-white tracking-tighter">RESET AKUN</h1>
        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-[0.2em] mt-1">Verifikasi Data Identitas</p>
      </div>

      <form onSubmit={handleReset} className="space-y-4">
        <AuthInput icon={<Mail size={18}/>} label="Email Terdaftar" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
        <AuthInput icon={<Phone size={18}/>} label="WhatsApp" type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
        <AuthInput icon={<Lock size={18}/>} label="Password Baru" type="password" value={formData.newPassword} onChange={(e) => setFormData({...formData, newPassword: e.target.value})} />

        <button disabled={loading} className="w-full bg-yellow-600 hover:bg-yellow-500 text-white font-black text-xs uppercase tracking-widest py-4 rounded-2xl transition-all shadow-lg shadow-yellow-900/20 flex items-center justify-center gap-2 mt-4">
          {loading ? <Loader2 className="animate-spin" size={18} /> : "Update Password"}
        </button>
      </form>
    </div>
  );
}

// --- REUSABLE INPUT COMPONENT ---
function AuthInput({ icon, label, type, value, onChange }) {
  const [show, setShow] = useState(false);
  const isPass = type === "password";

  return (
    <div className="space-y-1.5 text-left">
      <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">{label}</label>
      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center text-white/20 group-focus-within:text-emerald-400 transition-colors">
          {icon}
        </div>
        <input
          type={isPass ? (show ? "text" : "password") : type}
          value={value}
          onChange={onChange}
          className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-12 text-white text-sm outline-none focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 transition-all"
          required
        />
        {isPass && (
          <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-4 flex items-center text-white/20 hover:text-white">
            {show ? <EyeOff size={18}/> : <Eye size={18}/>}
          </button>
        )}
      </div>
    </div>
  );
}