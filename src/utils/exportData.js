import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToExcel(rows, filename = 'eclub-export') {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

export function exportToCSV(rows, filename = 'eclub-export') {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
}

export function exportToPDF({ title, subtitle = '', columns, rows, filename = 'eclub-report' }) {
  const doc = new jsPDF({ orientation: 'landscape' });

  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text(`eCLUB • ${title}`, 14, 16);

  if (subtitle) {
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(subtitle, 14, 23);
  }

  autoTable(doc, {
    startY: subtitle ? 28 : 22,
    head: [columns.map((c) => c.header)],
    body: rows.map((r) => columns.map((c) => r[c.key] ?? '—')),
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [239, 68, 68], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 248, 250] },
  });

  doc.save(`${filename}.pdf`);
}

// Direct WhatsApp Connector (Normalizes 10-digit Indian numbers to +91)
export function openWhatsAppChat(phone, memberName = 'Member', customMessage = '') {
  if (!phone) return false;
  const digits = String(phone).replace(/\D/g, '');
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  const text =
    customMessage ||
    `Hi ${memberName}, reaching out from eCLUB PIERC regarding club updates.`;
  window.open(`https://wa.me/${formatted}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  return true;
}