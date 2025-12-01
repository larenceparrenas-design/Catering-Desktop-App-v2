import React, { useEffect, useState, useMemo, useRef } from "react";
import { collection, onSnapshot, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import { toast } from "react-toastify";
import ReservationDetailModal from "../components/ReservationDetailModal";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

// ✅ IMPORT WORKING BACKGROUND IMAGE
import bg2 from "../assets/bg2.png";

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

const statusColors = {
  Pending: "bg-amber-200 text-amber-800",
  Ongoing: "bg-blue-200 text-blue-800",
  Completed: "bg-green-200 text-green-800",
  Declined: "bg-red-200 text-red-800",
};

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [activeTab, setActiveTab] = useState("Pending");
  const [loading, setLoading] = useState(true);
  const [audio] = useState(() => new Audio("/notify.mp3"));
  const prevIds = useRef(new Set());

  // Firestore listener
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "reservations"), (snapshot) => {
      const newData = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const status = (d.status || "pending").toLowerCase();
        return {
          id: docSnap.id,
          ...d,
          status:
            status === "accepted" || status === "ongoing"
              ? "Ongoing"
              : status.charAt(0).toUpperCase() + status.slice(1),
        };
      });

      const currentIds = new Set(newData.map((r) => r.id));
      const newReservations = newData.filter((r) => !prevIds.current.has(r.id));
      if (newReservations.length > 0 && prevIds.current.size > 0) {
        audio.play().catch(() => {});
        toast.info("🔔 New reservation received!");
      }

      prevIds.current = currentIds;
      setReservations(newData);
      setLoading(false);
    });

    return () => unsub();
  }, [audio]);

  // Auto-delete declined reservations
  useEffect(() => {
    const interval = setInterval(async () => {
      const now = Date.now();
      const declined = reservations.filter((r) => r.status === "Declined" && r.declinedAt);

      for (const r of declined) {
        const tm =
          typeof r.declinedAt.toDate === "function"
            ? r.declinedAt.toDate().getTime()
            : new Date(r.declinedAt).getTime();

        if (now - tm >= 60_000) {
          try {
            await deleteDoc(doc(db, "reservations", r.id));
            setReservations((p) => p.filter((x) => x.id !== r.id));
            toast.info(`🗑️ Auto-deleted declined reservation for ${r.userEmail}`);
          } catch (err) {
            console.error("Auto-delete failed:", err);
          }
        }
      }
    }, 10_000);

    return () => clearInterval(interval);
  }, [reservations]);

  const updateStatus = async (r, newStatus, msg) => {
    try {
      const ref = doc(db, "reservations", r.id);
      const fbStatus = newStatus === "Ongoing" ? "accepted" : newStatus.toLowerCase();

      const data = {
        status: fbStatus,
        ...(newStatus === "Completed" && { completedAt: new Date() }),
        ...(newStatus === "Declined" && { declinedAt: new Date() }),
      };

      await updateDoc(ref, data);
      toast.success(msg);
    } catch (err) {
      console.error(err);
      toast.error("⚠️ Failed to update reservation.");
    }
  };

  const filtered = reservations.filter(
    (r) => (r.status?.toLowerCase() || "pending") === activeTab.toLowerCase()
  );

  const completed = reservations.filter((r) => r.status === "Completed");

  const totalRevenue = useMemo(() => {
    return completed.reduce((sum, r) => {
      const num = parseInt((r.totalAmount || "").toString().replace(/\D/g, "")) || 0;
      return sum + num;
    }, 0);
  }, [completed]);

  const monthlyRevenue = useMemo(() => {
    const map = {};
    completed.forEach((r) => {
      const d = typeof r.completedAt?.toDate === "function" ? r.completedAt.toDate() : new Date();
      const m = d.toLocaleString("default", { month: "short" });
      const price = parseInt((r.totalAmount || "").toString().replace(/\D/g, "")) || 0;
      map[m] = (map[m] || 0) + price;
    });
    return Object.entries(map).map(([month, revenue]) => ({ month, revenue }));
  }, [completed]);

  return (
        <div
        className="min-h-screen p-6 relative overflow-hidden rounded-xl"
        style={{
          backgroundImage: `url(${bg2})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
      <div className="absolute inset-0 bg-black/10 backdrop-blur-xs"></div>

      <div className="relative z-10">
        <h1 className="text-3xl font-bold mb-6 text-white drop-shadow-lg">
          Reservations Management
        </h1>

        {/* Tabs */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {["Pending", "Ongoing", "Completed", "Declined"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md font-semibold transition-all ${
                activeTab === tab
                  ? "bg-amber-500 text-white shadow-lg"
                  : "bg-white/80 text-gray-800 backdrop-blur-sm hover:bg-gray-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Revenue for Completed */}
        {activeTab === "Completed" && (
          <div className="flex flex-col lg:flex-row gap-6 mb-6">
            <div className="bg-green-100/90 backdrop-blur-sm border border-green-300 rounded-xl p-6 shadow-xl flex-1">
              <h2 className="text-xl font-semibold text-green-800 mb-2">💰 Total Revenue</h2>
              <p className="text-3xl font-bold text-green-900">
                ₱{totalRevenue.toLocaleString()}
              </p>
              <p className="text-sm text-green-700 mt-1">From completed reservations.</p>
            </div>

            <div className="bg-white/90 backdrop-blur-sm border rounded-xl shadow-xl flex-1 p-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">📊 Monthly Revenue</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v) => `₱${v.toLocaleString()}`} />
                  <Bar dataKey="revenue" fill="#16a34a" radius={6} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Reservation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading && <p className="text-center col-span-full text-white">Loading...</p>}

          {!loading && filtered.length === 0 && (
            <p className="text-center col-span-full text-white/90">
              No {activeTab.toLowerCase()} reservations.
            </p>
          )}

          {!loading &&
            filtered.map((r) => {
              const event = Array.isArray(r.occasions) ? r.occasions.join(", ") : "—";
              const venue = r.venue?.address || "—";
              const foods = Array.isArray(r.foods) ? r.foods.join(", ") : "—";

              return (
                <div
                  key={r.id}
                  className="bg-white/65 backdrop-blur-lg p-4 rounded-lg shadow-lg hover:shadow-xl transition-all relative flex flex-col justify-between border"
                >
                  <div>
                    <span
                      className={`absolute top-3 right-3 px-2 py-0.5 rounded-full text-xs font-semibold ${
                        statusColors[r.status] || "bg-gray-200 text-gray-800"
                      }`}
                    >
                      {r.status}
                    </span>

                    <h3 className="text-lg font-semibold mb-1">{event}</h3>

                    <p className="text-gray-700 text-sm mb-1">
                      <strong>Date:</strong> {formatDate(r.date)}
                    </p>
                    <p className="text-gray-700 text-sm mb-1">
                      <strong>Pack:</strong> {r.packName || "—"}
                    </p>
                    <p className="text-gray-700 text-sm mb-1">
                      <strong>Foods:</strong> {foods}
                    </p>
                    <p className="text-gray-700 text-sm mb-1">
                      <strong>Venue:</strong> {venue}
                    </p>
                    <p className="text-gray-800 font-semibold text-sm mb-2">
                      <strong>Total:</strong> ₱{(r.totalAmount || 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-1">
                    <button
                      onClick={() => setSelectedReservation(r)}
                      className="px-2 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                    >
                      View
                    </button>

                    {r.status === "Pending" && (
                      <>
                        <button
                          onClick={() => updateStatus(r, "Ongoing", "Reservation accepted!")}
                          className="px-2 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => updateStatus(r, "Declined", "Reservation declined")}
                          className="px-2 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {r.status === "Ongoing" && (
                      <>
                        <button
                          onClick={() =>
                            updateStatus(r, "Completed", "Reservation completed!")
                          }
                          className="px-2 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() =>
                            updateStatus(r, "Pending", "Moved back to Pending")
                          }
                          className="px-2 py-1 bg-yellow-500 text-white text-sm rounded hover:bg-yellow-600"
                        >
                          Move Back
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
        </div>

        {selectedReservation && (
          <ReservationDetailModal
            reservation={selectedReservation}
            onClose={() => setSelectedReservation(null)}
            onAction={(r, newStatus) =>
              updateStatus(r, newStatus, `Status updated to ${newStatus}`)
            }
          />
        )}
      </div>
    </div>
  );
};

export default Reservations;
