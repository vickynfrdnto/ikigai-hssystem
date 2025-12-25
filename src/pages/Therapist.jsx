import React, { useEffect, useState } from "react";
import FloatingElements from "../components/FloatingElements";
import Timer from "../components/Timer";
import feather from "feather-icons";
import { getCurrentUser } from "../services/authService";

export default function Therapist() {
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customAmbience, setCustomAmbience] = useState(null);
  
  const user = getCurrentUser(); 
  const ADMIN_WA = "62895320657905";

  // 1. POIN 1: Sinkronisasi Otomatis & Filter (Data menghilang jika di-cancel admin)
  const fetchTherapistSchedules = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/therapist-schedules/${user?.name}/${user?.role}`);
      const data = await res.json();
      
      // Filter hanya status 'active' atau 'pending'. Jika Admin cancel, data otomatis tidak tampil.
      const activeData = data.filter(s => s.status !== "Cancelled" && s.status !== "Completed");
      setSessions(activeData);
    } catch (err) {
      console.error("Gagal memuat jadwal:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTherapistSchedules();
    const interval = setInterval(fetchTherapistSchedules, 10000); // Sinkronisasi tiap 10 detik
    return () => clearInterval(interval);
  }, []);

  useEffect(() => { feather.replace(); }, [sessions, showSessionModal]);

  // 2. POIN 2: Integrasi WhatsApp Otomatis (Start & Finish)
  const sendWANotification = (type, session) => {
    const treatments = [session.treatment1, session.treatment2, session.treatment3]
      .filter(t => t && t !== "-").join(", ");
    
    const timeNow = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const message = type === "START" 
      ? `🟢 *MULAI SESI*\n\n*Therapist:* ${user?.name}\n*Customer:* ${session.customer}\n*Waktu Mulai:* ${session.time_start}\n*Treatments:* ${treatments}\n*Notes:* ${session.notes || "-"}`
      : `🏁 *SESI SELESAI*\n\n*Therapist:* ${user?.name}\n*Customer:* ${session.customer}\n*Waktu Selesai:* ${timeNow}\n*Treatments:* ${treatments}\n*Notes:* Sesi Selesai dengan Baik.`;

    window.open(`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`, "_blank");
  };

  const openModal = (session) => {
    setSelectedSession(session);
    setShowSessionModal(true);
    sendWANotification("START", session); // Otomatis saat klik Start
  };

  // 4. POIN 4: Finish & Data Menghilang
  const handleComplete = async () => {
    if (!selectedSession) return;
    try {
      const res = await fetch(`http://localhost:5000/api/schedules/complete/${selectedSession.id}`, {
        method: "PATCH",
      });

      if (res.ok) {
        sendWANotification("FINISH", selectedSession); // Otomatis saat klik Complete
        setShowSessionModal(false);
        fetchTherapistSchedules(); // Data otomatis menghilang karena status sudah 'Completed'
      }
    } catch (err) {
      alert("Gagal memperbarui status sesi.");
    }
  };

  // 3. POIN 3: IKIGAI Ambience Player (Upload & Play per Therapist)
  const handleMusicUpload = (e) => {
    const file = e.target.files[0];
    if (file) setCustomAmbience(URL.createObjectURL(file));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 relative pb-10 font-sans">
      <FloatingElements />

      <main className="flex-1 p-8 max-w-7xl mx-auto relative z-10">
        <div className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-emerald-900 tracking-tighter uppercase">
              Therapist <span className="text-orange-500">Work</span>
            </h1>
            <p className="text-emerald-600 font-bold text-xs tracking-widest uppercase mt-1">
              Duty Officer: {user?.name}
            </p>
          </div>
          <div className="bg-emerald-50 px-5 py-3 rounded-2xl border border-emerald-100 flex items-center gap-3">
             <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
             <span className="text-xs font-black text-emerald-700 tracking-widest uppercase">Live System</span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 font-black text-slate-300 animate-pulse uppercase tracking-widest">Updating Schedules...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sessions.length === 0 ? (
              <div className="col-span-full bg-white border-2 border-dashed border-slate-200 rounded-[3rem] p-20 text-center shadow-inner">
                <i data-feather="sun" className="w-12 h-12 mx-auto mb-4 text-orange-300"></i>
                <p className="text-slate-400 font-bold uppercase tracking-widest">No active sessions for now.</p>
              </div>
            ) : (
              sessions.map((s, idx) => (
                <div key={idx} className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 p-8 flex flex-col justify-between border border-slate-100 hover:border-emerald-400 transition-all duration-500 transform hover:-translate-y-2 group">
                  <div>
                    <div className="flex justify-between items-start mb-6">
                      <span className="px-4 py-1.5 text-[10px] font-black rounded-full uppercase tracking-widest bg-orange-100 text-orange-600 border border-orange-200">
                        {s.status}
                      </span>
                      <p className="text-[10px] font-black text-slate-300 uppercase">Queue #{idx + 1}</p>
                    </div>
                    
                    <h2 className="text-3xl font-black text-slate-800 mb-1 tracking-tighter uppercase leading-none">
                      {s.time_start.substring(0,5)}
                    </h2>
                    <p className="text-lg font-bold text-emerald-600 mb-6">{s.customer}</p>
                    
                    <div className="space-y-3 pt-6 border-t border-slate-50">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">Selected Treatment:</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs font-bold bg-slate-50 text-slate-600 px-3 py-1 rounded-lg border border-slate-100">{s.treatment1}</span>
                        {s.treatment2 !== "-" && <span className="text-xs font-bold bg-slate-50 text-slate-400 px-3 py-1 rounded-lg border border-slate-100">+{s.treatment2}</span>}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => openModal(s)}
                    className="mt-10 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-5 rounded-[1.5rem] flex items-center justify-center transition-all shadow-lg shadow-emerald-100 uppercase text-xs tracking-[0.2em]"
                  >
                    <i data-feather="play-circle" className="mr-3 w-5 h-5"></i>
                    Start Session
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* SESSION MODAL - STRUCTURE LENGKAP TANPA ADA YANG HILANG */}
      {showSessionModal && selectedSession && (
        <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xl flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white text-gray-900 rounded-[3rem] shadow-2xl w-full max-w-5xl p-10 relative max-h-[90vh] overflow-y-auto border border-white/20">
            
            {/* Header Modal */}
            <div className="flex justify-between items-center mb-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                  <i data-feather="user"></i>
                </div>
                <div>
                  <h3 className="text-3xl font-black text-emerald-900 uppercase tracking-tighter">{selectedSession.customer}</h3>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Live Therapy Session</p>
                </div>
              </div>
              <button onClick={() => setShowSessionModal(false)} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all">
                <i data-feather="x" className="w-6 h-6"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* LEFT COLUMN: INFO LENGKAP */}
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Waktu Mulai</p>
                    <p className="font-black text-2xl text-slate-800">{selectedSession.time_start}</p>
                  </div>
                  <div className="p-6 rounded-[2rem] bg-orange-50 border border-orange-100">
                    <p className="text-[10px] text-orange-400 uppercase font-black tracking-widest mb-1">Estimasi Selesai</p>
                    <p className="font-black text-2xl text-orange-600">{selectedSession.time_finish}</p>
                  </div>
                </div>

                <div className="p-8 rounded-[2rem] bg-emerald-50 border border-emerald-100 relative overflow-hidden">
                  <i data-feather="activity" className="absolute -right-4 -bottom-4 w-32 h-32 text-emerald-100/50"></i>
                  <p className="text-[10px] text-emerald-600 uppercase font-black tracking-widest mb-4">Treatments Plan</p>
                  <ul className="text-lg font-bold space-y-2 text-emerald-900 relative z-10">
                    <li className="flex items-center gap-3"><span className="w-2 h-2 bg-emerald-400 rounded-full"></span> {selectedSession.treatment1}</li>
                    {selectedSession.treatment2 !== "-" && <li className="flex items-center gap-3 opacity-60 font-medium"><span className="w-2 h-2 bg-emerald-200 rounded-full"></span> {selectedSession.treatment2}</li>}
                    {selectedSession.treatment3 !== "-" && <li className="flex items-center gap-3 opacity-60 font-medium"><span className="w-2 h-2 bg-emerald-200 rounded-full"></span> {selectedSession.treatment3}</li>}
                  </ul>
                </div>

                <div className="p-8 rounded-[2rem] bg-amber-50 border border-amber-100">
                  <p className="text-[10px] text-amber-600 uppercase font-black tracking-widest mb-3">Notes from Admin</p>
                  <p className="text-sm italic font-bold text-amber-900 leading-relaxed uppercase">
                    "{selectedSession.notes || "No specific notes for this session."}"
                  </p>
                </div>
              </div>

              {/* RIGHT COLUMN: TOOLS & PLAYER */}
              <div className="space-y-8 flex flex-col justify-center">
                <div className="p-10 bg-slate-900 rounded-[3rem] shadow-2xl shadow-emerald-900/20 text-white text-center">
                  <Timer
                    minutes={selectedSession.total_duration} 
                    sessionId={selectedSession.id} 
                  />
                </div>

                {/* POIN 3: Ambience Player dari Master Data & Upload */}
                <div className="p-8 bg-white border-2 border-slate-100 rounded-[2.5rem] shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <p className="text-[10px] font-black text-emerald-700 flex items-center gap-2 tracking-widest uppercase">
                      <i data-feather="music" className="w-4 h-4"></i> IKIGAI AMBIENCE
                    </p>
                    <label className="cursor-pointer bg-emerald-50 text-emerald-600 p-2 rounded-xl hover:bg-emerald-600 hover:text-white transition-all">
                      <i data-feather="upload-cloud" className="w-4 h-4"></i>
                      <input type="file" className="hidden" accept="audio/*" onChange={handleMusicUpload} />
                    </label>
                  </div>
                  <div className="flex flex-col gap-3">
                    <p className="text-[10px] text-slate-400 font-bold truncate tracking-tighter">
                      {customAmbience ? "Custom Ambience Loaded" : "Playing: Marcell - Semusim.mp3"}
                    </p>
                    <audio 
                      controls 
                      key={customAmbience} // Force re-render when file changes
                      className="w-full h-10 accent-emerald-600"
                      src={customAmbience || "/assets/Marcell - Semusim.mp3"}
                    >
                      Your browser does not support audio.
                    </audio>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <button
                    onClick={handleComplete}
                    className="w-full py-6 bg-emerald-600 text-white rounded-[1.5rem] font-black hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-xs"
                  >
                    <i data-feather="check-circle" className="w-5 h-5"></i> Complete Session
                  </button>
                  
                  <p className="text-center text-[9px] font-black text-slate-300 uppercase tracking-widest">
                    Completing session will automatically notify admin & archive data
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}