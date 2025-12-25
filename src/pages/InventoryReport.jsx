import React, { useState, useEffect } from "react";
import { 
  FileText, Download, Table as TableIcon, FileSpreadsheet, 
  Search, Calendar, Eye, Edit3, X, Save, ClipboardCheck, Info
} from "lucide-react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default function InventoryReport() {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  
  // Filter Periode
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  
  // Detail & Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/inventory-logs");
      const data = await res.json();
      setLogs(data);
      setFilteredLogs(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

  // Filter Logic
  useEffect(() => {
    let result = logs;
    if (startDate) {
      result = result.filter(log => new Date(log.created_at) >= new Date(startDate));
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59); // Set ke akhir hari
      result = result.filter(log => new Date(log.created_at) <= end);
    }
    setFilteredLogs(result);
  }, [startDate, endDate, logs]);

  const openDetail = (log, editMode = false) => {
    const items = typeof log.items_data === 'string' ? JSON.parse(log.items_data) : log.items_data;
    setSelectedLog({ ...log, items });
    setIsEditing(editMode);
    setShowModal(true);
  };

  const handleUpdate = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/inventory-logs/${selectedLog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items_data: selectedLog.items })
      });
      if (res.ok) {
        alert("Data Berhasil Diperbarui!");
        setShowModal(false);
        fetchData();
      }
    } catch (err) { alert("Gagal update data"); }
  };

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Laporan Rinci");

    worksheet.columns = [
      { header: "TANGGAL", key: "date", width: 15 },
      { header: "NO ORDER", key: "no", width: 12 },
      { header: "TERAPIS", key: "therapist", width: 20 },
      { header: "NAMA BARANG", key: "item", width: 25 },
      { header: "KELUAR (OUT)", key: "out", width: 12 },
      { header: "MASUK (IN)", key: "in", width: 12 },
      { header: "SELISIH (DIFF)", key: "diff", width: 12 },
      { header: "SAKSI OUT", key: "sout", width: 15 },
      { header: "SAKSI IN", key: "sin", width: 15 },
    ];

    // Style Header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    filteredLogs.forEach(log => {
      const items = typeof log.items_data === 'string' ? JSON.parse(log.items_data) : log.items_data;
      items.forEach(item => {
        worksheet.addRow({
          date: new Date(log.created_at).toLocaleDateString("id-ID"),
          no: log.no_pemesanan,
          therapist: log.therapist_name,
          item: item.name,
          out: item.out,
          in: item.in,
          diff: item.diff,
          sout: log.witness_out,
          sin: log.witness_in
        });
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `IKIGAI_Detailed_Report.xlsx`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-10 font-sans relative">
      <div className="absolute top-0 left-0 w-full h-64 bg-emerald-700 -z-0" />
      
      <div className="relative z-10 max-w-7xl mx-auto space-y-8">
        
        {/* HEADER & FILTERS */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 text-white">
          <div>
            <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
              <ClipboardCheck className="w-10 h-10" /> LAPORAN PERIODE
            </h1>
            <p className="opacity-80 font-bold text-xs uppercase tracking-widest mt-1">Export & Audit Inventory Checklist</p>
          </div>

          <div className="flex flex-wrap items-center bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 gap-4">
            <div className="flex flex-col">
              <label className="text-[9px] font-black uppercase mb-1 ml-2">Dari</label>
              <input type="date" className="bg-white text-slate-700 px-4 py-2 rounded-xl text-sm outline-none border-none shadow-inner" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div className="flex flex-col">
              <label className="text-[9px] font-black uppercase mb-1 ml-2">Sampai</label>
              <input type="date" className="bg-white text-slate-700 px-4 py-2 rounded-xl text-sm outline-none border-none shadow-inner" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
            <div className="h-10 w-[1px] bg-white/20 mx-2 hidden md:block"></div>
            <div className="flex gap-2">
              <button onClick={exportToExcel} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white px-5 py-3 rounded-xl font-black text-[10px] uppercase tracking-tighter transition-all shadow-lg active:scale-95">
                <FileSpreadsheet size={16} /> Excel Detailed
              </button>
            </div>
          </div>
        </div>

        {/* TABLE LOGS */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-emerald-900/10 border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] border-b border-slate-100">
                <tr>
                  <th className="px-8 py-6">Waktu</th>
                  <th className="px-8 py-6">Order ID</th>
                  <th className="px-8 py-6">Therapist</th>
                  <th className="px-8 py-6">Saksi Out/In</th>
                  <th className="px-8 py-6 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-all group">
                    <td className="px-8 py-6 font-bold text-slate-500 text-xs">
                      {new Date(log.created_at).toLocaleString("id-ID")}
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-black text-emerald-600">#{log.no_pemesanan}</span>
                    </td>
                    <td className="px-8 py-6 uppercase font-black text-slate-700 text-xs tracking-tight">
                      {log.therapist_name}
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col gap-1">
                        <span className="text-[9px] font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded-md w-fit border border-orange-100 italic">Out: {log.witness_out}</span>
                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md w-fit border border-emerald-100 italic">In: {log.witness_in}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => openDetail(log, false)} className="p-3 bg-slate-100 text-slate-400 rounded-xl hover:bg-slate-600 hover:text-white transition-all shadow-sm">
                          <Eye size={16} />
                        </button>
                        <button onClick={() => openDetail(log, true)} className="p-3 bg-slate-100 text-slate-400 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm">
                          <Edit3 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* DETAIL & EDIT MODAL */}
      {showModal && selectedLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-white/20">
            <div className={`p-8 ${isEditing ? 'bg-orange-500' : 'bg-slate-800'} text-white flex justify-between items-center`}>
              <div>
                <h3 className="text-xl font-black uppercase tracking-tighter">
                  {isEditing ? 'Edit Log Inventory' : 'Rincian Log Barang'}
                </h3>
                <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest mt-1">Order #{selectedLog.no_pemesanan} - {selectedLog.therapist_name}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-all"><X size={24} /></button>
            </div>

            <div className="p-8 max-h-[60vh] overflow-y-auto">
              <table className="w-full">
                <thead className="text-[10px] font-black text-slate-400 uppercase border-b border-slate-100">
                  <tr>
                    <th className="pb-4 text-left">Item Name</th>
                    <th className="pb-4 text-center">Out</th>
                    <th className="pb-4 text-center">In</th>
                    <th className="pb-4 text-center">Diff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {selectedLog.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-4 font-black text-slate-700 text-xs">{it.name}</td>
                      <td className="py-4 text-center">
                        {isEditing ? (
                          <input type="number" className="w-14 bg-slate-100 p-2 rounded-lg text-center font-bold" value={it.out} 
                          onChange={(e) => {
                            const newItems = [...selectedLog.items];
                            newItems[idx].out = parseInt(e.target.value) || 0;
                            newItems[idx].diff = newItems[idx].in - newItems[idx].out;
                            setSelectedLog({...selectedLog, items: newItems});
                          }} />
                        ) : <span className="font-bold text-orange-500">{it.out}</span>}
                      </td>
                      <td className="py-4 text-center">
                        {isEditing ? (
                          <input type="number" className="w-14 bg-slate-100 p-2 rounded-lg text-center font-bold" value={it.in} 
                          onChange={(e) => {
                            const newItems = [...selectedLog.items];
                            newItems[idx].in = parseInt(e.target.value) || 0;
                            newItems[idx].diff = newItems[idx].in - newItems[idx].out;
                            setSelectedLog({...selectedLog, items: newItems});
                          }} />
                        ) : <span className="font-bold text-emerald-600">{it.in}</span>}
                      </td>
                      <td className={`py-4 text-center font-black ${it.diff < 0 ? 'text-red-500' : 'text-slate-400'}`}>
                        {it.diff}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-8 bg-slate-50 flex gap-4">
              <button onClick={() => setShowModal(false)} className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-400 hover:bg-slate-100 transition-all text-xs uppercase tracking-widest">Tutup</button>
              {isEditing && (
                <button onClick={handleUpdate} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-700 shadow-xl shadow-emerald-200 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                  <Save size={18} /> Update Log
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}