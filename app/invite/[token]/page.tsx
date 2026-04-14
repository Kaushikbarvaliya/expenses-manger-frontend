"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

type InviteInfo = {
  email: string;
  role: string;
  ownerName: string;
  ownerEmail: string;
  expiresAt: string;
};

type StoredUser = {
  _id: string;
  name: string;
  email?: string;
  token: string;
};

export default function InviteAcceptPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = useMemo(() => String(params?.token || "").trim(), [params]);

  const [invite, setInvite] = useState<InviteInfo | null>(null);
  const [user, setUser] = useState<StoredUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [autoAcceptStarted, setAutoAcceptStarted] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("expense-tracker-user");
      if (raw) {
        setUser(JSON.parse(raw));
      }
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setError("Invalid invite token");
      setLoading(false);
      return;
    }

    const loadInvite = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_BASE}/team/invite/${token}`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Invite not found");
        }
        setInvite(data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load invite");
      } finally {
        setLoading(false);
      }
    };

    loadInvite();
  }, [token]);

  useEffect(() => {
    if (!token || loading) {
      return;
    }

    if (!user?.token) {
      router.replace(`/login?invite=${token}`);
    }
  }, [token, user, loading, router]);

  const acceptInvite = async () => {
    if (!user?.token) {
      return;
    }

    setAccepting(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/team/invite/${token}/accept`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to accept invite");
      }

      if (data.sheetId) {
        window.localStorage.setItem("expense-tracker-active-sheet-id", String(data.sheetId));
      }

      setSuccess(data.message || "Invite accepted");
      setTimeout(() => router.replace("/sheets?accepted=1"), 700);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to accept invite");
    } finally {
      setAccepting(false);
    }
  };

  useEffect(() => {
    if (!invite || !user?.token || accepting || autoAcceptStarted || success) {
      return;
    }

    const invitedEmail = String(invite.email || "").trim().toLowerCase();
    const currentEmail = String(user.email || "").trim().toLowerCase();

    if (!currentEmail || currentEmail !== invitedEmail) {
      setError("Please login with the invited email to accept this invitation");
      return;
    }

    setAutoAcceptStarted(true);
    void acceptInvite();
  }, [invite, user, accepting, autoAcceptStarted, success]);

  const switchAccount = () => {
    window.localStorage.removeItem("expense-tracker-user");
    router.replace(`/login?invite=${token}`);
  };

  if (loading) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>Loading invite...</div>;
  }

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f4f4f8", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 520, background: "white", borderRadius: 16, border: "1px solid #e5e7eb", padding: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>Shared Sheet Invitation</h1>
        {invite && (
          <p style={{ color: "#4b5563", marginTop: 10 }}>
            <strong>{invite.ownerName}</strong> invited you to collaborate as <strong>{invite.role}</strong>.
          </p>
        )}

        {error && <div style={{ marginTop: 12, color: "#dc2626" }}>{error}</div>}
        {success && <div style={{ marginTop: 12, color: "#059669" }}>{success}</div>}

        {invite && (
          <div style={{ marginTop: 14, fontSize: 13, color: "#6b7280" }}>
            <div>Invited email: {invite.email}</div>
            <div>Expires: {new Date(invite.expiresAt).toLocaleString("en-IN")}</div>
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
          {user?.token && (
            <button
              type="button"
              onClick={switchAccount}
              style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #d1d5db", background: "#fff", color: "#111827", fontWeight: 600, cursor: "pointer" }}
            >
              Login With Different Account
            </button>
          )}
          {!user?.token && (
            <Link href={`/register?invite=${token}`} style={{ textDecoration: "none", padding: "10px 14px", borderRadius: 10, border: "1px solid #d1d5db", color: "#111827" }}>
              Register First
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
