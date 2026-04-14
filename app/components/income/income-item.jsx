import { useState } from "react";

export default function IncomeItem({ exp, sources, members, formatAmount, capabilities, onEdit, onDelete }) {
  const source = sources.find((s) => s.id === exp.source) || sources[sources.length - 1];
  const member = members.find((m) => m.id === exp.member);
  const memberLabel = exp.familyMemberName || member?.name;
  const [swipe] = useState(0);

  return (
    <div className="expense-item fade-in" style={{ transform: `translateX(${swipe}px)`, transition: "transform 0.2s" }}>
      <div className="expense-cat-icon" style={{ background: source.color + "22" }}>{source.icon}</div>
      <div className="expense-info">
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="expense-name">{exp.name || source.label}</span>
          {exp.recurring && <span className="badge badge-green">🔄</span>}
        </div>
        <div className="expense-meta">
          <span>{source.label}</span>
          {exp.method && <span> · {exp.method.toUpperCase()}</span>}
          {memberLabel && <span style={{ color: member?.color || "var(--text2)" }}> · {memberLabel}</span>}
          <span> · {new Date(exp.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
        </div>
      </div>
      <span className="expense-amount pos" style={{ color: "var(--green)" }}>{formatAmount(exp.amount)}</span>
      {capabilities?.canManageIncome && (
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

