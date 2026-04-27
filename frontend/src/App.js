import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import "./index.css";

const ProtectedRoute = ({ user, children }) => {
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("fintrack_user");
    const token = localStorage.getItem("fintrack_token");
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("fintrack_user");
        localStorage.removeItem("fintrack_token");
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => setUser(userData);

  const handleLogout = () => {
    localStorage.removeItem("fintrack_token");
    localStorage.removeItem("fintrack_user");
    setUser(null);
  };

  if (loading) {
    return (
      <div style={splashStyle}>
        <div style={splashInner}>
          <span style={splashIcon}>◈</span>
          <span style={splashText}>FinTrack</span>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(20,20,35,0.95)",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.1)",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "14px",
            backdropFilter: "blur(10px)",
          },
          success: { iconTheme: { primary: "#34d399", secondary: "#0a0a14" } },
          error: { iconTheme: { primary: "#f87171", secondary: "#0a0a14" } },
        }}
      />

      {user && <Navbar user={user} onLogout={handleLogout} />}

      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register onLogin={handleLogin} />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <Dashboard user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions"
          element={
            <ProtectedRoute user={user}>
              <Transactions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/budgets"
          element={
            <ProtectedRoute user={user}>
              <Budgets />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}

const splashStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#0a0a14",
};
const splashInner = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  animation: "fadeIn 0.5s ease",
};
const splashIcon = {
  fontSize: "32px",
  color: "#a78bfa",
  filter: "drop-shadow(0 0 16px #a78bfa)",
  animation: "pulse 2s infinite",
};
const splashText = {
  fontFamily: "'Syne', sans-serif",
  fontWeight: 800,
  fontSize: "28px",
  color: "#fff",
  letterSpacing: "-0.5px",
};

export default App;
