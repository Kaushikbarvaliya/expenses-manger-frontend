import AppHeader from "./app-header";
import AppFooter from "./app-footer";

export default function AppLayout({
  sidebarOpen,
  setSidebarOpen,
  navItems,
  reportItems,
  activeView,
  onNavigate,
  user,
  onLogout,
  title,
  onOpenAddExpense,
  onOpenAddIncome,
  children,
}) {
  return (
    <>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <nav className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">💰</div>
          <span className="logo-text">SpendSmart<span className="logo-badge">PRO</span></span>
        </div>

        <div className="sidebar-section">Menu</div>
{navItems.map((item) => {
  if (item.id === "income") {
    return (
      <div
        key={item.id}
        className={`nav-item ${activeView === item.id ? "active" : ""}`}
        onClick={() => {
          onNavigate(item.id);
          setSidebarOpen(false);
        }}
      >
        <span>{item.icon}</span>
        <span>{item.label}</span>
        {item.badge && <span className={`nav-badge ${item.badgeType === "red" ? "red" : ""}`}>{item.badge}</span>}
      </div>
    );
  }
  return (
    <div
      key={item.id}
      className={`nav-item ${activeView === item.id ? "active" : ""}`}
      onClick={() => {
        onNavigate(item.id);
        setSidebarOpen(false);
      }}
    >
      <span>{item.icon}</span>
      <span>{item.label}</span>
      {item.badge && <span className={`nav-badge ${item.badgeType === "red" ? "red" : ""}`}>{item.badge}</span>}
    </div>
  );
})}

        <div className="sidebar-section" style={{ marginTop: 8 }}>Reports</div>
        {reportItems.map((item) => (
          <div
            key={item.id}
            className={`nav-item ${activeView === item.id ? "active" : ""}`}
            onClick={() => {
              onNavigate(item.id);
              setSidebarOpen(false);
            }}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}

        <div className="sidebar-bottom">
          {user ? (
            <>
              <button
                type="button"
                className="user-card"
                onClick={() => {
                  onNavigate("settings");
                  setSidebarOpen(false);
                }}
                style={{ width: "100%", border: "none", background: "transparent", textAlign: "left" }}
              >
                <div className="avatar">{user.name?.[0]?.toUpperCase() || "U"}</div>
                <div className="user-info">
                  <div className="user-name">{user.name}</div>
                </div>
                <span style={{ fontSize: 12, color: "var(--text3)" }}>⚙</span>
              </button>

              <button
                type="button"
                className="signin-btn"
                onClick={onLogout}
                style={{ marginTop: 10, background: "rgba(220,38,38,0.08)", borderColor: "rgba(220,38,38,0.18)", color: "var(--red)" }}
              >
                ↩ Logout
              </button>
            </>
          ) : (
            <a className="signin-btn" href="/login" style={{ textDecoration: "none", display: "block" }}>
              🔐 Sign In Or Register
            </a>
          )}
        </div>
      </nav>

      <main className="main">
        <AppHeader
          title={title}
          activeView={activeView}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddExpense={onOpenAddExpense}
          onOpenAddIncome={onOpenAddIncome}
        />
        <div className="content">{children}</div>
        <AppFooter />
      </main>
    </>
  );
}
