import React, { useState, useEffect } from "react";
import { Save, Edit3, CheckCircle, X, ClipboardList, History, User, Package, AlertCircle, Clock } from "lucide-react";

export default function OrderItems() {
  const [therapists, setTherapists] = useState([]);
  const [cashiers, setCashiers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [showDetail, setShowDetail] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  const [header, setHeader] = useState({
    therapist_name: "",
    no_pemesanan: "",
    witness_out: "",
    witness_in: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resT, resC, resL, resI] = await Promise.all([
        fetch("http://localhost:5000/api/users/by-role/Therapist"),
        fetch("http://localhost:5000/api/users/by-role/Kasir"),
        fetch("http://localhost:5000/api/inventory-logs"),
        fetch("http://localhost:5000/api/items")
      ]);

      const itemData = await resI.json();
      setTherapists(await resT.json());
      setCashiers(await resC.json());
      setLogs(await resL.json());

      const initializedRows = itemData.map(item => ({
        id: item.id,
        name: item.item_name,
        out: 0,
        in: 0,
        diff: 0,
        default_total: item.stock || 0 
      }));
      setRows(initializedRows);
    } catch (err) {
      console.error("Gagal memuat data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRowChange = (index, field, value) => {
    const newRows = [...rows];
    const numValue = Math.max(0, parseInt(value) || 0);
    newRows[index][field] = numValue;
    newRows[index].diff = newRows[index].in - newRows[index].out;
    setRows(newRows);
  };

  const handleSave = async () => {
    if (!header.no_pemesanan || !header.therapist_name || !header.witness_out || !header.witness_in) {
      return alert("PENTING: Semua data header WAJIB diisi!");
    }

    setIsSaving(true);
    try {
      const res = await fetch("http://localhost:5000/api/inventory-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...header, items_data: rows })
      });

      if (res.ok) {
        alert("Data Checklist Berhasil Disimpan!");
        fetchData();
        setHeader({ therapist_name: "", no_pemesanan: "", witness_out: "", witness_in: "" });
      }
    } catch (err) {
      alert("Gagal menyimpan ke database.");
    } finally {
      setIsSaving(false);
    }
  };

  const openDetail = (log) => {
    const items = typeof log.items_data === 'string' ? JSON.parse(log.items_data) : log.items_data;
    setSelectedLog({ ...log, items });
    setShowDetail(true);
  };

  // Logika update di dalam modal (Kembali ditambahkan)
  const handleDetailRowChange = (idx, field, value) => {
    const updatedItems = [...selectedLog.items];
    const numValue = Math.max(0, parseInt(value) || 0);
    updatedItems[idx][field] = numValue;
    updatedItems[idx].diff = updatedItems[idx].in - updatedItems[idx].out;
    setSelectedLog({ ...selectedLog, items: updatedItems });
  };

  const getKeteranganStatus = (log, type) => {
    const items = typeof log.items_data === 'string' ? JSON.parse(log.items_data) : log.items_data;
    if (type === 'keluar') {
      const isKurang = items.some(item => item.out < (item.default_total || 0));
      return isKurang ? 
        { text: "⚠️ Kurang", color: "bg-orange-100 text-orange-700 border-orange-200" } : 
        { text: "✅ Lengkap", color: "bg-emerald-100 text-emerald-700 border-emerald-200" };
    }
    if (type === 'masuk') {
      const isSelisih = items.some(item => item.diff !== 0);
      return isSelisih ? 
        { text: "🚨 Selisih", color: "bg-red-100 text-red-700 border-red-200" } : 
        { text: "✅ Sesuai", color: "bg-emerald-100 text-emerald-700 border-emerald-200" };
    }
  };

  const handleUpdateLog = async () => {
    if (!selectedLog || !selectedLog.id) return;
    try {
      const res = await fetch(`http://localhost:5000/api/inventory-logs/${selectedLog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items_data: selectedLog.items })
      });
      if (res.ok) {
        alert("Perubahan Berhasil Diperbarui!");
        setShowDetail(false);
        fetchData();
      }
    } catch (err) {
      alert("Gagal koneksi server.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-10 font-sans relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-72 bg-gradient-to-br from-emerald-600 to-emerald-800 -z-0" />
      
      <div className="relative z-10 max-w-7xl mx-auto space-y-8">
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center text-white gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
              <ClipboardList className="w-10 h-10" />
              INVENTORY TRACKER
            </h1>
            <p className="opacity-80 font-medium">Monitoring keluar masuk barang operasional</p>
          </div>
          <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/30 text-xs font-bold animate-pulse">
            ● SYSTEM ONLINE
          </div>
        </div>

        {/* MAIN FORM CARD */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-emerald-900/10 border border-slate-200 overflow-hidden">
          <div className="p-8 md:p-10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                   No Order
                </label>
                <input
                  placeholder="ID Pemesanan..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-bold text-emerald-700"
                  value={header.no_pemesanan}
                  onChange={(e) => setHeader({ ...header, no_pemesanan: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                   Therapist
                </label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                  value={header.therapist_name}
                  onChange={(e) => setHeader({ ...header, therapist_name: e.target.value })}
                >
                  <option value="">Pilih Terapis</option>
                  {therapists.map((t, i) => <option key={i} value={t.name}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-bold text-orange-400 uppercase tracking-widest ml-1">
                   Saksi Keluar
                </label>
                <select
                  className="w-full bg-orange-50 border border-orange-200 text-orange-700 rounded-2xl p-4 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                  value={header.witness_out}
                  onChange={(e) => setHeader({ ...header, witness_out: e.target.value })}
                >
                  <option value="">Pilih Kasir</option>
                  {cashiers.map((c, i) => <option key={i} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-bold text-emerald-400 uppercase tracking-widest ml-1">
                   Saksi Masuk
                </label>
                <select
                  className="w-full bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl p-4 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                  value={header.witness_in}
                  onChange={(e) => setHeader({ ...header, witness_in: e.target.value })}
                >
                  <option value="">Pilih Kasir</option>
                  {cashiers.map((c, i) => <option key={i} value={c.name}>{c.name}</option>)}
                </select>
              </div>
            </div>

            {/* TABLE INPUT */}
            <div className="rounded-3xl border border-slate-100 bg-slate-50/50 p-2 overflow-hidden shadow-inner">
              <table className="w-full text-sm border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
                    <th className="px-6 py-4 text-left">Item Name</th>
                    <th className="px-6 py-4 text-center">Keluar</th>
                    <th className="px-6 py-4 text-center">Masuk</th>
                    <th className="px-6 py-4 text-center">Selisih</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={index} className="bg-white shadow-sm rounded-2xl group hover:shadow-md transition-all">
                      <td className="px-6 py-5 font-bold text-slate-700 rounded-l-2xl border-y border-l border-slate-100">{row.name}</td>
                      <td className="px-6 py-5 border-y border-slate-100 bg-orange-50/20">
                        <input
                          type="number"
                          className="w-24 mx-auto block bg-white border-2 border-orange-100 p-2 rounded-xl text-center focus:border-orange-500 outline-none text-orange-600 font-black transition-all shadow-sm"
                          value={row.out}
                          onChange={(e) => handleRowChange(index, 'out', e.target.value)}
                        />
                      </td>
                      <td className="px-6 py-5 border-y border-slate-100 bg-emerald-50/20">
                        <input
                          type="number"
                          className="w-24 mx-auto block bg-white border-2 border-emerald-100 p-2 rounded-xl text-center focus:border-emerald-500 outline-none text-emerald-600 font-black transition-all shadow-sm"
                          value={row.in}
                          onChange={(e) => handleRowChange(index, 'in', e.target.value)}
                        />
                      </td>
                      <td className={`px-6 py-5 text-center font-black text-lg rounded-r-2xl border-y border-r border-slate-100 ${row.diff < 0 ? 'text-orange-500' : 'text-emerald-600'}`}>
                        {row.diff}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end mt-8">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="group relative bg-emerald-600 text-white px-12 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 disabled:opacity-50 active:scale-95 flex items-center gap-3"
              >
                {isSaving ? "Saving..." : <><Save size={18} /> Simpan Data</>}
              </button>
            </div>
          </div>
        </div>

        {/* LOG HISTORY TABLE */}
        <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><History size={20}/></div>
               <h3 className="font-black text-slate-800 uppercase tracking-tight text-lg">History Checklist</h3>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] tracking-widest">
                <tr>
                  <th className="p-6">Detail Order</th>
                  <th className="p-6">Ket. Barang</th>
                  <th className="p-6">Created At</th>
                  <th className="p-6">Last Edit</th>
                  <th className="p-6 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-all">
                    <td className="p-6">
                      <p className="font-black text-emerald-600">#{log.no_pemesanan}</p>
                      <p className="text-xs font-bold text-slate-500 uppercase">{log.therapist_name}</p>
                    </td>
                    <td className="p-6 space-y-2">
                      <div className={`px-3 py-1 rounded-full text-[10px] font-bold border w-fit ${getKeteranganStatus(log, 'keluar').color}`}>
                        {getKeteranganStatus(log, 'keluar').text} (Out)
                      </div>
                      <div className={`px-3 py-1 rounded-full text-[10px] font-bold border w-fit ${getKeteranganStatus(log, 'masuk').color}`}>
                        {getKeteranganStatus(log, 'masuk').text} (In)
                      </div>
                    </td>
                    <td className="p-6 text-[11px] text-slate-500 font-bold">
                      <div className="flex items-center gap-2"><Clock size={12}/> {new Date(log.created_at).toLocaleString('id-ID')}</div>
                    </td>
                    <td className="p-6 text-[11px] text-emerald-600 font-bold">
                      {log.updated_at ? (
                        <div className="flex items-center gap-2 font-black"><Edit3 size={12}/> {new Date(log.updated_at).toLocaleString('id-ID')}</div>
                      ) : <span className="text-slate-300">-</span>}
                    </td>
                    <td className="p-6 text-center">
                      <button onClick={() => openDetail(log)} className="p-3 bg-slate-100 text-slate-500 rounded-xl hover:bg-emerald-600 hover:text-white transition-all">
                        <Edit3 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* EDIT MODAL DENGAN SELISIH OTOMATIS */}
      {showDetail && selectedLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl border border-white/20 scale-up-center">
            <div className="p-8 bg-emerald-600 text-white flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black italic uppercase tracking-tighter">Edit Order #{selectedLog.no_pemesanan}</h3>
                <p className="text-[10px] opacity-70 font-bold uppercase tracking-widest mt-1">Lakukan penyesuaian stock</p>
              </div>
              <button onClick={() => setShowDetail(false)} className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all">
                <X size={24} />
              </button>
            </div>

            <div className="p-8 max-h-[450px] overflow-y-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-[10px] text-slate-400 uppercase font-black border-b pb-4">
                    <th className="pb-4 text-left">Nama Barang</th>
                    <th className="pb-4 text-center">Out</th>
                    <th className="pb-4 text-center">In</th>
                    <th className="pb-4 text-center">Diff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedLog.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-4 font-bold text-slate-700">{it.name}</td>
                      <td className="py-4 text-center">
                        <input 
                          type="number"
                          className="w-16 bg-orange-50 border border-orange-100 p-2 rounded-xl text-center text-orange-600 font-bold outline-none"
                          value={it.out}
                          onChange={(e) => handleDetailRowChange(idx, 'out', e.target.value)}
                        />
                      </td>
                      <td className="py-4 text-center">
                        <input 
                          type="number"
                          className="w-16 bg-emerald-50 border border-emerald-100 p-2 rounded-xl text-center text-emerald-600 font-bold outline-none"
                          value={it.in}
                          onChange={(e) => handleDetailRowChange(idx, 'in', e.target.value)}
                        />
                      </td>
                      <td className={`py-4 text-center font-black ${it.diff < 0 ? 'text-orange-500' : 'text-emerald-600'}`}>
                        {it.diff}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-8 bg-slate-50 flex gap-4">
              <button onClick={() => setShowDetail(false)} className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-400 hover:bg-slate-100 transition-all text-xs uppercase tracking-widest">Batal</button>
              <button onClick={handleUpdateLog} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all text-xs uppercase tracking-widest">Update Data</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}