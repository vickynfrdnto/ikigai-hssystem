import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Export PDF
export function exportToExcel(title = "report", data = []) {
  const wb = XLSX.utils.book_new();

  // Jika data kosong → tetap buat sheet
  const ws = XLSX.utils.json_to_sheet(data.length ? data : [{}]);

  XLSX.utils.book_append_sheet(wb, ws, title);
  XLSX.writeFile(wb, `${title}.xlsx`);
}

// Export CSV
export function exportToCSV(title = "report", data = []) {
  const ws = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(ws);

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${title}.csv`;
  a.click();

  URL.revokeObjectURL(url);
}

// Export PDF
export function exportToPDF(title = "report", data = []) {
  try {
    const doc = new jsPDF({ orientation: "landscape" });

    // Header bar
    doc.setFillColor(16, 78, 39); // dark green
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 20, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text(`${title.toUpperCase()} REPORT`, 14, 13);

    doc.setTextColor(0, 0, 0);

    if (!data.length) {
      doc.setFontSize(12);
      doc.text("No data available", 14, 40);
      return doc.save(`${title}.pdf`);
    }

    const headers = Object.keys(data[0]);
    const rows = data.map((row) =>
      headers.map((h) => (row[h] !== undefined ? String(row[h]) : ""))
    );

    autoTable(doc, {
      startY: 28,
      head: [headers],
      body: rows,
      theme: "grid",
      styles: { fontSize: 10 },
      headStyles: {
        fillColor: [23, 135, 84], // green
        textColor: 255,
        fontStyle: "bold",
      },
      tableLineColor: [200, 200, 200],
      tableLineWidth: 0.1,
    });

    doc.save(`${title}.pdf`);
  } catch (err) {
    console.error("PDF Export Error:", err);
    alert("Export PDF gagal. Buka console untuk detail.");
  }
}
