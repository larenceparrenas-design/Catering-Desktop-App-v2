import React from "react";

const statusColors = {
  Pending: "bg-amber-200 text-amber-800",
  Ongoing: "bg-blue-200 text-blue-800",
  Completed: "bg-green-200 text-green-800",
  Declined: "bg-red-200 text-red-800",
};

const RecentReservations = ({ reservations }) => {
  if (!reservations || reservations.length === 0)
    return <p className="text-center text-gray-600">No recent reservations.</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {reservations
        .slice()
        .sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))
        .slice(0,9)
        .map(r=>{
          const venue = r.venue?.address || "—";
          const pack = r.packName || "—";
          const foods = Array.isArray(r.foods)?r.foods.join(", "):"—";
          const event = Array.isArray(r.occasions)?r.occasions.join(", "):"—";

          return (
            <div key={r.id} className="bg- p-6 rounded-xl shadow hover:shadow-lg transition-all relative">
              <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold ${statusColors[r.status] || "bg-gray-200 text-gray-800"}`}>
                {r.status}
              </span>
              <h3 className="text-lg font-bold mb-2">{event}</h3>
              <p className="text-black-700 mb-1"><strong>Date:</strong> {r.date}</p>
              <p className="text-black-700 mb-1"><strong>Pack:</strong> {pack}</p>
              <p className="text-black-700 mb-1"><strong>Foods:</strong> {foods}</p>
              <p className="text-black-700 mb-1"><strong>Venue:</strong> {venue}</p>
              <p className="text-black-800 font-semibold mb-2"><strong>Total:</strong> ₱{(r.totalAmount||0).toLocaleString()}</p>
              <p className="text-black-500 text-sm">Created At: {r.createdAt}</p>
            </div>
          );
        })}
    </div>
  );
};

export default RecentReservations;
