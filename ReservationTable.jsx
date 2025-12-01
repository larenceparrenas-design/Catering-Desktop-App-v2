import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import ReservationDetailModal from "./ReservationDetailModal";

export default function ReservationTable() {
  const [reservations, setReservations] = useState([]);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "reservations"));
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // Sort by date (handle both Firestore Timestamp and string)
        const sortedData = data.sort((a, b) => {
          const aDate =
            a.date?.seconds
              ? new Date(a.date.seconds * 1000)
              : new Date(a.date || 0);
          const bDate =
            b.date?.seconds
              ? new Date(b.date.seconds * 1000)
              : new Date(b.date || 0);
          return bDate - aDate;
        });

        setReservations(sortedData);
      } catch (error) {
        console.error("Error fetching reservations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, []);

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500 font-medium">
        Loading reservations...
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4 text-gray-800">Reservations</h1>

      {reservations.length === 0 ? (
        <p className="text-gray-600 text-center mt-6">No reservations found.</p>
      ) : (
        <div className="overflow-x-auto shadow-sm rounded-lg">
          <table className="w-full border-collapse border border-gray-200 text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="py-2 px-3 border text-center">Date</th>
                <th className="py-2 px-3 border text-center">Package</th>
                <th className="py-2 px-3 border text-center">Status</th>
                <th className="py-2 px-3 border text-right">Total</th>
                <th className="py-2 px-3 border text-center">Venue</th>
                <th className="py-2 px-3 border text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {reservations.map((r) => {
                const formattedDate = r.date?.seconds
                  ? new Date(r.date.seconds * 1000).toLocaleDateString()
                  : r.date
                  ? new Date(r.date).toLocaleDateString()
                  : "Not set";

                const total =
                  Number(
                    r.packPrice?.replace(/[^\d]/g, "") || r.totalAmount || 0
                  ) || 0;

                return (
                  <tr
                    key={r.id}
                    className="border-t hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-2 px-3 text-center">{formattedDate}</td>
                    <td className="py-2 px-3 text-center">
                      {r.packName || r.pack?.name || "—"}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          r.status === "confirmed"
                            ? "bg-green-100 text-green-700"
                            : r.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {r.status || "N/A"}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right">
                      ₱{total.toLocaleString()}
                    </td>
                    <td className="py-2 px-3 text-center">
                      {r.venue?.address || "—"}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        className="bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-all"
                        onClick={() => setSelectedReservation(r)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedReservation && (
        <ReservationDetailModal
          reservation={selectedReservation}
          onClose={() => setSelectedReservation(null)}
        />
      )}
    </div>
  );
}
