import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit as limitFn,
} from "firebase/firestore";
import { db } from "../firebase";

export default function useReservations(options = {}) {
  const {
    whereField,
    whereValue,
    orderByField = "createdAt",
    orderDir = "desc",
    userEmail,
    limit = null,
    refreshKey = 0, // 👈 triggers refetch when updated
  } = options;

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        let q = collection(db, "reservations");
        const conditions = [];

        if (whereField && whereValue) {
          conditions.push(where(whereField, "==", whereValue));
        }

        if (userEmail) {
          conditions.push(where("userEmail", "==", userEmail));
        }

        if (orderByField) {
          conditions.push(orderBy(orderByField, orderDir));
        }

        if (conditions.length > 0) q = query(q, ...conditions);
        if (limit) q = query(q, limitFn(limit));

        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setReservations(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching reservations:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, [whereField, whereValue, userEmail, orderByField, orderDir, limit, refreshKey]);

  return { reservations, loading, error };
}
