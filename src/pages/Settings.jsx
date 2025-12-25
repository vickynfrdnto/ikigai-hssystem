import React, { useState } from "react";
import { Lock, Mail, Bell, Save } from "lucide-react";

export default function Settings() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // simulasi request ke backend
      // backend:
      // 1. update password
      // 2. kirim email notifikasi
      await new Promise((resolve) => setTimeout(resolve, 1000));

      alert("Password berhasil diubah. Notifikasi email telah dikirim.");
    } catch (error) {
      alert("Gagal mengubah password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--deep)] px-10 py-8">
      {/* PAGE HEADER */}
      <div className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--bright-green)]">
          Settings
        </h1>
        <p className="text-sm text-emerald-600/70 mt-1">
          Kelola pengaturan akun dan notifikasi
        </p>
      </div>

      {/* MAIN CARD */}
      <div className="max-w-3xl bg-emerald-50 rounded-2xl shadow-xl overflow-hidden">
        {/* SECTION HEADER */}
        <div className="px-8 py-6 border-b border-emerald-100">
          <h2 className="text-lg font-semibold text-emerald-700">
            Account Settings
          </h2>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="px-8 py-8 space-y-6">
          {/* PASSWORD */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-emerald-600">
              Change Password
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400" />
              <input
                type="password"
                required
                placeholder="New password"
                className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-emerald-200 bg-white text-emerald-700 placeholder-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          {/* EMAIL */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-emerald-600">
              Notification Email
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400" />
              <input
                type="email"
                required
                placeholder="example@email.com"
                className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-emerald-200 bg-white text-emerald-700 placeholder-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          {/* NOTIFICATION */}
          <div className="flex items-center justify-between rounded-xl bg-emerald-100/60 px-4 py-4">
            <div className="flex items-center gap-3">
              <Bell className="text-emerald-500" size={18} />
              <div>
                <p className="text-sm font-medium text-emerald-700">
                  Email Notifications
                </p>
                <p className="text-xs text-emerald-600">
                  Kirim email saat password diubah
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              className="accent-emerald-500 w-5 h-5"
              defaultChecked
            />
          </div>

          {/* ACTION */}
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition disabled:opacity-60"
            >
              <Save size={16} /> {loading ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
