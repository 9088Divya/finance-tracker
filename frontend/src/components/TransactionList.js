import React, { useState } from "react";
import { transactionAPI } from "../services/api";
import toast from "react-hot-toast";
import TransactionForm from "./TransactionForm";

const CATEGORY_ICONS = {
  Salary: "💼", Freelance: "💻", Investment: "📈", Gift: "🎁", "Other Income": "💰",
  Food: "🍜", Transport: "🚗", Shopping: "🛍️", Entertainment: "🎮",
  Bills: "📄", Healthcare: "🏥", Education: "📚", Travel: "✈️", "Other Expense": "💸",
};

const TransactionList = ({ transactions, onRefresh, loading }) => {
  const [editItem, setEditItem] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    setDeleting(id);
    try {
      await transactionAPI.delete(id);
      toast.success("Transaction deleted.");
      onRefresh?.();
    } catch {
      toast.error("Failed to delete.");
    } finally {
      setDeleting(null);
    }
  };

  const formatAmount = (amount, type) => {
    const sign = type === "income" ? "+" : "-";
    return `${sign}₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  };

  if (loading) {
    return (
      <div style={styles.empty}>
        {[...Array(4)].map((_, i) => (
          <div key={i} style={{ ...styles.skeleton, opacity: 1 - i * 0.15 }} />
        ))}
      </div>
    );
  }

  if (!transactions?.length) {
    return (
      <div style={styles.empty}>
        <div style={styles.emptyIcon}>◎</div>
        <p style={styles.emptyText}>No transactions yet</p>
        <p style={styles.emptySubtext}>Add your first transaction above</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {editItem && (
        <div style={styles.editOverlay}>
          <TransactionForm
            editData={editItem}
            onSuccess={() => { setEditItem(null); onRefresh?.(); }}
            onCancel={() => setEditItem(null)}
          />
        </div>
      )}

      <div style={styles.list}>
        {transactions.map((tx, idx) => (
          <div
            key={tx._id}
            style={{
              ...styles.item,
              animationDelay: `${idx * 0.04}s`,
            }}
          >
            <div style={styles.iconWrap}>
              <span style={styles.icon}>{CATEGORY_ICONS[tx.category] || "💳"}</span>
            </div>

            <div style={styles.info}>
              <div style={styles.titleRow}>
                <span style={styles.txTitle}>{tx.title}</span>
                <span style={{
                  ...styles.amount,
                  color: tx.type === "income" ? "#34d399" : "#f87171",
                }}>
                  {formatAmount(tx.amount, tx.type)}
                </span>
              </div>
              <div style={styles.metaRow}>
                <span style={styles.badge}>{tx.category}</span>
                <span style={styles.date}>{formatDate(tx.date)}</span>
                {tx.note && <span style={styles.note}>· {tx.note}</span>}
              </div>
            </div>

            <div style={styles.actions}>
              <button
                onClick={() => setEditItem(tx)}
                style={styles.editBtn}
                title="Edit"
              >✎</button>
              <button
                onClick={() => handleDelete(tx._id)}
                disabled={deleting === tx._id}
                style={styles.deleteBtn}
                title="Delete"
              >
                {deleting === tx._id ? "…" : "✕"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: { display: "flex", flexDirection: "column", gap: "0" },
  list: { display: "flex", flexDirection: "column" },
  item: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "16px 0",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
    animation: "fadeSlideIn 0.3s ease both",
  },
  iconWrap: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.05)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    flexShrink: 0,
  },
  icon: { lineHeight: 1 },
  info: { flex: 1, minWidth: 0 },
  titleRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
  },
  txTitle: {
    fontSize: "14px",
    fontWeight: 500,
    color: "#fff",
    fontFamily: "'DM Sans', sans-serif",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  amount: {
    fontSize: "15px",
    fontWeight: 700,
    fontFamily: "'Syne', sans-serif",
    flexShrink: 0,
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  badge: {
    fontSize: "11px",
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(167,139,250,0.12)",
    color: "#a78bfa",
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 500,
  },
  date: {
    fontSize: "12px",
    color: "rgba(255,255,255,0.3)",
    fontFamily: "'DM Sans', sans-serif",
  },
  note: {
    fontSize: "12px",
    color: "rgba(255,255,255,0.3)",
    fontFamily: "'DM Sans', sans-serif",
    fontStyle: "italic",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: "140px",
  },
  actions: { display: "flex", gap: "6px", flexShrink: 0 },
  editBtn: {
    width: "30px", height: "30px",
    background: "rgba(167,139,250,0.1)",
    border: "none", borderRadius: "8px",
    color: "#a78bfa", cursor: "pointer", fontSize: "14px",
  },
  deleteBtn: {
    width: "30px", height: "30px",
    background: "rgba(239,68,68,0.08)",
    border: "none", borderRadius: "8px",
    color: "#f87171", cursor: "pointer", fontSize: "12px",
  },
  empty: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "48px 24px",
    gap: "8px",
  },
  emptyIcon: { fontSize: "40px", color: "rgba(167,139,250,0.3)", marginBottom: "8px" },
  emptyText: {
    color: "rgba(255,255,255,0.5)",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "16px",
    margin: 0,
  },
  emptySubtext: {
    color: "rgba(255,255,255,0.25)",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "13px",
    margin: 0,
  },
  skeleton: {
    width: "100%",
    height: "60px",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.04)",
    marginBottom: "8px",
    animation: "pulse 1.5s infinite",
  },
  editOverlay: {
    marginBottom: "20px",
    animation: "fadeSlideIn 0.25s ease",
  },
};

export default TransactionList;
