import React, { useState, useEffect, useCallback } from "react";
import { budgetAPI } from "../services/api";
import toast from "react-hot-toast";
import { CategoryBar } from "../components/Chart";
import { transactionAPI } from "../services/api";

const EXPENSE_CATEGORIES = [
  "Food", "Transport", "Shopping", "Entertainment",
  "Bills", "Healthcare", "Education", "Travel", "Other Expense",
];

const CATEGORY_ICONS = {
  Food: "🍜", Transport: "🚗", Shopping: "🛍️", Entertainment: "🎮",
  Bills: "📄", Healthcare: "🏥", Education: "📚", Travel: "✈️", "Other Expense": "💸",
};

const fmt = (n) => `₹${(n || 0).toLocaleString("en-IN")}`;

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ category: "Food", limit: "" });
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState(null);

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, sRes] = await Promise.all([
        budgetAPI.getAll({ month, year }),
        transactionAPI.getSummary(),
      ]);
      setBudgets(bRes.data.budgets);
      setSummary(sRes.data);
    } catch {
      toast.error("Failed to load budgets.");
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.limit || parseFloat(form.limit) <= 0) {
      toast.error("Enter a valid budget amount.");
      return;
    }
    setSaving(true);
    try {
      await budgetAPI.set({ ...form, month, year });
      toast.success("Budget saved!");
      fetchData();
      setForm((p) => ({ ...p, limit: "" }));
    } catch {
      toast.error("Failed to save budget.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await budgetAPI.delete(id);
      toast.success("Budget removed.");
      fetchData();
    } catch {
      toast.error("Delete failed.");
    }
  };

  const totalBudget = budgets.reduce((a, b) => a + b.limit, 0);
  const totalSpent = budgets.reduce((a, b) => a + b.spent, 0);
  const overBudget = budgets.filter((b) => b.spent > b.limit);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Budgets</h1>
          <p style={styles.sub}>
            {now.toLocaleDateString("en-IN", { month: "long", year: "numeric" })} · {budgets.length} categories tracked
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div style={styles.overviewGrid}>
        {[
          { label: "Total Budget", value: fmt(totalBudget), color: "#a78bfa", icon: "◎" },
          { label: "Total Spent", value: fmt(totalSpent), color: "#f87171", icon: "↓" },
          { label: "Remaining", value: fmt(totalBudget - totalSpent), color: "#34d399", icon: "✓" },
          { label: "Over Budget", value: `${overBudget.length} categories`, color: overBudget.length > 0 ? "#fbbf24" : "#34d399", icon: "⚠" },
        ].map(({ label, value, color, icon }) => (
          <div key={label} style={{ ...styles.overviewCard, borderColor: color + "22" }}>
            <span style={{ ...styles.oIcon, color, background: color + "18" }}>{icon}</span>
            <div>
              <p style={styles.oLabel}>{label}</p>
              <p style={{ ...styles.oValue, color }}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={styles.mainGrid}>
        {/* Left: Budget List */}
        <div>
          {/* Set Budget Form */}
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>Set Budget</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                style={styles.select}
              >
                {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input
                type="number"
                placeholder="Budget limit (₹)"
                value={form.limit}
                onChange={(e) => setForm((p) => ({ ...p, limit: e.target.value }))}
                style={styles.input}
                min="1"
              />
              <button type="submit" disabled={saving} style={styles.saveBtn}>
                {saving ? "Saving..." : "Set →"}
              </button>
            </form>
          </div>

          {/* Budget Progress Bars */}
          <div style={styles.budgetList}>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} style={styles.skeleton} />
              ))
            ) : budgets.length === 0 ? (
              <div style={styles.empty}>
                <p style={styles.emptyText}>No budgets set yet</p>
                <p style={styles.emptySubtext}>Set a budget for each category above</p>
              </div>
            ) : (
              budgets.map((b) => {
                const over = b.spent > b.limit;
                const pct = Math.min(100, b.percentage);
                const color = pct >= 90 ? "#f87171" : pct >= 70 ? "#fbbf24" : "#34d399";

                return (
                  <div key={b._id} style={styles.budgetItem}>
                    <div style={styles.budgetTop}>
                      <div style={styles.budgetLeft}>
                        <span style={styles.catIcon}>{CATEGORY_ICONS[b.category] || "💳"}</span>
                        <div>
                          <p style={styles.catName}>{b.category}</p>
                          <p style={styles.catMeta}>{fmt(b.spent)} of {fmt(b.limit)}</p>
                        </div>
                      </div>
                      <div style={styles.budgetRight}>
                        <span style={{ ...styles.pctBadge, color, background: color + "18" }}>
                          {over ? "⚠ Over" : `${pct}%`}
                        </span>
                        <button onClick={() => handleDelete(b._id)} style={styles.delBtn}>✕</button>
                      </div>
                    </div>

                    <div style={styles.barBg}>
                      <div style={{
                        ...styles.barFill,
                        width: `${pct}%`,
                        background: over
                          ? "linear-gradient(90deg, #dc2626, #f87171)"
                          : `linear-gradient(90deg, ${color}88, ${color})`,
                        boxShadow: `0 0 8px ${color}44`,
                      }} />
                    </div>

                    <div style={styles.budgetFooter}>
                      <span style={styles.footerTxt}>
                        {over ? `${fmt(b.spent - b.limit)} over budget` : `${fmt(b.remaining)} left`}
                      </span>
                      <span style={{ ...styles.footerTxt, color }}>
                        {pct}% used
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Chart */}
        <div style={styles.right}>
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Spending by Category</h3>
            <p style={styles.chartSub}>This month's distribution</p>
            <CategoryBar categoryBreakdown={summary?.categoryBreakdown} />
          </div>

          {overBudget.length > 0 && (
            <div style={styles.alertCard}>
              <h3 style={styles.alertTitle}>⚠ Budget Alerts</h3>
              {overBudget.map((b) => (
                <div key={b._id} style={styles.alertItem}>
                  <span style={styles.alertCat}>{CATEGORY_ICONS[b.category]} {b.category}</span>
                  <span style={styles.alertAmt}>+{fmt(b.spent - b.limit)} over</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { maxWidth: "1280px", margin: "0 auto", padding: "32px 24px" },
  header: { marginBottom: "24px" },
  title: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "30px", color: "#fff", margin: "0 0 4px", letterSpacing: "-0.8px" },
  sub: { fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.35)", fontSize: "14px", margin: 0 },
  overviewGrid: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "14px", marginBottom: "28px" },
  overviewCard: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "16px",
    padding: "18px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  oIcon: { width: "42px", height: "42px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 },
  oLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "rgba(255,255,255,0.35)", margin: "0 0 3px", textTransform: "uppercase", letterSpacing: "0.5px" },
  oValue: { fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 },
  mainGrid: { display: "grid", gridTemplateColumns: "1fr 360px", gap: "24px", alignItems: "start" },
  formCard: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "18px",
    padding: "22px",
    marginBottom: "16px",
  },
  formTitle: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "16px", color: "#fff", margin: "0 0 16px" },
  form: { display: "flex", gap: "10px", flexWrap: "wrap" },
  select: {
    flex: 1,
    minWidth: "150px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "10px",
    padding: "10px 12px",
    color: "#fff",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "13px",
    outline: "none",
    colorScheme: "dark",
  },
  input: {
    flex: 1,
    minWidth: "120px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "10px",
    padding: "10px 12px",
    color: "#fff",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "13px",
    outline: "none",
  },
  saveBtn: {
    padding: "10px 22px",
    background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
    border: "none",
    borderRadius: "10px",
    color: "#fff",
    cursor: "pointer",
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "14px",
  },
  budgetList: { display: "flex", flexDirection: "column", gap: "12px" },
  skeleton: { height: "100px", borderRadius: "16px", background: "rgba(255,255,255,0.04)" },
  empty: { textAlign: "center", padding: "48px", background: "rgba(255,255,255,0.02)", borderRadius: "16px", border: "1px dashed rgba(255,255,255,0.07)" },
  emptyText: { fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.4)", fontSize: "16px", margin: "0 0 4px" },
  emptySubtext: { fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.2)", fontSize: "13px", margin: 0 },
  budgetItem: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "16px",
    padding: "18px",
  },
  budgetTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" },
  budgetLeft: { display: "flex", alignItems: "center", gap: "12px" },
  catIcon: { fontSize: "24px" },
  catName: { fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: "14px", color: "#fff", margin: "0 0 2px" },
  catMeta: { fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "rgba(255,255,255,0.3)", margin: 0 },
  budgetRight: { display: "flex", alignItems: "center", gap: "8px" },
  pctBadge: { padding: "3px 10px", borderRadius: "8px", fontSize: "12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 },
  delBtn: { width: "26px", height: "26px", background: "rgba(248,113,113,0.08)", border: "none", borderRadius: "7px", color: "#f87171", cursor: "pointer", fontSize: "11px" },
  barBg: { height: "8px", background: "rgba(255,255,255,0.06)", borderRadius: "4px", overflow: "hidden", marginBottom: "8px" },
  barFill: { height: "100%", borderRadius: "4px", transition: "width 0.6s ease" },
  budgetFooter: { display: "flex", justifyContent: "space-between" },
  footerTxt: { fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "rgba(255,255,255,0.3)" },
  right: { display: "flex", flexDirection: "column", gap: "16px" },
  chartCard: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px", padding: "22px" },
  chartTitle: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "15px", color: "#fff", margin: "0 0 4px" },
  chartSub: { fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "rgba(255,255,255,0.3)", margin: "0 0 16px" },
  alertCard: { background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: "16px", padding: "18px" },
  alertTitle: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "15px", color: "#fbbf24", margin: "0 0 12px" },
  alertItem: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" },
  alertCat: { fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "rgba(255,255,255,0.7)" },
  alertAmt: { fontFamily: "'Syne', sans-serif", fontSize: "13px", fontWeight: 700, color: "#f87171" },
};

export default Budgets;
