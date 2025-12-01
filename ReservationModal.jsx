import { useState, useEffect } from "react";
import {
  doc,
  updateDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

export default function ReservationModal({ reservation, onClose, onSave }) {
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (reservation) {
      setFormData({
        ...reservation,
        occasions: Array.isArray(reservation.occasions)
          ? reservation.occasions[0]
          : reservation.occasions || "",
      });
    }
  }, [reservation]);

  if (!reservation) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const dataToSave = {
        ...formData,
        occasions: [formData.occasions],
        updatedAt: serverTimestamp(),
      };

      if (reservation.id) {
        // Update existing reservation
        const ref = doc(db, "reservations", reservation.id);
        await updateDoc(ref, dataToSave);
      } else {
        // Create new reservation
        await addDoc(collection(db, "reservations"), {
          ...dataToSave,
          createdAt: serverTimestamp(),
        });
      }

      onSave();
      onClose();
    } catch (error) {
      console.error("Error saving reservation:", error);
      alert("Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className="bg-white p-6 rounded-2xl w-[500px] shadow-lg">
        <h2 className="text-xl font-semibold mb-4">
          {reservation.id ? "Edit Reservation" : "Add Reservation"}
        </h2>

        <div className="flex flex-col gap-3">
          <label htmlFor="status" className="font-medium">
            Status:
            <select
              id="status"
              name="status"
              value={formData.status || ""}
              onChange={handleChange}
              className="border p-2 rounded w-full"
            >
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
            </select>
          </label>

          <label htmlFor="packName" className="font-medium">
            Pack Name:
            <input
              id="packName"
              type="text"
              name="packName"
              value={formData.packName || ""}
              onChange={handleChange}
              className="border p-2 rounded w-full"
            />
          </label>

          <label htmlFor="occasions" className="font-medium">
            Occasion:
            <select
              id="occasions"
              name="occasions"
              value={formData.occasions || ""}
              onChange={handleChange}
              className="border p-2 rounded w-full"
            >
              <option value="">Select Occasion</option>
              <option value="Wedding">Wedding</option>
              <option value="Birthday">Birthday</option>
              <option value="Christening">Christening</option>
              <option value="Corporate">Corporate</option>
              <option value="Kiddie Party">Kiddie Party</option>
              <option value="Debut">Debut</option>
              <option value="Anniversary">Anniversary</option>
            </select>
          </label>

          <label htmlFor="date" className="font-medium">
            Date:
            <input
              id="date"
              type="date"
              name="date"
              value={
                formData.date?.seconds
                  ? new Date(formData.date.seconds * 1000)
                      .toISOString()
                      .split("T")[0]
                  : formData.date || ""
              }
              onChange={handleChange}
              className="border p-2 rounded w-full"
            />
          </label>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
