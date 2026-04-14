export default function AppHeader({ title, activeView, onOpenSidebar, onOpenAddExpense, onOpenAddIncome }) {
  const isIncomeView = activeView === "income";

  return (
    <header className="topbar">
      <button className="icon-btn hamburger" onClick={onOpenSidebar}>☰</button>
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-actions">
        {!isIncomeView && (
          <>
            <button className="icon-btn">🔔</button>
          </>
        )}
        <button
          className={`btn btn-sm ${isIncomeView ? "btn-primary" : "btn-primary"}`}
          onClick={isIncomeView ? onOpenAddIncome : onOpenAddExpense}
          style={isIncomeView ? {
            background: "#10b981",
            boxShadow: "0 0 20px rgba(16,185,129,0.3)",
            border: "none"
          } : {}}
        >
          {isIncomeView ? "💵 Add Income" : "⚡ Add Expense"}
        </button>
      </div>
    </header>
  );
}
