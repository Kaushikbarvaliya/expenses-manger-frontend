import ProtectedRoute from "../components/auth/protected-route";
import ExpenseManagerClient from "../components/expense-manager-client";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <div style={{ minHeight: "100vh", background: "#f4f4f8", color: "#0f0f1a" }}>
        <ExpenseManagerClient />
      </div>
    </ProtectedRoute>
  );
}
