import React from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";

const OngoingDetailModal = ({ reservation, onClose }) => {
  if (!reservation) return null;

  // ✅ Format Firestore Timestamp properly
  const formatDate = (ts) => {
    if (!ts) return "—";
    try {
      if (typeof ts.toDate === "function") return ts.toDate().toLocaleString();
      if (ts.seconds) return new Date(ts.seconds * 1000).toLocaleString();
      if (ts instanceof Date) return ts.toLocaleString();
      return String(ts);
    } catch {
      return "—";
    }
  };

  // ✅ Generate and Download PDF
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Reservation Details", 14, 20);

    const tableData = [
      ["User Email", reservation.userEmail || "—"],
      ["Event Type", reservation.eventType || "—"],
      ["Occasions", Array.isArray(reservation.occasions) ? reservation.occasions.join(", ") : "—"],
      ["Package", reservation.packName || "—"],
      ["Foods", Array.isArray(reservation.foods) ? reservation.foods.join(", ") : "—"],
      ["Venue", reservation.venue?.address || reservation.address || "—"],
      ["Date", formatDate(reservation.date)],
      ["Created At", formatDate(reservation.createdAt)],
      ["Status", reservation.status || "Ongoing"],
      ["Pack Price", `PHP ${reservation.packagePrice || reservation.totalAmount || "0.00"}`],
      ["Paid Amount", `PHP ${reservation.paidAmount || "0.00"}`],
      ["Remaining Balance", `PHP ${reservation.remainingBalance || "0.00"}`],
    ];

    doc.autoTable({
      startY: 30,
      head: [["Field", "Value"]],
      body: tableData,
      styles: { fontSize: 11 },
      headStyles: { fillColor: [41, 128, 185] },
    });

    doc.save(`Ongoing_Reservation_${reservation.userEmail || "details"}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg relative animate-fadeIn">
        <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">
          Ongoing Reservation Details
        </h2>

        <div className="space-y-2 text-gray-700">
          <p><strong>User:</strong> {reservation.userEmail || "—"}</p>
          <p><strong>Occasion:</strong> {Array.isArray(reservation.occasions) ? reservation.occasions.join(", ") : reservation.eventType || "—"}</p>
          <p><strong>Package:</strong> {reservation.packName || "—"}</p>
          <p><strong>Foods:</strong> {Array.isArray(reservation.foods) ? reservation.foods.join(", ") : "—"}</p>
          <p><strong>Venue:</strong> {reservation.venue?.address || reservation.address || "—"}</p>
          <p><strong>Date:</strong> {formatDate(reservation.date)}</p>
          <p><strong>Status:</strong> {reservation.status || "Ongoing"}</p>
          <p><strong>Pack Price:</strong> PHP {reservation.packPrice || reservation.totalAmount || "0.00"}</p>
          <p><strong>Paid Amount:</strong> PHP {reservation.paidAmount || "0.00"}</p>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
          >
            Download PDF
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default OngoingDetailModal;
