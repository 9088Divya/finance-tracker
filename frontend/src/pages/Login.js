import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import toast from "react-hot-toast";

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      localStorage.setItem("fintrack_token", data.token);
      localStorage.setItem("fintrack_user", JSON.stringify(data.user));
      onLogin(data.user);
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Ambient BG */}
      <div style={styles.bg1} />
      <div style={styles.bg2} />

      <div style={styles.container}>
        {/* Left panel */}
        <div style={styles.leftPanel}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>◈</span>
            <span style={styles.logoText}>FinTrack</span>
          </div>
          <h1 style={styles.heroTitle}>Take control of<br />your finances.</h1>
          <p style={styles.heroSub}>
            Track income, manage expenses, and hit your savings goals — all in one place.
          </p>
          <div style={styles.stats}>
            {[["₹2.4M+", "Tracked"], ["98%", "Accuracy"], ["10k+", "Users"]].map(([val, lbl]) => (
              <div key={lbl} style={styles.statItem}>
                <span style={styles.statVal}>{val}</span>
                <span style={styles.statLbl}>{lbl}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div style={styles.rightPanel}>
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Sign In</h2>
            <p style={styles.cardSub}>Enter your credentials to continue</p>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  style={styles.input}
                  required
                  autoComplete="email"
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Password</label>
                <div style={styles.passWrap}>
                  <input
                    name="password"
                    type={showPass ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    style={{ ...styles.input, paddingRight: "44px" }}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    style={styles.eyeBtn}
                    onClick={() => setShowPass((p) => !p)}
                  >
                    {showPass ? "🙈" : "👁"}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} style={styles.submitBtn}>
                {loading ? (
                  <span style={styles.spinner}>⟳</span>
                ) : "Sign In →"}
              </button>
            </form>

            <p style={styles.switchText}>
              Don't have an account?{" "}
              <Link to="/register" style={styles.link}>Create one</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0a0a14",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    position: "relative",
    overflow: "hidden",
  },
  bg1: {
    position: "fixed",
    width: "600px",
    height: "600px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)",
    top: "-200px",
    left: "-200px",
    pointerEvents: "none",
  },
  bg2: {
    position: "fixed",
    width: "500px",
    height: "500px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(52,211,153,0.08) 0%, transparent 70%)",
    bottom: "-150px",
    right: "-100px",
    pointerEvents: "none",
  },
  container: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "60px",
    maxWidth: "960px",
    width: "100%",
    alignItems: "center",
    position: "relative",
    zIndex: 1,
  },
  leftPanel: { display: "flex", flexDirection: "column", gap: "24px" },
  logo: { display: "flex", alignItems: "center", gap: "10px" },
  logoIcon: { fontSize: "28px", color: "#a78bfa", filter: "drop-shadow(0 0 10px #a78bfa)" },
  logoText: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: "22px",
    color: "#fff",
    letterSpacing: "-0.5px",
  },
  heroTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: "42px",
    color: "#fff",
    lineHeight: 1.15,
    margin: 0,
    letterSpacing: "-1px",
  },
  heroSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "16px",
    color: "rgba(255,255,255,0.45)",
    lineHeight: 1.7,
    margin: 0,
  },
  stats: { display: "flex", gap: "32px" },
  statItem: { display: "flex", flexDirection: "column", gap: "2px" },
  statVal: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "22px",
    color: "#a78bfa",
  },
  statLbl: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "12px",
    color: "rgba(255,255,255,0.35)",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  rightPanel: {},
  card: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "24px",
    padding: "40px",
    backdropFilter: "blur(20px)",
    boxShadow: "0 32px 64px rgba(0,0,0,0.4)",
  },
  cardTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "26px",
    color: "#fff",
    margin: "0 0 6px",
    letterSpacing: "-0.5px",
  },
  cardSub: {
    fontFamily: "'DM Sans', sans-serif",
    color: "rgba(255,255,255,0.35)",
    fontSize: "14px",
    margin: "0 0 32px",
  },
  form: { display: "flex", flexDirection: "column", gap: "18px" },
  field: { display: "flex", flexDirection: "column", gap: "8px" },
  label: {
    fontSize: "12px",
    fontWeight: 600,
    color: "rgba(255,255,255,0.45)",
    fontFamily: "'DM Sans', sans-serif",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
  },
  input: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px",
    padding: "13px 16px",
    color: "#fff",
    fontSize: "15px",
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  passWrap: { position: "relative" },
  eyeBtn: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
    padding: "4px",
  },
  submitBtn: {
    marginTop: "8px",
    padding: "14px",
    background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
    border: "none",
    borderRadius: "12px",
    color: "#fff",
    cursor: "pointer",
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "16px",
    boxShadow: "0 8px 24px rgba(124,58,237,0.4)",
    transition: "transform 0.1s, box-shadow 0.2s",
    letterSpacing: "0.3px",
  },
  spinner: {
    display: "inline-block",
    animation: "spin 0.8s linear infinite",
  },
  switchText: {
    marginTop: "20px",
    textAlign: "center",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "14px",
    color: "rgba(255,255,255,0.35)",
  },
  link: {
    color: "#a78bfa",
    textDecoration: "none",
    fontWeight: 600,
  },
};

export default Login;
