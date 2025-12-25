import React, { useState, useEffect } from "react";
import { 
  Plus, Edit3, Box, Layers, Database, 
  Search, X, Save, AlertTriangle, TrendingDown, Package 
} from "lucide-react";

export default function InventoryMaster() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({ item_name: "", category: "", stock: 0, unit: "pcs" });
  const [modalMode, setModalMode] = useState("add");

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/items");
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const method = modalMode === "add" ? "POST" : "PUT";
    const url = modalMode === "add" ? "http://localhost:5000/api/items" : `http://localhost:5000/api/items/${formData.id}`;

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowModal(false);
        fetchData();
      }
    } catch (err) {
      alert("Gagal menyimpan data.");
    }
  };

  const filteredItems = items.filter(item => 
    item.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-10 font-sans relative overflow-hidden">
      {/* Decorative Background Header */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-br from-emerald-600 to-emerald-800 -z-0" />
      
      <div className="relative z-10 max-w-7xl mx-auto space-y-8">
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center text-white gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
              <Database className="w-10 h-10" />
              MASTER DATA STOCK
            </h1>
            <p className="opacity-80 font-medium text-sm uppercase tracking-widest">Pusat Manajemen Inventory Gudang</p>
          </div>
          
          <button 
            onClick={() => { setModalMode("add"); setFormData({ item_name: "", category: "", stock: 0, unit: "pcs" }); setShowModal(true); }}
            className="bg-white text-emerald-700 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-xl hover:bg-emerald-50 transition-all active:scale-95"
          >
            <Plus size={20} /> Tambah Barang Baru
          </button>
        </div>

        {/* STATS OVERVIEW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-emerald-900/5 border border-slate-100 flex items-center gap-5">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner">
              <Box size={28} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total SKU</p>
              <h4 className="text-2xl font-black text-slate-800">{items.length} Barang</h4>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-emerald-900/5 border border-slate-100 flex items-center gap-5">
            <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center shadow-inner">
              <TrendingDown size={28} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stok Menipis</p>
              <h4 className="text-2xl font-black text-slate-800">{items.filter(i => i.stock < 10).length} Item</h4>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-emerald-900/5 border border-slate-100 flex items-center gap-4">
             <div className="relative flex-1">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
               <input 
                type="text"
                placeholder="Cari nama barang..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 font-bold text-sm transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
               />
             </div>
          </div>
        </div>

        {/* MAIN DATA TABLE */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-emerald-900/10 border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] border-b border-slate-100">
                  <th className="px-10 py-6">Informasi Barang</th>
                  <th className="px-10 py-6">Kategori</th>
                  <th className="px-10 py-6">Stock Level</th>
                  <th className="px-10 py-6 text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr><td colSpan="4" className="p-20 text-center font-bold text-slate-300">Mengambil data inventory...</td></tr>
                ) : filteredItems.map((it) => (
                  <tr key={it.id} className="hover:bg-emerald-50/30 transition-all group">
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all">
                          <Package size={20} />
                        </div>
                        <span className="font-black text-slate-700 text-lg tracking-tight uppercase">{it.item_name}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className="flex items-center gap-2 w-fit bg-slate-100 text-slate-500 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-slate-200">
                        <Layers size={12} /> {it.category || 'Uncategorized'}
                      </span>
                    </td>
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className={`
                          min-w-[60px] text-center px-4 py-2 rounded-2xl font-black text-xl shadow-inner border
                          ${it.stock < 10 
                            ? 'bg-orange-50 text-orange-600 border-orange-200' 
                            : 'bg-emerald-50 text-emerald-600 border-emerald-200'}
                        `}>
                          {it.stock}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{it.unit}</span>
                          {it.stock < 10 && (
                            <span className="text-[9px] font-bold text-orange-500 uppercase flex items-center gap-1 animate-pulse">
                              <AlertTriangle size={10} /> Restock
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-6 text-center">
                      <button 
                        onClick={() => { setModalMode("edit"); setFormData(it); setShowModal(true); }}
                        className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:bg-emerald-600 hover:text-white hover:shadow-lg hover:shadow-emerald-200 transition-all"
                      >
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

      {/* MODERN MODAL FORM */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <form 
            onSubmit={handleSave} 
            className="bg-white rounded-[3rem] w-full max-w-lg shadow-2xl border border-white/20 overflow-hidden"
          >
            <div className="p-10 bg-emerald-600 text-white flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black italic uppercase tracking-tighter">
                  {modalMode === "add" ? "Registrasi Barang" : "Update Informasi"}
                </h2>
                <p className="text-[10px] opacity-70 font-bold uppercase tracking-widest mt-1">
                  Inventory Master Management
                </p>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all">
                <X size={24} />
              </button>
            </div>

            <div className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] ml-1 text-emerald-600">Nama Barang</label>
                <input 
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 font-bold transition-all text-slate-700 uppercase" 
                  value={formData.item_name || ""} 
                  onChange={e => setFormData({...formData, item_name: e.target.value})}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] ml-1">Kategori</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none focus:border-emerald-500 font-bold transition-all text-slate-700" 
                    value={formData.category || ""} 
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] ml-1">Satuan</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none focus:border-emerald-500 font-bold transition-all text-slate-700" 
                    value={formData.unit || ""} 
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] ml-1 text-orange-500">Jumlah Stock</label>
                <input 
                  type="number"
                  className="w-full bg-orange-50/50 border border-orange-100 p-4 rounded-2xl outline-none focus:border-orange-500 font-black text-2xl text-orange-600" 
                  value={formData.stock ?? 0} 
                  onChange={e => setFormData({...formData, stock: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="p-10 bg-slate-50 flex gap-4">
              <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-400 hover:bg-slate-100 transition-all text-xs uppercase tracking-widest shadow-sm">Batal</button>
              <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-700 shadow-xl shadow-emerald-200 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                <Save size={18} /> Simpan Data
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}