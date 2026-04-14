import { useEffect, useRef, useState } from "react";

export default function AddIncomeModal({
  onClose,
  onAdd,
  memberOptions,
  sources,
  paymentMethods,
  smartDetect,
  formatAmount,
  fallbackMembers,
}) {
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [source, setSource] = useState("salary");
  const [customSourceName, setCustomSourceName] = useState("");
  const [method, setMethod] = useState("salary");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [member, setMember] = useState(memberOptions?.[0]?.id || "");
  const amtRef = useRef();

  useEffect(() => { amtRef.current?.focus(); }, []);
  useEffect(() => {
    setMember(memberOptions?.[0]?.id || "");
  }, [memberOptions]);

  const handleNameChange = (value) => {
    setName(value);
    const key = value.toLowerCase().split(" ").find((word) => smartDetect[word]);
    if (key) {
      setSource(smartDetect[key]);
    }
  };

  const handleSubmit = async () => {
    if (!amount || isNaN(amount)) {
      return;
    }

    const finalSource = source === "other" && customSourceName.trim() 
      ? customSourceName.trim() 
      : source;
      
    const created = await onAdd({
      id: Date.now(),
      name: name || (source === "other" ? customSourceName.trim() || "Income" : sources.find((s) => s.id === source)?.label || "Income"),
      source: finalSource,
      amount: parseFloat(amount),
      date,
      method,
      member,
      note,
    });

    if (created) {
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
  const isValid = amount && !isNaN(amount) && parseFloat(amount) > 0 && Boolean(member) && (source !== "other" || customSourceName.trim());

  return (
    <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Add Income 💵</h3>
            <p className="modal-subtitle">Press Enter to save quickly</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ borderRadius: "50%", width: 32, height: 32 }}>✕</button>
        </div>

        <div className="modal-body">
          <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px", marginBottom: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 10 }}>Amount</div>
            <div className="amount-input-wrap">
              <span className="amount-prefix" style={{ fontSize: 20, color: isValid ? "#10b981" : "var(--text3)" }}>₹</span>
              <input
                ref={amtRef}
                className="form-input amount-input"
                placeholder="0"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                onKeyDown={handleKey}
                type="number"
                style={{ background: "transparent", border: "none", boxShadow: "none", padding: "0 0 0 28px", fontSize: 32, color: isValid ? "var(--text)" : "var(--text3)" }}
              />
            </div>
            <div className="quick-amounts" style={{ marginTop: 12 }}>
              {[1000, 2000, 5000, 10000, 20000, 50000].map((value) => (
                <button key={value} className="quick-amt" onClick={() => setAmount(value.toString())}>₹{value}</button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Description
              {name && smartDetect[name.toLowerCase().split(" ").find((word) => smartDetect[word])] && (
                <span style={{ marginLeft: 6, color: "#10b981", fontSize: 10, fontWeight: 500, textTransform: "none" }}>✨ Auto-detected source</span>
              )}
            </label>
            <input
              className="form-input"
              placeholder='e.g. "Salary", "Freelance Upwork"...'
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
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
                {(memberOptions || []).length === 0 && <option value="">No members available</option>}
                {(memberOptions || fallbackMembers.filter((m) => m.id !== "all")).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              {(memberOptions || []).length === 0 && (
                <div style={{ marginTop: 6, fontSize: 11, color: "#10b981" }}>
                  Add a family member first from the Family tab.
                </div>
              )}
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
            <label className="form-label">Note <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
            <input
              className="form-input"
              placeholder="Add a note..."
              value={note}
              onChange={(event) => setNote(event.target.value)}
              onKeyDown={handleKey}
              style={{ borderRadius: 12 }}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-add-btn" onClick={handleSubmit} disabled={!isValid} style={{ background: "#10b981", boxShadow: "0 0 20px rgba(16,185,129,0.3)" }}>
            {isValid ? (
              <>
                <span style={{ fontSize: 16 }}>{selectedSource?.icon}</span>
                Add +{formatAmount(parseFloat(amount) || 0)} · {source === "other" ? (customSourceName.trim() || "Custom Source") : selectedSource?.label}
              </>
            ) : (
              <>✨ Add Income</>
            )}
          </button>
          <button className="modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

