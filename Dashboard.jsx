import { useEffect, useState, useRef } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { db } from "../firebase";
import DashboardCard from "../components/DashboardCard";
import RecentReservations from "../components/RecentReservations";
import ReservationChart from "../components/ReservationChart";
import toast, { Toaster } from "react-hot-toast";

// ✅ IMPORT BACKGROUND IMAGE CORRECTLY
import bg2 from "../assets/bg2.png";

function Dashboard() {
  const [reservations, setReservations] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [popularOccasion, setPopularOccasion] = useState("N/A");
  const [availableYears, setAvailableYears] = useState([]);
  const [selectedYears, setSelectedYears] = useState([]);
  const prevReservations = useRef([]);

  const playNotificationSound = () => {
    const audio = new Audio(
      "https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
    );
    audio.volume = 0.6;
    audio.play().catch(() => {});
  };

  const safeConvert = (val) => {
    try {
      if (!val) return "—";
      if (typeof val.toDate === "function") return val.toDate().toLocaleString();
      if (val.seconds) return new Date(val.seconds * 1000).toLocaleString();
      if (val instanceof Date) return val.toLocaleString();
      return String(val);
    } catch {
      return "—";
    }
  };

  useEffect(() => {
    const q = query(collection(db, "reservations"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => {
        const res = doc.data();
        return {
          id: doc.id,
          ...res,
          date: safeConvert(res.date),
          createdAt: safeConvert(res.createdAt),
        };
      });

      // Notify only NEW reservations
      if (prevReservations.current.length > 0) {
        const prevIds = prevReservations.current.map((r) => r.id);
        const newOnes = data.filter((r) => !prevIds.includes(r.id));

        if (newOnes.length > 0) {
          toast.success(
            `🆕 New reservation: ${newOnes[0].occasions?.[0] || "New Booking"}`
          );
          playNotificationSound();
        }
      }

      prevReservations.current = data;
      setReservations(data);

      // Process reservations by month per year
      const reservationsByYear = {};
      const yearsSet = new Set();

      data.forEach((r) => {
        if (!r.date) return;
        const d = new Date(r.date);
        if (isNaN(d)) return;

        const year = d.getFullYear();
        const month = d.toLocaleString("default", { month: "short" });

        yearsSet.add(year);

        if (!reservationsByYear[year]) reservationsByYear[year] = {};
        reservationsByYear[year][month] =
          (reservationsByYear[year][month] || 0) + 1;
      });

      const yearsArray = Array.from(yearsSet).sort((a, b) => b - a);
      setAvailableYears(yearsArray);

      if (selectedYears.length === 0 && yearsArray.length > 0) {
        setSelectedYears([yearsArray[0]]);
      }

      const months = [
        "Jan","Feb","Mar","Apr","May","Jun",
        "Jul","Aug","Sep","Oct","Nov","Dec"
      ];

      const chartArray = months.map((m) => {
        const entry = { month: m };
        selectedYears.forEach((y) => {
          entry[y] = reservationsByYear[y]?.[m] || 0;
        });
        return entry;
      });

      setChartData(chartArray);

      // Popular Occasion
      const occCount = {};
      data.forEach((r) => {
        if (r.occasions?.length) {
          const occ = r.occasions[0];
          occCount[occ] = (occCount[occ] || 0) + 1;
        }
      });

      const popular =
        Object.keys(occCount).length > 0
          ? Object.entries(occCount).sort((a, b) => b[1] - a[1])[0][0]
          : "N/A";
      setPopularOccasion(popular);

      // Total Revenue (Completed)
      const revenueTotal = data
        .filter((r) => r.status?.toLowerCase() === "completed")
        .reduce((sum, r) => {
          const clean = Number(
            String(r.totalAmount || r.packPrice).replace(/[₱,]/g, "")
          );
          return sum + (isNaN(clean) ? 0 : clean);
        }, 0);

      setTotalRevenue(revenueTotal);
    });

    return () => unsubscribe();
  }, [selectedYears]);

  const toggleYear = (year) => {
    setSelectedYears((prev) =>
      prev.includes(year) ? prev.filter((y) => y !== year) : [...prev, year]
    );
  };

  return (
          <div
          className="min-h-screen p-6 relative overflow-hidden rounded-xl"
          style={{
            backgroundImage: `url(${bg2})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>

      <div className="relative z-10">
        <Toaster position="top-right" />

        <h2 className="text-4xl font-bold mb-6 text-white drop-shadow-lg">
          Dashboard
        </h2>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
          <DashboardCard
            title="Total Reservations"
            value={reservations.length}
            icon="📅"
            bgColor="bg-yellow-200/70"
            textColor="text-yellow-800"
          />
          <DashboardCard
            title="Total Revenue"
            value={`₱${totalRevenue.toLocaleString()}`}
            icon="💰"
            bgColor="bg-green-200/70"
            textColor="text-green-900"
          />
          <DashboardCard
            title="Popular Occasion"
            value={popularOccasion}
            icon="🎉"
            bgColor="bg-purple-200/70"
            textColor="text-purple-900"
          />
        </div>

        {/* Year Filter */}
        <div className="flex gap-3 mb-4 flex-wrap">
          {availableYears.map((year) => (
            <button
              key={year}
              onClick={() => toggleYear(year)}
              className={`px-4 py-2 rounded-md font-semibold transition-all ${
                selectedYears.includes(year)
                  ? "bg-amber-500 text-white shadow"
                  : "bg-white/80 text-gray-800 border hover:bg-gray-100"
              }`}
            >
              {year}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="bg-white/60 backdrop-blur-xs rounded-xl shadow p-6 mb-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            📊 Monthly Reservations
          </h3>
          <ReservationChart data={chartData} />
        </div>

        {/* Recent Reservations */}
        <div className="bg-white/60 backdrop-blur-xs rounded-xl shadow p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            📝 Recent Reservations
          </h3>
          <RecentReservations
            reservations={reservations.map((r) => ({
              ...r,
              date: safeConvert(r.date),
              createdAt: safeConvert(r.createdAt),
            }))}
          />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
