import React, { useState, useEffect } from "react";
import { 
  Mail, ShieldCheck, Calendar, Save, X, 
  User, Camera, Fingerprint, BadgeCheck, Clock, ArrowLeft 
} from "lucide-react";
import { getCurrentUser } from "../services/authService";

export default function Profile() {
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({
    id: null,
    name: "",
    role: "",
    email: "",
    employee_code: "",
    last_login: "",
  });

  const userSession = getCurrentUser();

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userSession?.id) return setLoading(false);
      try {
        const response = await fetch(`http://localhost:5000/api/profile/${userSession.id}`);
        if (!response.ok) throw new Error("Gagal memuat data");
        const data = await response.json();
        setProfile(data);
      } catch (error) {
        console.error("Gagal mengambil data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:5000/api/users/${profile.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
          status: profile.status || "Active"
        }),
      });

      if (response.ok) {
        setIsEdit(false);
        const updatedUser = { ...userSession, name: profile.name, email: profile.email };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        alert("Profil berhasil diperbarui!");
      }
    } catch (error) {
      alert("Gagal menyimpan data ke server");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      {/* HEADER DECORATION */}
      <div className="h-48 bg-gradient-to-r from-emerald-600 to-teal-700 relative">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
      </div>

      <main className="max-w-4xl mx-auto -mt-24 px-6 relative z-10">
        <header className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
            {/* AVATAR SECTION */}
            <div className="relative group">
              <div className="w-32 h-32 rounded-[2.5rem] bg-white p-2 shadow-2xl overflow-hidden group-hover:scale-105 transition-transform duration-300">
                <div className="w-full h-full rounded-[2rem] bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-4xl font-black text-white shadow-inner">
                  {profile.name ? profile.name.charAt(0).toUpperCase() : <User size={40}/>}
                </div>
              </div>
              <button className="absolute bottom-0 right-0 p-2.5 bg-slate-900 text-white rounded-2xl shadow-xl hover:bg-emerald-600 transition-colors border-4 border-slate-50">
                <Camera size={18} />
              </button>
            </div>

            <div className="text-center md:text-left pb-2">
              <h1 className="text-3xl font-black text-white tracking-tight drop-shadow-md">
                {profile.name || "User Name"}
              </h1>
              <div className="flex items-center gap-2 mt-1 justify-center md:justify-start">
                <span className="bg-emerald-500/20 backdrop-blur-md text-emerald-100 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20">
                  {profile.role}
                </span>
                <span className="flex items-center gap-1 text-emerald-200 text-[10px] font-bold uppercase tracking-wider">
                  <BadgeCheck size={14} className="text-emerald-300" /> Verified Account
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN FORM CARD */}
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 border border-slate-200/60 overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Informasi Personal</h2>
              <p className="text-xs text-slate-400 font-medium">Kelola data dasar identitas Anda dalam sistem</p>
            </div>
            {!isEdit && (
              <button 
                onClick={() => setIsEdit(true)}
                className="text-xs font-black text-emerald-600 uppercase tracking-widest hover:text-emerald-800 transition-colors"
              >
                Ubah Profil
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* EDITABLE FIELDS */}
              <div className="space-y-6">
                <ProfileField
                  icon={<User size={20} />}
                  label="Nama Lengkap"
                  name="name"
                  value={profile.name}
                  isEdit={isEdit}
                  onChange={handleChange}
                />
                <ProfileField
                  icon={<Mail size={20} />}
                  label="Alamat Email"
                  name="email"
                  value={profile.email}
                  isEdit={isEdit}
                  onChange={handleChange}
                />
              </div>

              {/* READ ONLY FIELDS */}
              <div className="space-y-6">
                <ProfileField
                  icon={<Fingerprint size={20} />}
                  label="Nomor Induk Karyawan (NIK)"
                  value={profile.employee_code || "EMP-XXXX"}
                  disabled
                />
                <ProfileField
                  icon={<Clock size={20} />}
                  label="Terakhir Login"
                  value={profile.last_login ? new Date(profile.last_login).toLocaleString("id-ID") : "Baru Saja"}
                  disabled
                />
              </div>
            </div>

            {/* ACTION FOOTER */}
            {isEdit && (
              <div className="mt-12 flex items-center justify-end gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <button
                  type="button"
                  onClick={() => setIsEdit(false)}
                  className="px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-all"
                >
                  Batalkan
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-10 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-emerald-600 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700 active:scale-95 transition-all"
                >
                  <Save size={16} /> Simpan Perubahan
                </button>
              </div>
            )}
          </form>
        </div>

        {/* SECURITY CARD */}
        <div className="mt-6 bg-slate-900 rounded-[2.5rem] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative shadow-2xl">
           <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[100px] rounded-full"></div>
           <div className="flex items-center gap-5 relative z-10">
              <div className="p-4 bg-white/10 rounded-3xl border border-white/10 backdrop-blur-md">
                <ShieldCheck size={32} className="text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-black uppercase tracking-tight">Keamanan Akun</h3>
                <p className="text-xs text-slate-400 font-medium max-w-xs">Pastikan password Anda diperbarui secara berkala untuk menjaga integritas data.</p>
              </div>
           </div>
           <button className="relative z-10 bg-white text-slate-900 px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-400 transition-colors shadow-xl">
             Ganti Password
           </button>
        </div>
      </main>
    </div>
  );
}

function ProfileField({ icon, label, name, value, isEdit, onChange, disabled }) {
  return (
    <div className={`group flex items-start gap-4 p-5 rounded-[1.5rem] transition-all duration-300 border ${
      isEdit && !disabled 
      ? "bg-white border-emerald-500 ring-4 ring-emerald-500/5" 
      : "bg-slate-50/50 border-slate-100 hover:border-slate-200"
    }`}>
      <div className={`mt-1 transition-colors duration-300 ${isEdit && !disabled ? "text-emerald-600" : "text-slate-400"}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
          {label}
        </label>
        {isEdit && !disabled ? (
          <input
            name={name}
            value={value}
            onChange={onChange}
            autoFocus
            className="w-full bg-transparent border-none p-0 text-sm font-bold text-slate-900 focus:ring-0 outline-none placeholder:text-slate-300"
          />
        ) : (
          <p className={`text-sm font-bold truncate ${disabled ? "text-slate-500" : "text-slate-900"}`}>
            {value || "-"}
          </p>
        )}
      </div>
    </div>
  );
}