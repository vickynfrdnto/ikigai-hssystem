import React, { useEffect, useState, useMemo } from "react";
import FloatingElements from "../components/FloatingElements";
import feather from "feather-icons";

const API_URL = "http://localhost:5000/api/users";

export default function Accounts() {
  const [activeRole, setActiveRole] = useState("Admin");
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  // UI STATE
  const [searchQuery, setSearchQuery] = useState("");
  const [pageSize, setPageSize] = useState(5);
  const [page, setPage] = useState(1);

  // MODAL STATE
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [formData, setFormData] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // --- FETCH DATA DARI MYSQL ---
  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      const data = await res.json();
      setAccounts(data);
    } catch (err) {
      console.error("Gagal mengambil data user:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    feather.replace();
  }, [accounts, showModal, deleteConfirm, activeRole, page, loading]);

  useEffect(() => setPage(1), [searchQuery, activeRole, pageSize]);

  // --- FILTERING & PAGINATION ---
  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return accounts
      .filter((a) => a.role === activeRole)
      .filter((a) => 
        (a.name?.toLowerCase().includes(q)) || 
        (a.email?.toLowerCase().includes(q))
      );
  }, [accounts, activeRole, searchQuery]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  // --- HANDLERS ---
  const openAdd = () => {
    setModalMode("add");
    setFormData({ name: "", email: "", password: "", role: activeRole, status: "Active" });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setModalMode("edit");
    setFormData({ ...item });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.email || !formData.name) return alert("Nama & Email wajib diisi");

    try {
      const method = modalMode === "add" ? "POST" : "PUT";
      const url = modalMode === "add" ? API_URL : `${API_URL}/${formData.id}`;

      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowModal(false);
        fetchAccounts(); // Refresh data
        alert(modalMode === "add" ? "Akun berhasil dibuat" : "Akun berhasil diupdate");
      }
    } catch (err) {
      alert("Terjadi kesalahan saat menyimpan data");
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`${API_URL}/${deleteConfirm}`, { method: "DELETE" });
      if (response.ok) {
        setDeleteConfirm(null);
        fetchAccounts(); // Refresh data
      }
    } catch (err) {
      alert("Gagal menghapus akun");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--deep)] text-[var(--offwhite)] relative">
      <FloatingElements />

      <main className="flex-1 p-6 max-w-7xl mx-auto relative z-10">
        <h1 className="text-2xl font-bold text-[var(--bright-green)] mb-1">Kelola Akun Login</h1>
        <p className="text-[var(--bright-green)]/80 mb-4 text-sm">Database MySQL Terkoneksi</p>

        <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-lg overflow-hidden border border-white/10">
          {/* ROLE TABS */}
          <nav className="flex bg-black/20">
            {["Admin", "Kasir", "Therapist"].map((r) => (
              <button
                key={r}
                onClick={() => setActiveRole(r)}
                className={`px-6 py-3 text-sm font-semibold transition-all ${
                  activeRole === r ? "text-[var(--bright-green)] border-b-2 border-[var(--bright-green)] bg-white/5" : "text-gray-400 hover:text-white"
                }`}
              >
                {r}
              </button>
            ))}
          </nav>

          {/* ACTION BAR */}
          <div className="p-4 flex flex-wrap gap-3 justify-between items-center">
            <div className="flex gap-2">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-2 rounded-lg bg-black/20 border border-emerald-500/30 text-white focus:border-emerald-500 outline-none"
                placeholder="Cari akun..."
              />
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="px-2 py-2 rounded-lg bg-black/20 border border-emerald-500/30 text-white"
              >
                <option value={5} className="bg-gray-800">5 per hal</option>
                <option value={10} className="bg-gray-800">10 per hal</option>
              </select>
            </div>

            <button onClick={openAdd} className="bg-[var(--bright-green)] hover:bg-emerald-600 px-4 py-2 rounded-lg text-white font-bold flex items-center gap-2 transition-all">
              <i data-feather="user-plus" className="w-4 h-4"></i> Tambah Akun
            </button>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="text-center py-10">Memuat data...</div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-emerald-500/20 text-[var(--bright-green)] text-xs uppercase tracking-wider">
                    <th className="px-6 py-4">Nama</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {paginated.map((a) => (
                    <tr key={a.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-medium">{a.name}</td>
                      <td className="px-6 py-4 text-gray-300">{a.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${a.status === "Active" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex gap-4">
                        <button onClick={() => openEdit(a)} className="text-emerald-400 hover:text-emerald-300">
                          <i data-feather="edit-3" className="w-4 h-4"></i>
                        </button>
                        <button onClick={() => setDeleteConfirm(a.id)} className="text-red-400 hover:text-red-300">
                          <i data-feather="trash-2" className="w-4 h-4"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {!loading && paginated.length === 0 && (
              <div className="text-center py-10 text-gray-500">Tidak ada akun ditemukan.</div>
            )}
          </div>
        </div>

        {/* MODAL TAMBAH/EDIT */}
        {showModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4">
            <div className="bg-gray-900 border border-emerald-500/30 rounded-2xl p-6 w-full max-w-md shadow-2xl">
              <h3 className="text-xl font-bold mb-6 text-[var(--bright-green)] flex items-center gap-2">
                <i data-feather={modalMode === "add" ? "user-plus" : "edit"}></i>
                {modalMode === "add" ? "Tambah Akun Baru" : "Perbarui Akun"}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-xs text-emerald-500 font-bold uppercase ml-1">Nama Lengkap</label>
                  <input className="w-full p-3 bg-black/30 border border-emerald-500/20 rounded-xl mt-1 text-white outline-none" value={formData.name || ""} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs text-emerald-500 font-bold uppercase ml-1">Alamat Email</label>
                  <input className="w-full p-3 bg-black/30 border border-emerald-500/20 rounded-xl mt-1 text-white outline-none" value={formData.email || ""} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
                {modalMode === "add" && (
                  <div>
                    <label className="text-xs text-emerald-500 font-bold uppercase ml-1">Kata Sandi</label>
                    <input className="w-full p-3 bg-black/30 border border-emerald-500/20 rounded-xl mt-1 text-white outline-none" type="password" value={formData.password || ""} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                  </div>
                )}
                <div>
                  <label className="text-xs text-emerald-500 font-bold uppercase ml-1">Status Akun</label>
                  <select className="w-full p-3 bg-black/30 border border-emerald-500/20 rounded-xl mt-1 text-white outline-none" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="Active">Active</option>
                    <option value="Disabled">Disabled</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button onClick={() => setShowModal(false)} className="px-5 py-2 text-gray-400 hover:text-white">Batal</button>
                <button onClick={handleSave} className="px-6 py-2 bg-[var(--bright-green)] text-white font-bold rounded-xl shadow-lg">Simpan</button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL KONFIRMASI HAPUS */}
        {deleteConfirm !== null && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gray-900 border border-red-500/30 p-8 rounded-2xl max-w-sm w-full text-center">
              <i data-feather="alert-triangle" className="w-12 h-12 text-red-500 mx-auto mb-4"></i>
              <h3 className="text-xl font-bold mb-2">Hapus Akun?</h3>
              <p className="text-gray-400 mb-6 text-sm">Tindakan ini permanen di database MySQL.</p>
              <div className="flex justify-center gap-4">
                <button onClick={() => setDeleteConfirm(null)} className="px-6 py-2 text-gray-400">Batal</button>
                <button onClick={handleDelete} className="px-6 py-2 bg-red-500 text-white font-bold rounded-xl shadow-lg">Ya, Hapus</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}