import { useEffect, useRef, useState } from "react";

export default function EditExpenseModal({
  expense,
  onClose,
  onUpdate,
  memberOptions,
  categories,
  paymentMethods,
  formatAmount,
  fallbackMembers,
}) {
const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [cat, setCat] = useState("food");
  const [customCatName, setCustomCatName] = useState("");
  const [method, setMethod] = useState("upi");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [member, setMember] = useState(memberOptions?.[0]?.id || "");
  const [recurring, setRecurring] = useState(false);
  const [frequency, setFrequency] = useState("monthly");
  const amtRef = useRef();

useEffect(() => {
    // Prefill with expense data
    if (expense) {
      setAmount(expense.amount?.toString() || "");
      setName(expense.name || "");
      setCat(expense.cat || "food");
      setCustomCatName(
        categories && expense.cat && !categories.find(c => c.id === expense.cat) ? expense.cat : ""
      );
      setMethod(expense.method || "upi");
      setNote(expense.note || "");
      setDate(expense.date || new Date().toISOString().slice(0, 10));
      setMember(expense.member || memberOptions?.[0]?.id || "");
      setRecurring(!!expense.recurring);
      setFrequency(expense.frequency || "monthly");
    }
  }, [expense, memberOptions, categories]);

  useEffect(() => { amtRef.current?.focus(); }, []);

  const handleNameChange = (value) => {
    setName(value);
  };

  const handleSubmit = async () => {
    if (!amount || isNaN(amount)) {
      return false;
    }

    const finalCat = cat === "other" && customCatName.trim() 
      ? customCatName.trim() 
      : cat;

    const updated = await onUpdate({
      id: expense.id,
      name: name || "",
      cat: finalCat,
      amount: parseFloat(amount),
      date,
      method,
      member,
      note,
      recurring,
      frequency: recurring ? frequency : undefined,
    });

    if (updated) {
      onClose();
      return true;
    }
    return false;
  };

  const handleKey = (event) => {
    if (event.key === "Enter") {
      handleSubmit();
    }
  };

  const selectedCat = categories.find((c) => c.id === cat);
  const finalCat = cat === "other" && customCatName.trim() ? customCatName.trim() : cat;
  const isValid = amount && !isNaN(amount) && parseFloat(amount) > 0 && Boolean(member) && (cat !== "other" || customCatName.trim()) && (!recurring || frequency);

  return (
    <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Edit Expense</h3>
            <p className="modal-subtitle">Press Enter to update quickly</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ borderRadius: "50%", width: 32, height: 32 }}>✕</button>
        </div>

        <div className="modal-body">
          <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px", marginBottom: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 10 }}>Amount</div>
            <div className="amount-input-wrap">
              <span className="amount-prefix" style={{ fontSize: 20, color: isValid ? "var(--accent2)" : "var(--text3)" }}>₹</span>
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
              {[100, 200, 500, 1000, 2000, 5000].map((value) => (
                <button key={value} className="quick-amt" onClick={() => setAmount(value.toString())}>₹{value}</button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <input
              className="form-input"
              placeholder='e.g. "Swiggy dinner", "Amazon order"...'
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              onKeyDown={handleKey}
              style={{ borderRadius: 12 }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <div className="cat-grid">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className={`cat-pill ${cat === category.id ? "selected" : ""}`}
                  onClick={() => setCat(category.id)}
                  style={cat === category.id ? { borderColor: category.color, background: category.color + "18", color: category.color } : {}}
                >
                  <span className="cat-icon">{category.icon}</span>
                  {category.label}
                </div>
              ))}
            </div>
          </div>

          {cat === "other" && (
            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label" style={{ fontSize: 11 }}>Custom Category Name</label>
              <input
                className="form-input"
                placeholder="e.g. Gifts, Repairs, Party..."
                value={customCatName}
                onChange={(event) => setCustomCatName(event.target.value)}
                style={{ borderRadius: 12 }}
              />
            </div>
          )}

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
                <div style={{ marginTop: 6, fontSize: 11, color: "var(--amber)" }}>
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

          <div className="form-group">
            <label className="form-label">
              <input
                type="checkbox"
                checked={recurring}
                onChange={(e) => setRecurring(e.target.checked)}
                style={{ marginRight: 8, width: 16, height: 16, accentColor: "var(--accent)" }}
              />
              Make recurring
            </label>
            {recurring && (
              <div style={{ marginTop: 8, padding: "10px 12px", background: "var(--surface2)", borderRadius: 12, border: "1px solid var(--border)" }}>
                <label className="form-label" style={{ fontSize: 11, marginBottom: 6 }}>Frequency</label>
                <select 
                  className="form-input form-select" 
                  value={frequency} 
                  onChange={(e) => setFrequency(e.target.value)}
                  style={{ borderRadius: 10 }}
                >
                  <option value="daily">📅 Daily</option>
                  <option value="weekly">📆 Weekly</option>
                  <option value="monthly">📅 Monthly</option>
                </select>
              </div>
            )}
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
          <button className="modal-add-btn" onClick={handleSubmit} disabled={!isValid}>
            {isValid ? (
              <>
                <span style={{ fontSize: 16 }}>{selectedCat?.icon}</span>
                {recurring ? "Update Recurring " : "Update "} {formatAmount(parseFloat(amount) || 0)} · {cat === "other" ? (customCatName.trim() || "Custom") : selectedCat?.label} {recurring && `(${frequency})`}
              </>
            ) : (
              <>⚡ Update Expense</>
            )}
          </button>
          <button className="modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

