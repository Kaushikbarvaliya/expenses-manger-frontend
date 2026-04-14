import { useState } from "react";

export default function ExpenseItem({ exp, categories, members, formatAmount, capabilities, onEdit, onDelete }) {
  const cat = categories.find((c) => c.id === exp.cat);
  const finalCatLabel = cat ? cat.label : exp.cat;
  const catColor = cat ? cat.color : "#64748b";
  const catIcon = cat ? cat.icon : "📦";
  const member = members.find((m) => m.id === exp.member);
  const memberLabel = exp.memberName || member?.name;
  const [swipe] = useState(0);

  return (
    <div className="expense-item fade-in" style={{ transform: `translateX(${swipe}px)`, transition: "transform 0.2s" }}>
      <div className="expense-cat-icon" style={{ background: catColor + "22" }}>{catIcon}</div>
      <div className="expense-info">
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="expense-name">{finalCatLabel}</span>
          {exp.recurring && <span className="badge badge-blue">🔄</span>}
        </div>
        <div className="expense-meta">
          <span>{finalCatLabel}</span>
          {exp.method && <span> · {exp.method.toUpperCase()}</span>}
          {memberLabel && <span style={{ color: member?.color || "var(--text2)" }}> · {memberLabel}</span>}
          <span> · {new Date(exp.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
        </div>
      </div>
      <span className="expense-amount neg">{formatAmount(exp.amount)}</span>
      {capabilities?.canManageExpenses && (
        <span style={{ display: "flex", gap: 8, marginLeft: 12 }}>
          <button
            className="icon-btn"
            title="Edit"
            style={{ fontSize: 15, padding: 4, borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border)", cursor: "pointer" }}
            onClick={() => onEdit && onEdit(exp)}
          >✏️</button>
          <button
            className="icon-btn"
            title="Delete"
            style={{ fontSize: 15, padding: 4, borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border)", cursor: "pointer" }}
            onClick={() => onDelete && onDelete(exp)}
          >🗑️</button>
        </span>
      )}
    </div>
  );
}
