import React from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

const Sidebar = ({ onLogout }) => {
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", icon: "🏠", path: "/" },
    { name: "Reservations", icon: "📅", path: "/reservations" }
  ];

  return (
    <div style={styles.sidebarWrapper}>
      <div style={styles.sidebar}>
        
        {/* Header */}
        <div style={styles.header}>
          <img src={logo} alt="Logo" style={styles.logo} />
          <h2 style={styles.title}>Ezekiel Ezaiah</h2>
          <h4 style={styles.subtitle}>Admin Panel</h4>
        </div>

        {/* Menu */}
        <ul style={styles.menu}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;

            return (
              <li
                key={item.name}
                style={{
                  ...styles.menuItem,
                  backgroundColor: isActive ? "rgba(91, 26, 26, 0.6)" : "transparent",
                  borderRadius: isActive ? "8px" : "0",
                  backdropFilter: "blur(6px)",
                }}
              >
                <Link to={item.path} style={styles.link}>
                  <span style={{ marginRight: "8px" }}>{item.icon}</span>
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Footer */}
        <div style={styles.footer}>
          <button onClick={onLogout} style={styles.logoutButton}>
            Log Out
          </button>
          <p style={styles.footerText}>© 2025 Ezekiel Ezaiah</p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  sidebarWrapper: {
    position: "fixed",
    top: 0,
    left: 0,
    bottom: 0,
    width: "240px",
    backgroundColor: "rgba(58, 13, 13, 0.85)", // 🔹 semi-transparent
    backdropFilter: "blur(8px)",               // 🔹 glassy effect
    boxShadow: "2px 0 10px rgba(0,0,0,0.2)",
    zIndex: 50,
  },
  sidebar: {
    color: "#f5d89c",
    height: "100%",
    padding: "24px 16px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  header: {
    marginBottom: "40px",
    textAlign: "center",
  },
  logo: {
    width: "80px",
    height: "80px",
    marginBottom: "12px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "2px solid #f5d89c",
  },
  title: {
    marginBottom: "4px",
    fontSize: "20px",
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 0,
    marginBottom: "30px",
    color: "#c7a75d",
    fontSize: "14px",
    fontWeight: "500",
  },
  menu: {
    listStyle: "none",
    padding: 0,
    margin: 0,
  },
  menuItem: {
    marginBottom: "15px",
    fontWeight: "500",
    transition: "background-color 0.3s",
  },
  link: {
    color: "#f5d89c",
    textDecoration: "none",
    display: "flex",
    alignItems: "center",
    padding: "10px 12px",
  },
  footer: {
    borderTop: "1px solid rgba(255,255,255,0.1)",
    paddingTop: "16px",
    textAlign: "center",
  },
  logoutButton: {
    width: "100%",
    backgroundColor: "rgba(227, 52, 47, 0.85)", // semi-transparent red
    color: "white",
    padding: "10px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    marginBottom: "10px",
    backdropFilter: "blur(4px)", // glassy effect
  },
  footerText: {
    fontSize: "12px",
    color: "#c7a75d",
  },
};

export default Sidebar;
