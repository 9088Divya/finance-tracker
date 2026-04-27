import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  const navLinks = [
    { to: "/dashboard", label: "Dashboard", icon: "◈" },
    { to: "/transactions", label: "Transactions", icon: "⟳" },
    { to: "/budgets", label: "Budgets", icon: "◎" },
  ];

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Logo */}
        <Link to="/dashboard" style={styles.logo}>
          <span style={styles.logoIcon}>◈</span>
          <span style={styles.logoText}>FinTrack</span>
        </Link>

        {/* Desktop Links */}
        <div style={styles.links}>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                ...styles.link,
                ...(location.pathname === link.to ? styles.linkActive : {}),
              }}
            >
              <span style={styles.linkIcon}>{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </div>

        {/* User Area */}
        <div style={styles.userArea}>
          <div style={styles.avatar}>{initials}</div>
          <div style={styles.userInfo}>
            <span style={styles.userName}>{user?.name || "User"}</span>
            <button onClick={handleLogout} style={styles.logoutBtn}>
              Sign Out
            </button>
          </div>
        </div>

        {/* Mobile Hamburger */}
        <button
          style={styles.hamburger}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              style={styles.mobileLink}
              onClick={() => setMenuOpen(false)}
            >
              {link.icon} {link.label}
            </Link>
          ))}
          <button onClick={handleLogout} style={styles.mobileLogout}>
            Sign Out
          </button>
        </div>
      )}
    </nav>
  );
};

const styles = {
  nav: {
    position: "sticky",
    top: 0,
    zIndex: 100,
    background: "rgba(10, 10, 20, 0.85)",
    backdropFilter: "blur(20px)",
    borderBottom: "1px solid rgba(139, 92, 246, 0.15)",
    boxShadow: "0 4px 30px rgba(0,0,0,0.4)",
  },
  inner: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "0 24px",
    height: "64px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "24px",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    textDecoration: "none",
    flexShrink: 0,
  },
  logoIcon: {
    fontSize: "24px",
    color: "#a78bfa",
    filter: "drop-shadow(0 0 8px #a78bfa)",
  },
  logoText: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: "20px",
    color: "#fff",
    letterSpacing: "-0.5px",
  },
  links: {
    display: "flex",
    gap: "4px",
    flex: 1,
    justifyContent: "center",
  },
  link: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    borderRadius: "10px",
    textDecoration: "none",
    color: "rgba(255,255,255,0.55)",
    fontSize: "14px",
    fontWeight: "500",
    transition: "all 0.2s",
    fontFamily: "'DM Sans', sans-serif",
  },
  linkActive: {
    color: "#a78bfa",
    background: "rgba(167, 139, 250, 0.1)",
  },
  linkIcon: { fontSize: "16px" },
  userArea: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexShrink: 0,
  },
  avatar: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #a78bfa, #6d28d9)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: "13px",
    color: "#fff",
    fontFamily: "'Syne', sans-serif",
    boxShadow: "0 0 14px rgba(167,139,250,0.4)",
  },
  userInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  userName: {
    fontSize: "13px",
    fontWeight: 600,
    color: "#fff",
    fontFamily: "'DM Sans', sans-serif",
  },
  logoutBtn: {
    background: "none",
    border: "none",
    color: "rgba(255,255,255,0.35)",
    fontSize: "11px",
    cursor: "pointer",
    padding: 0,
    fontFamily: "'DM Sans', sans-serif",
    textAlign: "left",
  },
  hamburger: {
    display: "none",
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: "20px",
    cursor: "pointer",
  },
  mobileMenu: {
    display: "flex",
    flexDirection: "column",
    padding: "12px 24px",
    gap: "8px",
    borderTop: "1px solid rgba(255,255,255,0.06)",
  },
  mobileLink: {
    color: "rgba(255,255,255,0.7)",
    textDecoration: "none",
    padding: "10px",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "15px",
  },
  mobileLogout: {
    background: "none",
    border: "1px solid rgba(239,68,68,0.3)",
    borderRadius: "8px",
    color: "#f87171",
    padding: "10px",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    textAlign: "left",
    fontSize: "14px",
  },
};

export default Navbar;
