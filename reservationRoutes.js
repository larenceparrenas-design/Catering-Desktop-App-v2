export const getReservations = async () => {
  try {
    const response = await fetch("/src/data/reservations.json");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching reservations:", error);
    return [];
  }
};

export const addReservation = async (newReservation) => {
  console.log("Mock saving reservation:", newReservation);
  // This just simulates saving — later this will connect to MongoDB
  return { success: true, message: "Reservation saved (mock)" };
};
