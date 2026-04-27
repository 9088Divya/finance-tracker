import React, { useState } from "react";
import { transactionAPI } from "../services/api";
import toast from "react-hot-toast";

const INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Gift", "Other Income"];
const EXPENSE_CATEGORIES = [
  "Food", "Transport", "Shopping", "Entertainment",
  "Bills", "Healthcare", "Education", "Travel", "Other Expense",
];

const TransactionForm = ({ onSuccess, editData, onCancel }) => {
  const [form, setForm] = useState({
    title: editData?.title || "",
    amount: editData?.amount || "",
    type: editData?.type || "expense",
    category: editData?.category || "Food",
    note: editData?.note || "",
    date: editData?.date
      ? new Date(editData.date).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
  });
  const [loading, setLoading] = useState(false);

  const categories = form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "type" ? { category: value === "income" ? "Salary" : "Food" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.amount || parseFloat(form.amount) <= 0) {
      toast.error("Please fill all required fields correctly.");
      return;
    }
    setLoading(true);
    try {
      if (editData) {
        await transactionAPI.update(editData._id, form);
        toast.success("Transaction updated!");
      } else {
        await transactionAPI.add(form);
        toast.success("Transaction added!");
        setForm({ title: "", amount: "", type: "expense", category: "Food", note: "", date: new Date().toISOString().split("T")[0] });
      }
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>{editData ? "Edit Transaction" : "Add Transaction"}</h3>

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Type Toggle */}
        <div style={styles.typeToggle}>
          {["expense", "income"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setForm((p) => ({ ...p, type: t, category: t === "income" ? "Salary" : "Food" }))}
              style={{
                ...styles.typeBtn,
                ...(form.type === t
                  ? t === "income" ? styles.typeBtnIncomeActive : styles.typeBtnExpenseActive
                  : {}),
              }}
            >
              {t === "income" ? "↑ Income" : "↓ Expense"}
            </button>
          ))}
        </div>

        <div style={styles.row}>
          <div style={styles.field}>
            <label style={styles.label}>Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Netflix Subscription"
              style={styles.input}
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Amount (₹) *</label>
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
              style={styles.input}
              required
            />
          </div>
        </div>

        <div style={styles.row}>
          <div style={styles.field}>
            <label style={styles.label}>Category *</label>
            <select name="category" value={form.category} onChange={handleChange} style={styles.input}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Date *</label>
            <input
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              style={styles.input}
            />
          </div>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Note (optional)</label>
          <input
            name="note"
            value={form.note}
            onChange={handleChange}
            placeholder="Add a short note..."
            style={styles.input}
          />
        </div>

        <div style={styles.actions}>
          {onCancel && (
            <button type="button" onClick={onCancel} style={styles.cancelBtn}>
              Cancel
            </button>
          )}
          <button type="submit" disabled={loading} style={{
            ...styles.submitBtn,
            ...(form.type === "income" ? styles.submitBtnIncome : {}),
          }}>
            {loading ? "Saving..." : editData ? "Update" : "Add Transaction"}
          </button>
        </div>
      </form>
    </div>
  );
};

const styles = {
  card: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "20px",
    padding: "28px",
    backdropFilter: "blur(10px)",
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: "18px",
    color: "#fff",
    margin: "0 0 24px",
  },
  form: { display: "flex", flexDirection: "column", gap: "16px" },
  typeToggle: {
    display: "flex",
    gap: "8px",
    background: "rgba(255,255,255,0.04)",
    borderRadius: "12px",
    padding: "4px",
  },
  typeBtn: {
    flex: 1,
    padding: "10px",
    border: "none",
    borderRadius: "9px",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 600,
    fontSize: "14px",
    color: "rgba(255,255,255,0.4)",
    background: "transparent",
    transition: "all 0.2s",
  },
  typeBtnExpenseActive: {
    background: "rgba(239,68,68,0.15)",
    color: "#f87171",
    boxShadow: "0 0 12px rgba(239,68,68,0.15)",
  },
  typeBtnIncomeActive: {
    background: "rgba(52,211,153,0.12)",
    color: "#34d399",
    boxShadow: "0 0 12px rgba(52,211,153,0.12)",
  },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" },
  field: { display: "flex", flexDirection: "column", gap: "6px" },
  label: {
    fontSize: "12px",
    fontWeight: 500,
    color: "rgba(255,255,255,0.45)",
    fontFamily: "'DM Sans', sans-serif",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  input: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px",
    padding: "11px 14px",
    color: "#fff",
    fontSize: "14px",
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    colorScheme: "dark",
  },
  actions: { display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "4px" },
  cancelBtn: {
    padding: "10px 20px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px",
    color: "rgba(255,255,255,0.5)",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "14px",
  },
  submitBtn: {
    padding: "10px 24px",
    background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
    border: "none",
    borderRadius: "10px",
    color: "#fff",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 600,
    fontSize: "14px",
    boxShadow: "0 4px 16px rgba(124,58,237,0.35)",
  },
  submitBtnIncome: {
    background: "linear-gradient(135deg, #059669, #34d399)",
    boxShadow: "0 4px 16px rgba(52,211,153,0.25)",
  },
};

export default TransactionForm;
