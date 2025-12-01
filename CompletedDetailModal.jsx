import React from "react";

const CompletedDetailModal = ({ reservation, onClose }) => {
  if (!reservation) return null;

  const {
    userEmail,
    eventType,
    occasions,
    date,
    packName,
    foods,
    venue,
    status,
  } = reservation;

  const event =
    Array.isArray(occasions) && occasions.length > 0
      ? occasions.join(", ")
      : eventType || "—";

  const venueInfo = venue?.address || venue?.name || "—";

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          Reservation Details
        </h2>

        <div className="space-y-2 text-gray-700">
          <p><strong>Email:</strong> {userEmail || "—"}</p>
          <p><strong>Event:</strong> {event}</p>
          <p><strong>Date:</strong> {date?.toDate ? date.toDate().toLocaleString() : String(date)}</p>
          <p><strong>Package:</strong> {packName || "—"}</p>
          <p><strong>Foods:</strong> {Array.isArray(foods) ? foods.join(", ") : "—"}</p>
          <p><strong>Venue:</strong> {venueInfo}</p>
          <p><strong>Status:</strong> {status || "Completed"}</p>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompletedDetailModal;
