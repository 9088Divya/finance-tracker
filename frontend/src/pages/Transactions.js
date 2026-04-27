import React, { useState, useEffect, useCallback } from "react";
import { transactionAPI } from "../services/api";
import TransactionForm from "../components/TransactionForm";
import TransactionList from "../components/TransactionList";

const CATEGORIES = [
  "All", "Salary", "Freelance", "Investment", "Gift", "Other Income",
  "Food", "Transport", "Shopping", "Entertainment",
  "Bills", "Healthcare", "Education", "Travel", "Other Expense",
];

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [showForm, setShowForm] = useState(false);

  const [filters, setFilters] = useState({
    type: "all",
    category: "All",
    startDate: "",
    endDate: "",
  });

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    const params = { page, limit: 15 };
    if (filters.type !== "all") params.type = filters.type;
    if (filters.category !== "All") params.category = filters.category;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    try {
      const { data } = await transactionAPI.getAll(params);
      setTransactions(data.transactions);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const handleFilterChange = (key, val) => {
    setFilters((p) => ({ ...p, [key]: val }));
    setPage(1);
  };

  const fmt = (n) => `₹${(n || 0).toLocaleString("en-IN")}`;

  const totalIncome = transactions.filter(t => t.type === "income").reduce((a, b) => a + b.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "expense").reduce((a, b) => a + b.amount, 0);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Transactions</h1>
          <p style={styles.sub}>{total} total records</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowForm((p) => !p)}>
          {showForm ? "✕ Close" : "+ Add New"}
        </button>
      </div>

      {showForm && (
        <div style={{ marginBottom: "24px", animation: "fadeSlideIn 0.2s ease" }}>
          <TransactionForm onSuccess={() => { setShowForm(false); fetchTransactions(); }} />
        </div>
      )}

      {/* Filters */}
      <div style={styles.filtersCard}>
        <div style={styles.filters}>
          {/* Type toggle */}
          <div style={styles.typeGroup}>
            {["all", "income", "expense"].map((t) => (
              <button
                key={t}
                onClick={() => handleFilterChange("type", t)}
                style={{
                  ...styles.filterChip,
                  ...(filters.type === t ? styles.filterChipActive : {}),
                  ...(filters.type === t && t === "income" ? { color: "#34d399", background: "rgba(52,211,153,0.1)" } : {}),
                  ...(filters.type === t && t === "expense" ? { color: "#f87171", background: "rgba(248,113,113,0.1)" } : {}),
                }}
              >
                {t === "all" ? "All" : t === "income" ? "↑ Income" : "↓ Expense"}
              </button>
            ))}
          </div>

          {/* Category */}
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange("category", e.target.value)}
            style={styles.select}
          >
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* Date range */}
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange("startDate", e.target.value)}
            style={styles.dateInput}
          />
          <span style={styles.dateSep}>→</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange("endDate", e.target.value)}
            style={styles.dateInput}
          />

          <button
            onClick={() => { setFilters({ type: "all", category: "All", startDate: "", endDate: "" }); setPage(1); }}
            style={styles.clearBtn}
          >
            Reset
          </button>
        </div>

        {/* Mini Summary */}
        <div style={styles.miniSummary}>
          <span style={styles.miniItem}>
            <span style={{ color: "#34d399" }}>↑</span> {fmt(totalIncome)}
          </span>
          <span style={styles.miniSep}>|</span>
          <span style={styles.miniItem}>
            <span style={{ color: "#f87171" }}>↓</span> {fmt(totalExpense)}
          </span>
          <span style={styles.miniSep}>|</span>
          <span style={styles.miniItem}>
            Net: <span style={{ color: totalIncome - totalExpense >= 0 ? "#34d399" : "#f87171" }}>
              {fmt(totalIncome - totalExpense)}
            </span>
          </span>
        </div>
      </div>

      {/* List */}
      <div style={styles.listCard}>
        <TransactionList
          transactions={transactions}
          onRefresh={fetchTransactions}
          loading={loading}
        />
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div style={styles.pagination}>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{ ...styles.pageBtn, opacity: page === 1 ? 0.4 : 1 }}
          >
            ← Prev
          </button>
          <span style={styles.pageInfo}>Page {page} of {pages}</span>
          <button
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page === pages}
            style={{ ...styles.pageBtn, opacity: page === pages ? 0.4 : 1 }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { maxWidth: "1280px", margin: "0 auto", padding: "32px 24px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" },
  title: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "30px", color: "#fff", margin: "0 0 4px", letterSpacing: "-0.8px" },
  sub: { fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.35)", fontSize: "14px", margin: 0 },
  addBtn: {
    padding: "10px 22px",
    background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
    border: "none",
    borderRadius: "12px",
    color: "#fff",
    cursor: "pointer",
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "14px",
    boxShadow: "0 4px 16px rgba(124,58,237,0.35)",
    flexShrink: 0,
  },
  filtersCard: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "18px",
    padding: "20px",
    marginBottom: "20px",
  },
  filters: { display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "14px" },
  typeGroup: { display: "flex", gap: "4px" },
  filterChip: {
    padding: "7px 14px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.08)",
    background: "rgba(255,255,255,0.04)",
    color: "rgba(255,255,255,0.45)",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "13px",
    fontWeight: 500,
    transition: "all 0.15s",
  },
  filterChipActive: {
    color: "#a78bfa",
    background: "rgba(167,139,250,0.1)",
    borderColor: "rgba(167,139,250,0.25)",
  },
  select: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "10px",
    padding: "7px 12px",
    color: "rgba(255,255,255,0.6)",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "13px",
    outline: "none",
    colorScheme: "dark",
  },
  dateInput: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "10px",
    padding: "7px 10px",
    color: "rgba(255,255,255,0.6)",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "12px",
    outline: "none",
    colorScheme: "dark",
  },
  dateSep: { color: "rgba(255,255,255,0.3)", fontSize: "12px" },
  clearBtn: {
    padding: "7px 14px",
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "10px",
    color: "rgba(255,255,255,0.35)",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "12px",
  },
  miniSummary: { display: "flex", alignItems: "center", gap: "12px" },
  miniItem: { fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "rgba(255,255,255,0.5)", display: "flex", alignItems: "center", gap: "4px" },
  miniSep: { color: "rgba(255,255,255,0.15)", fontSize: "12px" },
  listCard: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "20px",
    padding: "24px",
  },
  pagination: { display: "flex", alignItems: "center", justifyContent: "center", gap: "16px", marginTop: "24px" },
  pageBtn: {
    padding: "9px 20px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "10px",
    color: "#fff",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "13px",
  },
  pageInfo: { fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "rgba(255,255,255,0.4)" },
};

export default Transactions;
