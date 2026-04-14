"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://expenses-manger.onrender.com/api";

type StoredUser = {
  _id: string;
  name: string;
  email?: string;
  token: string;
};

type SheetSummary = {
  sheetId: string;
  sheetName: string;
  ownerId: string;
  ownerName: string;
  ownerEmail?: string;
  role: string;
  isOwner: boolean;
  isDefault?: boolean;
};

function formatRole(role: string) {
  const normalized = String(role || "member").trim().toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export default function SheetSelectionPage() {
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);
  const [sheets, setSheets] = useState<SheetSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [openingOwnerId, setOpeningOwnerId] = useState("");
  const [newSheetName, setNewSheetName] = useState("");
  const [creatingSheet, setCreatingSheet] = useState(false);
  const [error, setError] = useState("");
  const [acceptedInvite, setAcceptedInvite] = useState(false);
  const [autoAcceptedInvites, setAutoAcceptedInvites] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setAcceptedInvite(params.get("accepted") === "1");
    setAutoAcceptedInvites(params.get("autoAccepted") === "1");

    try {
      const raw = window.localStorage.getItem("expense-tracker-user");
      if (!raw) {
        router.replace("/login");
        return;
      }

      setUser(JSON.parse(raw));
    } catch {
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    if (!user?.token) {
      return;
    }

    const loadSheets = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_BASE}/team/sheets`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to load sheets");
        }

        setSheets(Array.isArray(data) ? data : []);
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : "Failed to load sheets");
      } finally {
        setLoading(false);
      }
    };

    void loadSheets();
  }, [user]);

  const groupedSheets = useMemo(() => {
    const owned = sheets.filter((sheet) => sheet.isOwner);
    const shared = sheets.filter((sheet) => !sheet.isOwner);
    return { owned, shared };
  }, [sheets]);

  const openSheet = (sheet: SheetSummary) => {
    setOpeningOwnerId(sheet.sheetId);
    window.localStorage.setItem("expense-tracker-active-sheet-id", String(sheet.sheetId));
    router.push("/dashboard");
  };

  const handleCreateSheet = async () => {
    const name = newSheetName.trim();
    if (!name || !user?.token) {
      return;
    }

    setCreatingSheet(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/team/sheets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to create sheet");
      }

      setSheets((prev) => [data, ...prev]);
      setNewSheetName("");
      openSheet(data);
    } catch (createError: unknown) {
      setError(createError instanceof Error ? createError.message : "Failed to create sheet");
    } finally {
      setCreatingSheet(false);
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem("expense-tracker-user");
    window.localStorage.removeItem("expense-tracker-active-sheet-owner");
    router.replace("/login");
  };

  return (
    <div style={styles.page}>
      <div style={styles.shell}>
        <div style={styles.headerRow}>
          <div>
            <div style={styles.eyebrow}>Sheet Access</div>
            <h1 style={styles.title}>Choose a sheet</h1>
            <p style={styles.subtitle}>
              Create multiple sheets you own, or open a shared sheet where you participate with a role.
            </p>
          </div>
          <button type="button" style={styles.secondaryButton} onClick={handleLogout}>
            Sign Out
          </button>
        </div>

        <div style={styles.createCard}>
          <div>
            <div style={styles.createTitle}>Create a new owned sheet</div>
            <div style={styles.createSubtitle}>Separate personal budgets, projects, or family groups into distinct sheets.</div>
          </div>
          <div style={styles.createActions}>
            <input
              type="text"
              value={newSheetName}
              onChange={(event) => setNewSheetName(event.target.value)}
              placeholder="e.g. Home Budget, Goa Trip, Startup Ops"
              style={styles.createInput}
            />
            <button type="button" style={styles.createButton} onClick={handleCreateSheet} disabled={creatingSheet || !newSheetName.trim()}>
              {creatingSheet ? "Creating..." : "Create Sheet"}
            </button>
          </div>
        </div>

        {acceptedInvite && (
          <div style={styles.successBanner}>
            Invite accepted. Your new shared sheet is now available below.
          </div>
        )}

        {autoAcceptedInvites && (
          <div style={styles.successBanner}>
            Pending invite(s) were automatically accepted. Shared sheet(s) are now available below.
          </div>
        )}

        {error && <div style={styles.errorBanner}>{error}</div>}

        {loading ? (
          <div style={styles.loadingCard}>Loading sheets...</div>
        ) : (
          <div style={styles.sectionsWrap}>
            <section style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Owned Sheets</h2>
                <span style={styles.sectionMeta}>{groupedSheets.owned.length}</span>
              </div>

              {groupedSheets.owned.length === 0 ? (
                <div style={styles.emptyState}>You do not own any sheets yet.</div>
              ) : (
                groupedSheets.owned.map((sheet) => (
                  <button
                    key={sheet.sheetId}
                    type="button"
                    style={styles.sheetCard}
                    onClick={() => openSheet(sheet)}
                    disabled={openingOwnerId === sheet.sheetId}
                  >
                    <div style={styles.sheetCardTop}>
                      <div>
                        <div style={styles.sheetTitle}>{sheet.sheetName}</div>
                        <div style={styles.sheetMeta}>{sheet.ownerName ? `${sheet.ownerName} (Me)` : (sheet.ownerEmail || user?.email || "Owner sheet")}</div>
                      </div>
                      <span style={{ ...styles.roleBadge, ...styles.ownerBadge }}>{sheet.isDefault ? "Default" : "Owner"}</span>
                    </div>
                    <div style={styles.sheetCardBottom}>
                      <span style={styles.sheetHint}>Full access to expenses, budgets, family members, and invites.</span>
                      <span style={styles.openLabel}>{openingOwnerId === sheet.sheetId ? "Opening..." : "Open sheet"}</span>
                    </div>
                  </button>
                ))
              )}
            </section>

            <section style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Shared With You</h2>
                <span style={styles.sectionMeta}>{groupedSheets.shared.length}</span>
              </div>

              {groupedSheets.shared.length === 0 ? (
                <div style={styles.emptyState}>No shared sheets yet. Accept an invite to collaborate.</div>
              ) : (
                groupedSheets.shared.map((sheet) => {
                  const role = formatRole(sheet.role);
                  return (
                    <button
                      key={sheet.sheetId}
                      type="button"
                      style={styles.sheetCard}
                      onClick={() => openSheet(sheet)}
                      disabled={openingOwnerId === sheet.sheetId}
                    >
                      <div style={styles.sheetCardTop}>
                        <div>
                          <div style={styles.sheetTitle}>{sheet.sheetName}</div>
                          <div style={styles.sheetMeta}>{sheet.ownerName ? `${sheet.ownerName} (${sheet.ownerEmail || sheet.ownerId})` : (sheet.ownerEmail || "Shared sheet")}</div>
                        </div>
                        <span style={styles.roleBadge}>{role}</span>
                      </div>
                      <div style={styles.sheetCardBottom}>
                        <span style={styles.sheetHint}>
                          {role === "Admin"
                            ? "Can manage expenses, budgets, family members, and invites."
                            : role === "Member"
                              ? "Can add expenses in this shared sheet."
                              : "Read-only access."}
                        </span>
                        <span style={styles.openLabel}>{openingOwnerId === sheet.sheetId ? "Opening..." : "Open sheet"}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #f4f4f8 0%, #ececf5 100%)",
    padding: "40px 20px",
    color: "#111827",
  },
  shell: {
    maxWidth: 1040,
    margin: "0 auto",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
    marginBottom: 24,
    flexWrap: "wrap",
  },
  eyebrow: {
    display: "inline-block",
    background: "rgba(124,106,255,0.1)",
    color: "#6655ee",
    borderRadius: 999,
    padding: "6px 12px",
    fontSize: 12,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  title: {
    margin: 0,
    fontSize: 40,
    lineHeight: 1.05,
  },
  subtitle: {
    margin: "10px 0 0",
    fontSize: 15,
    lineHeight: 1.6,
    color: "#4b5563",
    maxWidth: 640,
  },
  secondaryButton: {
    borderRadius: 12,
    border: "1px solid rgba(0,0,0,0.08)",
    background: "#ffffff",
    color: "#111827",
    padding: "11px 16px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  successBanner: {
    marginBottom: 16,
    borderRadius: 14,
    background: "rgba(5,150,105,0.08)",
    border: "1px solid rgba(5,150,105,0.18)",
    color: "#047857",
    padding: "14px 16px",
    fontSize: 14,
    fontWeight: 600,
  },
  createCard: {
    marginBottom: 18,
    background: "#ffffff",
    border: "1px solid rgba(0,0,0,0.06)",
    borderRadius: 22,
    padding: 20,
    display: "flex",
    justifyContent: "space-between",
    gap: 16,
    alignItems: "center",
    flexWrap: "wrap",
  },
  createTitle: {
    fontSize: 16,
    fontWeight: 800,
    color: "#111827",
  },
  createSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.5,
  },
  createActions: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    minWidth: "min(100%, 420px)",
    flex: 1,
    justifyContent: "flex-end",
  },
  createInput: {
    flex: 1,
    minWidth: 220,
    borderRadius: 12,
    border: "1px solid rgba(0,0,0,0.1)",
    padding: "12px 14px",
    fontSize: 14,
    background: "#f9fafb",
  },
  createButton: {
    borderRadius: 12,
    border: "none",
    background: "#7c6aff",
    color: "#ffffff",
    padding: "12px 16px",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
  errorBanner: {
    marginBottom: 16,
    borderRadius: 14,
    background: "rgba(220,38,38,0.08)",
    border: "1px solid rgba(220,38,38,0.18)",
    color: "#b91c1c",
    padding: "14px 16px",
    fontSize: 14,
    fontWeight: 600,
  },
  loadingCard: {
    background: "#ffffff",
    border: "1px solid rgba(0,0,0,0.06)",
    borderRadius: 22,
    padding: 28,
    fontSize: 15,
    color: "#4b5563",
  },
  sectionsWrap: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 18,
  },
  section: {
    background: "#ffffff",
    border: "1px solid rgba(0,0,0,0.06)",
    borderRadius: 24,
    padding: 22,
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 800,
  },
  sectionMeta: {
    fontSize: 12,
    fontWeight: 700,
    color: "#6b7280",
    background: "#f3f4f6",
    borderRadius: 999,
    padding: "4px 10px",
  },
  emptyState: {
    borderRadius: 16,
    border: "1px dashed rgba(0,0,0,0.1)",
    background: "#fafafa",
    color: "#6b7280",
    padding: 20,
    fontSize: 14,
    lineHeight: 1.5,
  },
  sheetCard: {
    width: "100%",
    borderRadius: 18,
    border: "1px solid rgba(0,0,0,0.07)",
    background: "linear-gradient(180deg, #ffffff 0%, #fafaff 100%)",
    padding: 18,
    textAlign: "left",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  sheetCardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: 800,
    color: "#111827",
  },
  sheetMeta: {
    marginTop: 4,
    fontSize: 13,
    color: "#6b7280",
  },
  roleBadge: {
    borderRadius: 999,
    background: "rgba(124,106,255,0.12)",
    color: "#6655ee",
    padding: "6px 10px",
    fontSize: 12,
    fontWeight: 700,
    whiteSpace: "nowrap",
  },
  ownerBadge: {
    background: "rgba(5,150,105,0.12)",
    color: "#047857",
  },
  sheetCardBottom: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 10,
  },
  sheetHint: {
    fontSize: 13,
    lineHeight: 1.5,
    color: "#4b5563",
    maxWidth: 420,
  },
  openLabel: {
    fontSize: 13,
    fontWeight: 700,
    color: "#111827",
  },
};