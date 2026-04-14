"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("expense-tracker-user");
      if (!raw) {
        router.replace("/login");
        return;
      }
      const user = JSON.parse(raw);
      if (!user?.token) {
        router.replace("/login");
        return;
      }
      setChecked(true);
    } catch {
      router.replace("/login");
    }
  }, [router]);

  if (!checked) {
    // Render nothing (blank screen) until we know the user is authenticated.
    // This prevents any flash of protected content.
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f4f4f8",
          fontFamily: "'DM Sans', sans-serif",
          color: "#9090b0",
          fontSize: 15,
          gap: 10,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 20,
            height: 20,
            border: "2px solid #e0e0f0",
            borderTopColor: "#7c6aff",
            borderRadius: "50%",
            animation: "spin 0.7s linear infinite",
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        Checking session…
      </div>
    );
  }

  return <>{children}</>;
}
