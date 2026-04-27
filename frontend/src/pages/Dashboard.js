import React, { useState, useEffect, useCallback } from "react";
import { transactionAPI } from "../services/api";
import { TrendChart, CategoryDonut } from "../components/Chart";
import TransactionForm from "../components/TransactionForm";
import TransactionList from "../components/TransactionList";

const StatCard = ({ label, value, sub, color, icon }) => (
  <div style={{ ...cardStyles.card, borderColor: color + "22" }}>
    <div style={{ ...cardStyles.icon, background: color + "18", color }}>
      {icon}
    </div>
    <div>
      <p style={cardStyles.label}>{label}</p>
      <p style={{ ...cardStyles.value, color }}>{value}</p>
      {sub && <p style={cardStyles.sub}>{sub}</p>}
    </div>
  </div>
);

const cardStyles = {
  card: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "18px",
    padding: "22px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    backdropFilter: "blur(10px)",
    transition: "transform 0.2s",
  },
  icon: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    flexShrink: 0,
  },
  label: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "12px",
    color: "rgba(255,255,255,0.4)",
    margin: "0 0 4px",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
    fontWeight: 500,
  },
  value: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "22px",
    fontWeight: 700,
    margin: "0 0 2px",
    letterSpacing: "-0.5px",
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "11px",
    color: "rgba(255,255,255,0.3)",
    margin: 0,
  },
};

const fmt = (n) => `₹${(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;

const Dashboard = ({ user }) => {
  const [summary, setSummary] = useState(null);
  const [recentTx, setRecentTx] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [sumRes, txRes] = await Promise.all([
        transactionAPI.getSummary(),
        transactionAPI.getAll({ limit: 5, page: 1 }),
      ]);
      setSummary(sumRes.data);
      setRecentTx(txRes.data.transactions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const s = summary?.summary;
  const savingsRate = s?.monthlyIncome > 0
    ? Math.round((s.monthlySavings / s.monthlyIncome) * 100)
    : 0;

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.greeting}>
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
            <span style={styles.name}>{user?.name?.split(" ")[0] || "there"}</span> 👋
          </h1>
          <p style={styles.headerSub}>
            {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <div style={styles.badge}>
          <span style={styles.badgeDot} />
          Live
        </div>
      </div>

      {/* Stat Cards */}
      <div style={styles.statGrid}>
        <StatCard
          label="Total Balance"
          value={loading ? "—" : fmt(s?.balance)}
          sub="All time net"
          color="#a78bfa"
          icon="◈"
        />
        <StatCard
          label="Monthly Income"
          value={loading ? "—" : fmt(s?.monthlyIncome)}
          sub="This month"
          color="#34d399"
          icon="↑"
        />
        <StatCard
          label="Monthly Expense"
          value={loading ? "—" : fmt(s?.monthlyExpense)}
          sub="This month"
          color="#f87171"
          icon="↓"
        />
        <StatCard
          label="Savings Rate"
          value={loading ? "—" : `${savingsRate}%`}
          sub={`${fmt(s?.monthlySavings)} saved`}
          color="#fbbf24"
          icon="◎"
        />
      </div>

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* Add Transaction */}
        <div style={styles.left}>
          <TransactionForm onSuccess={fetchData} />

          {/* Recent Transactions */}
          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>Recent Transactions</h2>
              <a href="/transactions" style={styles.viewAll}>View all →</a>
            </div>
            <TransactionList
              transactions={recentTx}
              onRefresh={fetchData}
              loading={loading}
            />
          </div>
        </div>

        {/* Charts */}
        <div style={styles.right}>
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>6-Month Trend</h3>
            <TrendChart monthlyTrend={summary?.monthlyTrend} />
          </div>

          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Expense by Category</h3>
            <p style={styles.chartSub}>This month's breakdown</p>
            <CategoryDonut categoryBreakdown={summary?.categoryBreakdown} />
          </div>

          {/* Top Categories */}
          {summary?.categoryBreakdown?.length > 0 && (
            <div style={styles.chartCard}>
              <h3 style={styles.chartTitle}>Top Spending</h3>
              <div style={styles.topList}>
                {summary.categoryBreakdown.slice(0, 4).map((c, i) => {
                  const pct = s?.monthlyExpense > 0
                    ? Math.round((c.total / s.monthlyExpense) * 100)
                    : 0;
                  const colors = ["#a78bfa","#60a5fa","#34d399","#fbbf24"];
                  return (
                    <div key={c._id} style={styles.topItem}>
                      <div style={styles.topLeft}>
                        <span style={{ ...styles.topRank, color: colors[i] }}>#{i + 1}</span>
                        <span style={styles.topCat}>{c._id}</span>
                      </div>
                      <div style={styles.topRight}>
                        <span style={styles.topAmt}>{fmt(c.total)}</span>
                        <div style={styles.progBar}>
                          <div style={{ ...styles.progFill, width: `${pct}%`, background: colors[i] }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { maxWidth: "1280px", margin: "0 auto", padding: "32px 24px" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "28px",
  },
  greeting: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "28px",
    color: "#fff",
    margin: "0 0 4px",
    letterSpacing: "-0.5px",
  },
  name: { color: "#a78bfa" },
  headerSub: {
    fontFamily: "'DM Sans', sans-serif",
    color: "rgba(255,255,255,0.35)",
    fontSize: "14px",
    margin: 0,
  },
  badge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 14px",
    borderRadius: "20px",
    background: "rgba(52,211,153,0.1)",
    border: "1px solid rgba(52,211,153,0.2)",
    color: "#34d399",
    fontSize: "12px",
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 600,
  },
  badgeDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#34d399",
    animation: "pulse 2s infinite",
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "16px",
    marginBottom: "28px",
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 380px",
    gap: "24px",
    alignItems: "start",
  },
  left: { display: "flex", flexDirection: "column", gap: "24px" },
  right: { display: "flex", flexDirection: "column", gap: "20px" },
  section: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "20px",
    padding: "24px",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "4px",
  },
  sectionTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "17px",
    color: "#fff",
    margin: 0,
  },
  viewAll: {
    color: "#a78bfa",
    textDecoration: "none",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "13px",
    fontWeight: 500,
  },
  chartCard: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "20px",
    padding: "22px",
  },
  chartTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "15px",
    color: "#fff",
    margin: "0 0 4px",
  },
  chartSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "12px",
    color: "rgba(255,255,255,0.3)",
    margin: "0 0 16px",
  },
  topList: { display: "flex", flexDirection: "column", gap: "14px", marginTop: "12px" },
  topItem: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" },
  topLeft: { display: "flex", alignItems: "center", gap: "8px", minWidth: "130px" },
  topRank: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "13px" },
  topCat: { fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "rgba(255,255,255,0.7)" },
  topRight: { flex: 1 },
  topAmt: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "13px",
    fontWeight: 600,
    color: "#fff",
    display: "block",
    textAlign: "right",
    marginBottom: "4px",
  },
  progBar: {
    height: "4px",
    background: "rgba(255,255,255,0.06)",
    borderRadius: "2px",
    overflow: "hidden",
  },
  progFill: { height: "100%", borderRadius: "2px", transition: "width 0.5s ease" },
};

export default Dashboard;
