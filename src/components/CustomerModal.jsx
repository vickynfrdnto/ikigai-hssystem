import React, { useState } from "react";
import feather from "feather-icons";

export default function CustomerModal({ onClose, refresh }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    notes: "",
  });

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function save() {
    if (!form.name || !form.phone) {
      alert("Name & Phone required");
      return;
    }

    // Simulasi insert ke state lokal
    refresh && refresh((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        name: form.name,
        phone: form.phone,
        notes: form.notes,
      },
    ]);

    onClose();
    feather.replace();
    alert("Customer added!");
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[999]">
      <div className="bg-white text-black w-full max-w-md p-6 rounded-xl shadow-xl animate-modal">
        <h2 className="text-xl font-semibold mb-4">Add Customer</h2>

        <div className="space-y-3">
          <input
            name="name"
            placeholder="Full Name"
            className="w-full p-2 border rounded-lg"
            value={form.name}
            onChange={change}
          />

          <input
            name="phone"
            placeholder="Phone Number"
            className="w-full p-2 border rounded-lg"
            value={form.phone}
            onChange={change}
          />

          <textarea
            name="notes"
            placeholder="Notes (optional)"
            className="w-full p-2 border rounded-lg"
            value={form.notes}
            onChange={change}
          ></textarea>
        </div>

        <div className="flex justify-end gap-3 mt-5">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded-lg">
            Cancel
          </button>

          <button onClick={save} className="px-4 py-2 bg-green-600 text-white rounded-lg">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
