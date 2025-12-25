import React, { useEffect, useState } from "react";
import feather from "feather-icons";
import FloatingElements from "../components/FloatingElements";

const treatmentDurations = {
  "Hot Stone Massage (60 min)": 60,
  "Reflexology (45 min)": 45,
  "Aromatherapy (90 min)": 90,
  "Body Scrub (30 min)": 30
};

function calculateFinishTime(startTime, duration) {
  if (!startTime || duration === 0) return "";
  const [h, m] = startTime.split(":").map(Number);
  const start = new Date();
  start.setHours(h, m);
  const finish = new Date(start.getTime() + duration * 60000);
  return `${String(finish.getHours()).padStart(2, "0")}:${String(finish.getMinutes()).padStart(2, "0")}`;
}

export default function Admin() {
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState([]);
  const [formData, setFormData] = useState({
    therapist: "", customer: "", treatment1: "", treatment2: "", treatment3: "",
    notes: "", date: "", timeStart: "", timeFinish: "", totalDuration: 0, status: "active"
  });

  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/schedules");
      const data = await res.json();
      setSchedules(data);
    } catch (err) { console.error("Gagal ambil data:", err); } 
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
    feather.replace();
  }, []);

  useEffect(() => {
    const d1 = treatmentDurations[formData.treatment1] || 0;
    const d2 = treatmentDurations[formData.treatment2] || 0;
    const d3 = treatmentDurations[formData.treatment3] || 0;
    const total = d1 + d2 + d3;

    setFormData(prev => ({
      ...prev,
      totalDuration: total,
      timeFinish: calculateFinishTime(formData.timeStart, total)
    }));
  }, [formData.treatment1, formData.treatment2, formData.treatment3, formData.timeStart]);

  useEffect(() => { feather.replace(); }, [schedules, loading]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.therapist || !formData.customer || !formData.treatment1 || !formData.timeStart || !formData.date) {
      return alert("Mohon lengkapi data utama.");
    }
    try {
      const res = await fetch("http://localhost:5000/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFormData({ therapist: "", customer: "", treatment1: "", treatment2: "", treatment3: "", notes: "", date: "", timeStart: "", timeFinish: "", totalDuration: 0, status: "active" });
        fetchData();
      }
    } catch (err) { alert("Simpan gagal"); }
  };

  // FUNGSI BARU: Update Status Order
  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "cancelled" : "active";
    try {
      const res = await fetch(`http://localhost:5000/api/schedules/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
    } catch (err) { alert("Gagal memperbarui status"); }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 relative pb-10 font-sans">
      <FloatingElements />

      <main className="flex-1 p-8 max-w-7xl mx-auto relative z-10">
        <div className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-emerald-900 tracking-tighter uppercase">
              Admin <span className="text-orange-500">Panel</span>
            </h1>
            <p className="text-emerald-600 font-bold text-xs tracking-widest uppercase mt-1">IKIGAI v1.0 Modern System</p>
          </div>
          <div className="bg-emerald-50 px-5 py-3 rounded-2xl border border-emerald-100 flex items-center gap-3">
             <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
             <span className="text-xs font-black text-emerald-700 tracking-widest uppercase">Live System</span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          
          {/* LEFT: FORM NEW APPOINTMENT */}
          <div className="xl:col-span-4">
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/60 sticky top-8">
              <h2 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                   <i data-feather="calendar" className="text-white w-4 h-4"></i>
                </div>
                Booking Form
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">Therapist</label>
                  <select name="therapist" onChange={handleChange} value={formData.therapist} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm font-bold">
                    <option value="">Select Therapist</option>
                    <option value="Vicky">Vicky</option>
                    <option value="Putri">Putri</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">Customer</label>
                  <input name="customer" onChange={handleChange} value={formData.customer} placeholder="Type name here..." className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm font-bold placeholder:text-slate-300"/>
                </div>

                <div className="space-y-3 pt-2">
                  {[1, 2, 3].map(num => (
                    <div key={num} className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Treatment {num}</label>
                      <select name={`treatment${num}`} onChange={handleChange} value={formData[`treatment${num}`]} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-orange-500 transition-all font-semibold">
                        <option value="">None / Optional</option>
                        {Object.keys(treatmentDurations).map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                   <div className="space-y-1">
                      <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">Date</label>
                      <input type="date" name="date" onChange={handleChange} value={formData.date} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold outline-none"/>
                   </div>
                   <div className="space-y-1">
                      <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">Start Time</label>
                      <input type="time" name="timeStart" onChange={handleChange} value={formData.timeStart} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold outline-none"/>
                   </div>
                </div>

                <div className="bg-slate-900 rounded-[1.5rem] p-6 flex justify-between items-center shadow-lg shadow-slate-900/20">
                   <div>
                      <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">Duration</p>
                      <p className="text-2xl font-black text-white">{formData.totalDuration}<span className="text-[10px] ml-1 font-bold text-slate-500 uppercase">min</span></p>
                   </div>
                   <div className="text-right">
                      <p className="text-[8px] font-black text-orange-400 uppercase tracking-widest">Est. Finish</p>
                      <p className="text-2xl font-black text-white leading-none">{formData.timeFinish || "--:--"}</p>
                   </div>
                </div>

                <button type="submit" className="w-full bg-emerald-600 hover:bg-orange-500 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-emerald-600/20 hover:shadow-orange-500/30 active:scale-95 uppercase tracking-[0.2em] text-xs">
                  Save Schedule
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT: ACTIVE SCHEDULES */}
          <div className="xl:col-span-8">
            <div className="mb-8 flex items-center justify-between">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em]">Active Queue</h3>
               <div className="flex gap-2 text-[10px] font-bold">
                  <span className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Active</span>
                  <span className="flex items-center gap-1 opacity-40"><div className="w-2 h-2 bg-slate-400 rounded-full"></div> Cancelled</span>
               </div>
            </div>

            <div className="space-y-5">
              {schedules.map((row) => (
                <div key={row.id} className={`group bg-white border rounded-[2rem] p-7 flex flex-wrap md:flex-nowrap items-center gap-8 transition-all relative overflow-hidden ${row.status === 'cancelled' ? 'bg-slate-50 border-slate-100 opacity-50 grayscale' : 'border-slate-100 shadow-sm hover:shadow-xl hover:border-emerald-200'}`}>
                  
                  {/* TIME SECTION */}
                  <div className="w-24 text-center border-r border-slate-100 pr-8">
                    <div className={`${row.status === 'cancelled' ? 'text-slate-400' : 'text-emerald-600'} font-black text-2xl leading-none mb-1 tracking-tighter`}>{row.time_start?.substring(0, 5)}</div>
                    <div className="text-[10px] text-orange-500 font-bold uppercase tracking-widest">TO {row.time_finish?.substring(0, 5)}</div>
                  </div>

                  {/* INFO SECTION */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-xl font-black text-slate-800 uppercase tracking-tight">{row.customer}</h4>
                      <span className={`text-[8px] px-2.5 py-1 rounded-full font-black uppercase tracking-widest ${row.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>
                        {row.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-xs font-black uppercase tracking-wider">
                       <div className="flex items-center gap-2 text-emerald-600">
                          <i data-feather="user" className="w-3.5 h-3.5"></i> {row.therapist}
                       </div>
                       <div className="flex items-center gap-2 text-slate-400">
                          <i data-feather="check-circle" className="w-3.5 h-3.5 text-orange-400"></i>
                          <span className="text-slate-600">{row.treatment1}</span>
                          {row.treatment2 && row.treatment2 !== "-" && <span className="text-slate-300 ml-1">• {row.treatment2}</span>}
                       </div>
                    </div>
                  </div>

                  {/* ACTION SECTION: TOGGLE STATUS */}
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => toggleStatus(row.id, row.status || 'active')}
                      title={row.status === 'active' ? "Cancel Order" : "Activate Order"}
                      className={`h-14 w-14 rounded-2xl flex items-center justify-center transition-all border-2 ${
                        row.status === 'active' 
                        ? 'bg-white border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white' 
                        : 'bg-emerald-500 border-emerald-500 text-white hover:bg-emerald-600'
                      }`}
                    >
                      <i data-feather={row.status === 'active' ? "x-circle" : "check-circle"} className="w-6 h-6"></i>
                    </button>
                  </div>
                </div>
              ))}
              
              {schedules.length === 0 && (
                <div className="py-32 text-center bg-slate-50 border-2 border-dashed border-slate-100 rounded-[3rem]">
                   <i data-feather="coffee" className="w-12 h-12 mx-auto text-slate-200 mb-4"></i>
                   <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No active bookings yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}