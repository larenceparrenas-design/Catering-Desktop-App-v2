import React from "react";

const ReservationFilter = ({ filters, onFilterChange, onClearFilters }) => {
  return (
    <div className="bg-white p-4 rounded-2xl shadow mb-6 flex flex-col sm:flex-row sm:items-center gap-4 flex-wrap">
      {/* 🔍 Search Input */}
      <div className="flex-1">
        <label htmlFor="search" className="sr-only">Search</label>
        <input
          id="search"
          type="text"
          placeholder="Search by email or event..."
          value={filters.search || ""}
          onChange={(e) => onFilterChange("search", e.target.value)}
          className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* 🎉 Occasion Dropdown */}
      <div className="flex-1 sm:flex-none sm:w-1/4">
        <label htmlFor="occasion" className="sr-only">Occasion</label>
        <select
          id="occasion"
          value={filters.occasion || ""}
          onChange={(e) => onFilterChange("occasion", e.target.value)}
          className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="">All Event Types</option>
          <option value="Wedding">Wedding</option>
          <option value="Birthday">Birthday</option>
          <option value="Christening">Christening</option>
          <option value="Corporate">Corporate</option>
          <option value="Kiddie Party">Kiddie Party</option>
          <option value="Debut">Debut</option>
          <option value="Anniversary">Anniversary</option>
        </select>
      </div>

      {/* 🟢 Status Dropdown */}
      <div className="flex-1 sm:flex-none sm:w-1/4">
        <label htmlFor="status" className="sr-only">Status</label>
        <select
          id="status"
          value={filters.status || ""}
          onChange={(e) => onFilterChange("status", e.target.value)}
          className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* 🔄 Clear Filters */}
      {onClearFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-700 font-medium"
        >
          Clear
        </button>
      )}
    </div>
  );
};

export default ReservationFilter;
