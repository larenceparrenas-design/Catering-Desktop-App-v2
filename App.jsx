import React, { useEffect, useState } from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Reservations from "./pages/Reservations";
import Login from "./pages/Login";

import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// ⭐ Import background image from src/assets
import bg from "./assets/bg.png";

function App() {
  const [isAdmin, setIsAdmin] = useState(localStorage.getItem("isAdmin") === "true");
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user && user.email.toLowerCase() === "admin@admin.com") {
        localStorage.setItem("isAdmin", "true");
        setIsAdmin(true);
      } else {
        localStorage.removeItem("isAdmin");
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const handleLogout = () => {
    signOut(auth)
      .then(() => {
        localStorage.removeItem("isAdmin");
        setIsAdmin(false);
      })
      .catch((err) => console.error("Logout failed:", err));
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Checking authentication...</p>
      </div>
    );
  }

  return (
    <Router>
      {!isAdmin ? (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      ) : (
        <div className="flex">

          {/* Sidebar */}
          <Sidebar onLogout={handleLogout} />

          {/* Main Content with Background */}
          <div
            style={{
              marginLeft: "240px",
              minHeight: "100vh",
              flex: 1,
              display: "flex",
              flexDirection: "column",

              // ⭐ Background image from src/assets
              backgroundImage: `url(${bg})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          >
            <main style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/reservations" element={<Reservations isAdmin={true} />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </main>
          </div>

        </div>
      )}

      <ToastContainer position="top-right" autoClose={3000} />
    </Router>
  );
}

export default App;
