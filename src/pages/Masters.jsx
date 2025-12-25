import React, { useEffect, useState, useMemo } from "react";
import FloatingElements from "../components/FloatingElements";
import { 
  Users, Activity, Music, Plus, Search, 
  Edit3, Trash2, X, Save, Upload, Play, Music2 
} from "lucide-react";

export default function Masters() {
  const [activeTab, setActiveTab] = useState("karyawan");
  const [loading, setLoading] = useState(true);

  // Data States
  const [employees, setEmployees] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [songs, setSongs] = useState([]);

  // UI States
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [formData, setFormData] = useState({});
  const [searchQuery, setSearchQuery] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [empRes, treatRes, songRes] = await Promise.all([
        fetch("http://localhost:5000/api/users"),
        fetch("http://localhost:5000/api/treatments"),
        fetch("http://localhost:5000/api/songs").catch(() => ({ json: () => [] }))
      ]);
      setEmployees(await empRes.json());
      setTreatments(await treatRes.json());
      const sData = await songRes.json();
      setSongs(Array.isArray(sData) ? sData : []);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const currentList = useMemo(() => {
    if (activeTab === "karyawan") return employees;
    if (activeTab === "treatment") return treatments;
    return songs;
  }, [activeTab, employees, treatments, songs]);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return currentList.filter(it => JSON.stringify(it).toLowerCase().includes(q));
  }, [currentList, searchQuery]);

  // Handlers
  const openAddModal = () => {
    setModalMode("add");
    if (activeTab === "karyawan") {
      setFormData({ employee_code: `EMP${Date.now().toString().slice(-4)}`, name: "", role: "Therapist", email: "", password: "", status: "Active" });
    } else if (activeTab === "treatment") {
      setFormData({ menu: "", duration: "" });
    } else {
      setFormData({ title: "", file: null });
    }
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setModalMode("edit");
    // Preserve data, clear password for security if employee
    setFormData(activeTab === "karyawan" ? { ...item, password: "" } : { ...item });
    setShowModal(true);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) setFormData({ ...formData, title: file.name.replace(/\.[^/.]+$/, ""), file });
  };

  const handleSave = async () => {
    const endpoint = activeTab === "karyawan" ? "users" : activeTab === "treatment" ? "treatments" : "songs";
    const url = modalMode === "add" 
      ? `http://localhost:5000/api/${endpoint}` 
      : `http://localhost:5000/api/${endpoint}/${formData.id}`;
    
    try {
      // Note: Untuk upload lagu (file), gunakan FormData di produksi
      const res = await fetch(url, {
        method: modalMode === "add" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowModal(false);
        fetchData();
        alert("Data Berhasil Disimpan");
      }
    } catch (err) { alert("Simpan Gagal"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus data ini?")) return;
    const endpoint = activeTab === "karyawan" ? "users" : activeTab === "treatment" ? "treatments" : "songs";
    await fetch(`http://localhost:5000/api/${endpoint}/${id}`, { method: "DELETE" });
    fetchData();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 relative pb-10 font-sans">
      <FloatingElements />

      <main className="flex-1 p-8 max-w-7xl mx-auto relative z-10">
        <div className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-emerald-900 tracking-tighter uppercase">
              Master <span className="text-orange-500">Hub</span>
            </h1>
            <p className="text-emerald-600 font-bold text-xs tracking-widest uppercase mt-1">Management Data & Playlist</p>
          </div>
          <div className="bg-emerald-50 px-5 py-3 rounded-2xl border border-emerald-100 flex items-center gap-3">
             <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
             <span className="text-xs font-black text-emerald-700 tracking-widest uppercase">Live System</span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10"></div>

        {/* TABS NAVIGATION */}
        <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 w-fit mb-8">
          {[
            { id: "karyawan", label: "Staff", icon: <Users size={16}/> },
            { id: "treatment", label: "Menu", icon: <Activity size={16}/> },
            { id: "music", label: "Music", icon: <Music size={16}/> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSearchQuery(""); }}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* TOP BAR */}
        <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              placeholder={`Cari ${activeTab}...`} 
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 py-3.5 pl-12 pr-4 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
            />
          </div>
          <button onClick={openAddModal} className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg active:scale-95">
            <Plus size={20} /> Tambah {activeTab}
          </button>
        </div>

        {/* MAIN TABLE */}
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/80 text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] border-b border-slate-100">
                {activeTab === "karyawan" ? (
                  <>
                    <th className="px-8 py-5">Identitas Staff</th>
                    <th className="px-8 py-5">Role & Akun</th>
                    <th className="px-8 py-5 text-center">Status</th>
                  </>
                ) : activeTab === "treatment" ? (
                  <>
                    <th className="px-8 py-5">Nama Treatment</th>
                    <th className="px-8 py-5">Durasi</th>
                  </>
                ) : (
                  <>
                    <th className="px-8 py-5">Informasi Lagu</th>
                    <th className="px-8 py-5">Preview</th>
                  </>
                )}
                <th className="px-8 py-5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  {activeTab === "karyawan" ? (
                    <>
                      <td className="px-8 py-5">
                        <div className="font-bold text-slate-800 uppercase tracking-tight">{item.name}</div>
                        <div className="text-[10px] font-mono text-emerald-600 font-bold">{item.employee_code}</div>
                      </td>
                      <td className="px-8 py-5 text-slate-500">
                        <div className="font-bold text-slate-700">{item.role}</div>
                        <div className="text-xs opacity-75">{item.email}</div>
                      </td>
                      <td className="px-8 py-5 text-center">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${item.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                          {item.status}
                        </span>
                      </td>
                    </>
                  ) : activeTab === "treatment" ? (
                    <>
                      <td className="px-8 py-5 font-bold text-slate-800 uppercase">{item.menu}</td>
                      <td className="px-8 py-5 text-slate-500 font-bold">{item.duration} Menit</td>
                    </>
                  ) : (
                    <>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <Music2 className="text-emerald-500" size={18}/>
                          <span className="font-bold text-slate-800 uppercase">{item.title}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <button className="flex items-center gap-2 text-[10px] font-black uppercase text-emerald-600 hover:text-emerald-800">
                          <Play size={14} fill="currentColor"/> Play Sample
                        </button>
                      </td>
                    </>
                  )}
                  <td className="px-8 py-5 text-center">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => openEditModal(item)} className="p-2.5 text-slate-400 hover:text-blue-600 transition hover:bg-white rounded-lg border border-transparent hover:border-slate-100 shadow-sm"><Edit3 size={16} /></button>
                      <button onClick={() => handleDelete(item.id)} className="p-2.5 text-slate-400 hover:text-red-600 transition hover:bg-white rounded-lg border border-transparent hover:border-slate-100 shadow-sm"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* MODAL SYSTEM */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-white animate-in zoom-in-95 duration-200">
            <div className="p-8 bg-slate-50/80 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">{modalMode === "add" ? "Tambah" : "Edit"} {activeTab}</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400"><X size={20} /></button>
            </div>

            <div className="p-8 space-y-5">
              {activeTab === "karyawan" ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ID Karyawan</label>
                      <input className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 font-bold mt-1" value={formData.employee_code} onChange={e => setFormData({...formData, employee_code: e.target.value})} />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status</label>
                      <select className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-2xl outline-none font-bold mt-1" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Role Jabatan</label>
                    <select className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-2xl outline-none font-bold mt-1" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                      <option value="Therapist">Therapist</option>
                      <option value="Kasir">Kasir</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                    <input className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 font-bold mt-1" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Username / Email Login</label>
                    <input className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 font-bold mt-1" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password {modalMode === "edit" && "(Biarkan kosong jika tidak ganti)"}</label>
                    <input type="password" placeholder="••••••••" className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 font-bold mt-1" onChange={e => setFormData({...formData, password: e.target.value})} />
                  </div>
                </>
              ) : activeTab === "treatment" ? (
                <>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Treatment</label>
                    <input className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 font-bold mt-1 uppercase" value={formData.menu} onChange={e => setFormData({...formData, menu: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Durasi (Menit)</label>
                    <input type="number" className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 font-bold mt-1" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} />
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="relative border-2 border-dashed border-slate-200 rounded-[2rem] p-10 flex flex-col items-center justify-center group hover:border-emerald-500 transition-all cursor-pointer bg-slate-50/50">
                    <input type="file" accept="audio/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                    <Upload className="text-slate-300 group-hover:text-emerald-500 mb-2 transition-all" size={48} />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                      {formData.title ? `Terpilih: ${formData.title}` : "Upload File Lagu dari Device"}
                    </span>
                  </div>
                  <input placeholder="Judul Tampilan Playlist" className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 font-bold" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
              )}
            </div>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
              <button onClick={() => setShowModal(false)} className="flex-1 py-4 font-black text-[10px] uppercase text-slate-400 tracking-widest">Batal</button>
              <button onClick={handleSave} className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2">
                <Save size={16} /> Simpan Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}