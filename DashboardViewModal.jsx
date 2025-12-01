import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const DashboardViewModal = ({ isOpen, onClose, reservation }) => {
  if (!isOpen || !reservation) return null;

  const {
    userEmail,
    date,
    timeLabel,
    occasions,
    packName,
    packPrice,
    status,
    foods,
    venue,
    addons,
    paidAmount,
  } = reservation;

  // 🔹 Handle Firestore Timestamp, JS Date, or string
  const toJsDate = (val) =>
    val && typeof val.toDate === "function"
      ? val.toDate()
      : val instanceof Date
      ? val
      : typeof val === "string"
      ? new Date(val)
      : null;

  const formattedDate = (() => {
    const d = toJsDate(date);
    return d && !isNaN(d)
      ? d.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "Not set";
  })();

  // 🔹 Convert ₱ values safely to number
  const numericPackPrice =
    packPrice && typeof packPrice === "string"
      ? Number(packPrice.replace(/[₱,]/g, "")) || 0
      : Number(packPrice) || 0;

  const numericPaid = Number(paidAmount || 0);
  const remainingPayment =
    numericPackPrice > 0 ? numericPackPrice - numericPaid : 0;

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 relative"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-xl"
            >
              ✕
            </button>

            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Reservation Details
            </h2>

            <div className="space-y-3 text-gray-700">
              <p>
                <strong>Customer Email:</strong> {userEmail || "N/A"}
              </p>
              <p>
                <strong>Event Type:</strong>{" "}
                {occasions?.length ? occasions.join(", ") : "N/A"}
              </p>
              <p>
                <strong>Date:</strong> {formattedDate}
              </p>
              <p>
                <strong>Time:</strong> {timeLabel || "Not specified"}
              </p>
              <p>
                <strong>Package:</strong> {packName || "N/A"} (
                {packPrice || "₱0"})
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusColor(
                    status
                  )}`}
                >
                  {status || "Pending"}
                </span>
              </p>

              {/* 💰 Payment Info */}
              {numericPackPrice > 0 && (
                <div className="border-t pt-3 mt-3">
                  <p>
                    <strong>Total Amount:</strong> ₱
                    {numericPackPrice.toLocaleString()}
                  </p>
                  {paidAmount && (
                    <p>
                      <strong>Down Payment:</strong> ₱
                      {numericPaid.toLocaleString()}
                    </p>
                  )}
                  <p>
                    <strong>Remaining Payment:</strong> ₱
                    {remainingPayment.toLocaleString()}
                  </p>
                </div>
              )}

              {/* 🍽️ Food Selection */}
              {foods?.length > 0 && (
                <div className="border-t pt-3 mt-3">
                  <strong>Food Selection:</strong>
                  <ul className="list-disc list-inside ml-3 text-sm">
                    {foods.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 🎁 Add-ons */}
              {addons?.length > 0 && (
                <div className="border-t pt-3 mt-3">
                  <strong>Add-ons:</strong>
                  <ul className="list-disc list-inside ml-3 text-sm">
                    {addons.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 📍 Venue */}
              {venue && (
                <div className="border-t pt-3 mt-3">
                  <strong>Venue:</strong>
                  <p>{venue.address || "N/A"}</p>
                  <p className="text-sm text-gray-600">
                    Contact: {venue.mobile || "N/A"}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DashboardViewModal;
