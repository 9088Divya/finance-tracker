import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import toast from "react-hot-toast";

const Register = ({ onLogin }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await authAPI.register({
        name: form.name,
        email: form.email,
        password: form.password,
      });
      localStorage.setItem("fintrack_token", data.token);
      localStorage.setItem("fintrack_user", JSON.stringify(data.user));
      onLogin(data.user);
      toast.success(`Welcome, ${data.user.name.split(" ")[0]}! 🎉`);
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const strength = form.password.length >= 10 ? "Strong" : form.password.length >= 6 ? "Medium" : form.password.length > 0 ? "Weak" : "";
  const strengthColor = strength === "Strong" ? "#34d399" : strength === "Medium" ? "#fbbf24" : "#f87171";

  return (
    <div style={styles.page}>
      <div style={styles.bg1} />
      <div style={styles.bg2} />

      <div style={styles.container}>
        <div style={styles.card}>
          <Link to="/login" style={styles.logoWrap}>
            <span style={styles.logoIcon}>◈</span>
            <span style={styles.logoText}>FinTrack</span>
          </Link>

          <h2 style={styles.title}>Create your account</h2>
          <p style={styles.sub}>Start managing your money smarter</p>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ganesh Kumar"
                style={styles.input}
                required
              />
            </div>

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
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Password
                {strength && (
                  <span style={{ color: strengthColor, marginLeft: "8px", fontSize: "11px", fontWeight: 600 }}>
                    · {strength}
                  </span>
                )}
              </label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min. 6 characters"
                style={styles.input}
                required
                minLength={6}
              />
              {form.password.length > 0 && (
                <div style={styles.strengthBar}>
                  <div style={{
                    ...styles.strengthFill,
                    width: strength === "Strong" ? "100%" : strength === "Medium" ? "60%" : "25%",
                    background: strengthColor,
                  }} />
                </div>
              )}
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Confirm Password</label>
              <input
                name="confirm"
                type="password"
                value={form.confirm}
                onChange={handleChange}
                placeholder="Repeat password"
                style={{
                  ...styles.input,
                  borderColor: form.confirm && form.confirm !== form.password
                    ? "rgba(248,113,113,0.4)"
                    : "rgba(255,255,255,0.1)",
                }}
                required
              />
            </div>

            <button type="submit" disabled={loading} style={styles.submitBtn}>
              {loading ? "Creating account..." : "Create Account →"}
            </button>
          </form>

          <p style={styles.switchText}>
            Already have an account?{" "}
            <Link to="/login" style={styles.link}>Sign in</Link>
          </p>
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
    background: "radial-gradient(circle, rgba(52,211,153,0.12) 0%, transparent 70%)",
    top: "-100px",
    right: "-200px",
    pointerEvents: "none",
  },
  bg2: {
    position: "fixed",
    width: "500px",
    height: "500px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)",
    bottom: "-150px",
    left: "-100px",
    pointerEvents: "none",
  },
  container: { width: "100%", maxWidth: "460px", position: "relative", zIndex: 1 },
  card: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "24px",
    padding: "40px",
    backdropFilter: "blur(20px)",
    boxShadow: "0 32px 64px rgba(0,0,0,0.4)",
  },
  logoWrap: { display: "flex", alignItems: "center", gap: "8px", textDecoration: "none", marginBottom: "28px" },
  logoIcon: { fontSize: "22px", color: "#a78bfa" },
  logoText: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "18px", color: "#fff" },
  title: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "24px", color: "#fff", margin: "0 0 6px", letterSpacing: "-0.5px" },
  sub: { fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.35)", fontSize: "14px", margin: "0 0 28px" },
  form: { display: "flex", flexDirection: "column", gap: "16px" },
  field: { display: "flex", flexDirection: "column", gap: "7px" },
  label: { fontSize: "12px", fontWeight: 600, color: "rgba(255,255,255,0.45)", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.6px" },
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
  strengthBar: {
    height: "3px",
    background: "rgba(255,255,255,0.06)",
    borderRadius: "2px",
    overflow: "hidden",
  },
  strengthFill: { height: "100%", borderRadius: "2px", transition: "width 0.3s, background 0.3s" },
  submitBtn: {
    marginTop: "8px",
    padding: "14px",
    background: "linear-gradient(135deg, #059669, #34d399)",
    border: "none",
    borderRadius: "12px",
    color: "#fff",
    cursor: "pointer",
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "15px",
    boxShadow: "0 8px 24px rgba(52,211,153,0.25)",
    letterSpacing: "0.3px",
  },
  switchText: { marginTop: "20px", textAlign: "center", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "rgba(255,255,255,0.35)" },
  link: { color: "#a78bfa", textDecoration: "none", fontWeight: 600 },
};

export default Register;
