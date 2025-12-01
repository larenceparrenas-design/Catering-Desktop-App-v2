import React from "react";

const DashboardCard = ({ title, value, icon, bgColor="bg-white", textColor="text-gray-800" }) => {
  return (
    <div className={`flex items-center justify-between p-6 rounded-xl shadow-md hover:shadow-xl transition-all ${bgColor}`}>
      <div>
        <p className="text-sm font-semibold text-gray-500">{title}</p>
        <h2 className={`text-2xl font-bold mt-2 ${textColor}`}>{value}</h2>
      </div>
      <div className={`text-4xl ml-4 flex items-center justify-center w-12 h-12 rounded-full ${bgColor} opacity-70`}>
        {icon}
      </div>
    </div>
  );
};

export default DashboardCard;
