import { useEffect, useState } from "react";

export default function EditIncomeModal({
  income,
  onClose,
  onUpdate,
  memberOptions,
  sources,
  paymentMethods,
  formatAmount,
  fallbackMembers,
}) {
  const [amount, setAmount] = useState(income.amount?.toString() || "");
  const [name, setName] = useState(income.name || "");
  const [source, setSource] = useState(income.source || "salary");
  const [customSourceName, setCustomSourceName] = useState(
    sources && income.source && !sources.find(s => s.id === income.source) ? income.source : ""
  );
  const [method, setMethod] = useState(income.method || "salary");
  const [note, setNote] = useState(income.note || "");
  const [date, setDate] = useState(income.date || new Date().toISOString().slice(0, 10));
  const [member, setMember] = useState(income.member || memberOptions?.[0]?.id || "");

  const handleSubmit = async () => {
    if (!amount || isNaN(amount)) {
      return;
    }

    const finalSource = source === "other" && customSourceName.trim() 
      ? customSourceName.trim() 
      : source;
      
    const updated = await onUpdate({
      id: income.id,
      name,
      source: finalSource,
      amount: parseFloat(amount),
      date,
      method,
      member,
      note,
    });

    if (updated) {
      onClose();
    }
  };

  const handleKey = (event) => {
    if (event.key === "Enter") {
      handleSubmit();
    }
  };

  const selectedSource = sources.find((s) => s.id === source);
  const finalSource = source === "other" && customSourceName.trim() ? customSourceName.trim() : source;
  const isValid = amount && !isNaN(amount) && parseFloat(amount) > 0 && (source !== "other" || customSourceName.trim());

  return (
    <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Edit Income 💵</h3>
            <p className="modal-subtitle">Press Enter to save</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ borderRadius: "50%", width: 32, height: 32 }}>✕</button>
        </div>

        <div className="modal-body">
          <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px", marginBottom: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 10 }}>Amount</div>
            <div className="amount-input-wrap">
              <span className="amount-prefix" style={{ fontSize: 20, color: "#10b981" }}>₹</span>
              <input
                className="form-input amount-input"
                placeholder="0"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                onKeyDown={handleKey}
                type="number"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              className="form-input"
              placeholder="Income name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={handleKey}
              style={{ borderRadius: 12 }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Source</label>
            <div className="cat-grid">
              {sources.map((sourceItem) => (
                <div
                  key={sourceItem.id}
                  className={`cat-pill ${source === sourceItem.id ? "selected" : ""}`}
                  onClick={() => setSource(sourceItem.id)}
                  style={source === sourceItem.id ? { borderColor: sourceItem.color, background: sourceItem.color + "18", color: sourceItem.color } : {}}
                >
                  <span className="cat-icon">{sourceItem.icon}</span>
                  {sourceItem.label}
                </div>
              ))}
            </div>
            {source === "other" && (
              <div className="form-group" style={{ marginTop: 12 }}>
                <label className="form-label" style={{ fontSize: 11 }}>Custom Source Name</label>
                <input
                  className="form-input"
                  placeholder="e.g. Freelance Upwork, Side Project..."
                  value={customSourceName}
                  onChange={(event) => setCustomSourceName(event.target.value)}
                  style={{ borderRadius: 12 }}
                />
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" className="form-input" value={date} onChange={(event) => setDate(event.target.value)} style={{ borderRadius: 12 }} />
            </div>
            <div className="form-group">
              <label className="form-label">Member</label>
              <select className="form-input form-select" value={member} onChange={(event) => setMember(event.target.value)} style={{ borderRadius: 12 }}>
                {(memberOptions || fallbackMembers.filter((m) => m.id !== "all")).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <div className="pay-grid">
              {paymentMethods.map((payment) => (
                <div key={payment.id} className={`pay-pill ${method === payment.id ? "selected" : ""}`} onClick={() => setMethod(payment.id)}>
                  <span className="pay-emoji">{payment.icon}</span>
                  {payment.label}
                </div>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Note</label>
            <input
              className="form-input"
              placeholder="Optional note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              onKeyDown={handleKey}
              style={{ borderRadius: 12 }}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-add-btn" onClick={handleSubmit} disabled={!isValid} style={{ background: "#10b981", boxShadow: "0 0 20px rgba(16,185,129,0.3)" }}>
            {isValid ? <>Update +{formatAmount(parseFloat(amount))} {source === "other" ? (customSourceName.trim() || "Custom") : selectedSource?.label}</> : <>Update Income</>}
          </button>
          <button className="modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

