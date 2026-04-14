"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://expenses-manger.onrender.com/api";

type ForgotStep = "idle" | "sendOtp" | "verifyOtp" | "resetPassword" | "verifyEmail";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Forgot-password flow
  const [forgotStep, setForgotStep] = useState<ForgotStep>("idle");
  const [fpEmail, setFpEmail] = useState("");
  const [fpOtp, setFpOtp] = useState("");
  const [fpNewPassword, setFpNewPassword] = useState("");
  const [fpConfirmPassword, setFpConfirmPassword] = useState("");
  const [fpLoading, setFpLoading] = useState(false);
  const [fpError, setFpError] = useState("");
  const [fpSuccess, setFpSuccess] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("expense-tracker-user");
      if (stored) router.replace("/sheets");
    } catch {}
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      
      if (res.status === 403) {
        setForgotStep("verifyEmail");
        setFpEmail(email.trim().toLowerCase());
        setFpSuccess(data.message);
        return;
      }
      
      if (!res.ok) throw new Error(data.message || "Login failed");
      console.log(data);
      window.localStorage.setItem("expense-tracker-user", JSON.stringify(data));
      router.push("/sheets");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fpEmail.trim()) { setFpError("Email is required."); return; }
    setFpLoading(true);
    setFpError("");
    setFpSuccess("");
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fpEmail.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send OTP");
      setFpSuccess(data.message || "OTP sent to your email!");
      setForgotStep("verifyOtp");
    } catch (err: unknown) {
      setFpError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setFpLoading(false);
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fpOtp) { setFpError("OTP is required."); return; }
    setFpLoading(true);
    setFpError("");
    setFpSuccess("");
    try {
      const res = await fetch(`${API_BASE}/auth/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fpEmail.trim().toLowerCase(), otp: fpOtp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Verification failed");
      
      setFpSuccess("Email verified! Signing you in...");
      setTimeout(() => {
        window.localStorage.setItem("expense-tracker-user", JSON.stringify(data));
        router.replace("/sheets");
      }, 1500);
    } catch (err: unknown) {
      setFpError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setFpLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setFpLoading(true);
    setFpError("");
    setFpSuccess("");
    try {
      const res = await fetch(`${API_BASE}/auth/resend-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fpEmail.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to resend code");
      setFpSuccess("Verification code resent!");
    } catch (err: unknown) {
      setFpError(err instanceof Error ? err.message : "Failed to resend code");
    } finally {
      setFpLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fpOtp || !fpNewPassword || !fpConfirmPassword) { setFpError("All fields are required."); return; }
    if (fpNewPassword !== fpConfirmPassword) { setFpError("Passwords do not match."); return; }
    setFpLoading(true);
    setFpError("");
    setFpSuccess("");
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fpEmail.trim().toLowerCase(), otp: fpOtp, newPassword: fpNewPassword, confirmPassword: fpConfirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to reset password");
      setFpSuccess("Password reset! You can now sign in.");
      setTimeout(() => {
        setForgotStep("idle");
        setFpEmail(""); setFpOtp(""); setFpNewPassword(""); setFpConfirmPassword("");
        setFpSuccess("");
      }, 2000);
    } catch (err: unknown) {
      setFpError(err instanceof Error ? err.message : "Failed to reset password");
    } finally {
      setFpLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #f4f4f8;
          --surface: #ffffff;
          --surface2: #f0f0f6;
          --border: rgba(0,0,0,0.07);
          --border2: rgba(0,0,0,0.12);
          --text: #0f0f1a;
          --text2: #5a5a7a;
          --text3: #9090b0;
          --accent: #7c6aff;
          --accent2: #6655ee;
          --accent-glow: rgba(124,106,255,0.18);
          --red: #dc2626;
          --green: #059669;
        }
        body { font-family: 'DM Sans', sans-serif; background: var(--bg); min-height: 100vh; color: var(--text); }
        h1,h2,h3 { font-family: 'Syne', sans-serif; }

        .auth-page {
          min-height: 100vh; display: flex;
          background: radial-gradient(ellipse 90% 70% at 50% -10%, rgba(124,106,255,0.12) 0%, transparent 60%), var(--bg);
        }

        /* Left panel */
        .auth-left {
          flex: 1; display: none; flex-direction: column; justify-content: center;
          padding: 60px 80px;
          background: linear-gradient(145deg, #7c6aff 0%, #6655ee 40%, #a855f7 100%);
          position: relative; overflow: hidden;
        }
        @media (min-width: 900px) { .auth-left { display: flex; } }
        .auth-left::before {
          content: ''; position: absolute; top: -80px; right: -80px;
          width: 360px; height: 360px; border-radius: 50%;
          background: rgba(255,255,255,0.07); pointer-events: none;
        }
        .auth-left::after {
          content: ''; position: absolute; bottom: -60px; left: -60px;
          width: 260px; height: 260px; border-radius: 50%;
          background: rgba(255,255,255,0.05); pointer-events: none;
        }
        .al-brand { display: flex; align-items: center; gap: 10px; margin-bottom: 60px; }
        .al-brand-icon { width: 40px; height: 40px; background: rgba(255,255,255,0.2); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
        .al-brand-name { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 800; color: white; letter-spacing: -0.5px; }
        .al-headline { font-family: 'Syne', sans-serif; font-size: 38px; font-weight: 800; color: white; line-height: 1.15; letter-spacing: -1.5px; margin-bottom: 20px; position: relative; z-index: 1; }
        .al-sub { font-size: 17px; color: rgba(255,255,255,0.78); line-height: 1.6; margin-bottom: 48px; max-width: 360px; position: relative; z-index: 1; }
        .al-features { display: flex; flex-direction: column; gap: 16px; position: relative; z-index: 1; }
        .al-feat { display: flex; align-items: center; gap: 14px; }
        .al-feat-icon { width: 40px; height: 40px; background: rgba(255,255,255,0.15); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
        .al-feat-text { color: rgba(255,255,255,0.9); font-size: 15px; font-weight: 500; }

        /* Right panel */
        .auth-right {
          flex: 0 0 auto; width: 100%; max-width: 480px; display: flex; flex-direction: column;
          justify-content: center; align-items: center; padding: 40px 24px;
          background: white; min-height: 100vh;
        }
        @media (min-width: 900px) { .auth-right { border-left: 1px solid var(--border); } }

        .auth-card { width: 100%; max-width: 380px; }
        .auth-logo-sm { display: flex; align-items: center; gap: 8px; margin-bottom: 36px; }
        .auth-logo-sm-icon { width: 32px; height: 32px; background: var(--accent); border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 0 20px var(--accent-glow); }
        .auth-logo-sm-text { font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 800; letter-spacing: -0.4px; }
        @media (min-width: 900px) { .auth-logo-sm { display: none; } }

        .auth-title { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 800; letter-spacing: -0.8px; margin-bottom: 6px; }
        .auth-subtitle { font-size: 15px; color: var(--text2); margin-bottom: 32px; }

        .form-group { margin-bottom: 16px; }
        .form-label { display: block; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: var(--text2); margin-bottom: 7px; }
        .form-input {
          width: 100%; background: var(--surface2); border: 1.5px solid var(--border);
          border-radius: 12px; padding: 12px 14px; font-size: 15px; color: var(--text);
          font-family: 'DM Sans', sans-serif; outline: none; transition: all 0.15s;
        }
        .form-input:focus { border-color: var(--accent); background: white; box-shadow: 0 0 0 3px var(--accent-glow); }
        .form-input::placeholder { color: var(--text3); }

        .pw-wrap { position: relative; }
        .pw-toggle { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text3); font-size: 16px; padding: 4px; }
        .pw-toggle:hover { color: var(--text2); }

        .forgot-link { display: block; text-align: right; font-size: 13px; color: var(--accent2); font-weight: 600; text-decoration: none; margin-top: -8px; margin-bottom: 20px; cursor: pointer; }
        .forgot-link:hover { text-decoration: underline; }

        .auth-error { display: flex; align-items: flex-start; gap: 8px; background: rgba(220,38,38,0.07); border: 1px solid rgba(220,38,38,0.2); border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--red); margin-bottom: 16px; }
        .auth-success { display: flex; align-items: flex-start; gap: 8px; background: rgba(5,150,105,0.07); border: 1px solid rgba(5,150,105,0.2); border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--green); margin-bottom: 16px; }

        .auth-btn {
          width: 100%; padding: 13px; border-radius: 12px; border: none;
          background: var(--accent); color: white;
          font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700;
          cursor: pointer; transition: all 0.15s; box-shadow: 0 4px 20px var(--accent-glow);
          letter-spacing: 0.1px;
        }
        .auth-btn:hover { background: var(--accent2); transform: translateY(-1px); box-shadow: 0 8px 28px var(--accent-glow); }
        .auth-btn:active { transform: none; }
        .auth-btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }

        .auth-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; color: var(--text3); font-size: 13px; }
        .auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }

        .auth-switch { text-align: center; font-size: 14px; color: var(--text2); margin-top: 20px; }
        .auth-switch a { color: var(--accent2); font-weight: 700; text-decoration: none; }
        .auth-switch a:hover { text-decoration: underline; }

        .back-link { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text3); cursor: pointer; margin-bottom: 24px; background: none; border: none; padding: 0; font-family: 'DM Sans', sans-serif; }
        .back-link:hover { color: var(--accent2); }

        .otp-input { text-align: center; font-size: 24px; font-family: 'Syne', sans-serif; font-weight: 700; letter-spacing: 8px; }
      `}</style>

      <div className="auth-page">
        {/* Left decorative panel */}
        <div className="auth-left">
          <div className="al-brand">
            <div className="al-brand-icon">💰</div>
            <span className="al-brand-name">SpendSmart</span>
          </div>
          <h2 className="al-headline">Welcome<br />back!</h2>
          <p className="al-sub">Sign in to access your expense dashboard, budgets, and family spending insights.</p>
          <div className="al-features">
            {[
              { icon: "📊", text: "Real-time expense tracking" },
              { icon: "🎯", text: "Budget vs. actual analysis" },
              { icon: "👨‍👩‍👧", text: "Per-member spending breakdown" },
              { icon: "📄", text: "One-click PDF export" },
            ].map((f) => (
              <div key={f.text} className="al-feat">
                <div className="al-feat-icon">{f.icon}</div>
                <span className="al-feat-text">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right auth panel */}
        <div className="auth-right">
          <div className="auth-card">
            {/* Mobile-only logo */}
            <div className="auth-logo-sm">
              <div className="auth-logo-sm-icon">💰</div>
              <span className="auth-logo-sm-text">SpendSmart</span>
            </div>

            {/* ── MAIN LOGIN FORM ── */}
            {forgotStep === "idle" && (
              <>
                <h1 className="auth-title">Sign In</h1>
                <p className="auth-subtitle">Enter your credentials to continue</p>

                <form onSubmit={handleLogin} noValidate>
                  {error && (
                    <div className="auth-error">
                      <span>⚠</span><span>{error}</span>
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      className="form-input"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <div className="pw-wrap">
                      <input
                        className="form-input"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ paddingRight: 44 }}
                      />
                      <button
                        type="button"
                        className="pw-toggle"
                        onClick={() => setShowPassword((v) => !v)}
                        tabIndex={-1}
                      >
                        {showPassword ? "🙈" : "👁️"}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="forgot-link"
                    onClick={() => { setForgotStep("sendOtp"); setFpEmail(email.trim()); setFpError(""); setFpSuccess(""); }}
                  >
                    Forgot password?
                  </button>

                  <button className="auth-btn" type="submit" disabled={loading}>
                    {loading ? "Signing in…" : "Sign In →"}
                  </button>
                </form>

                <div className="auth-switch">
                  Don&apos;t have an account?{" "}
                  <Link href="/register">Create one free</Link>
                </div>
              </>
            )}

            {/* ── FORGOT: SEND OTP ── */}
            {forgotStep === "sendOtp" && (
              <>
                <button className="back-link" onClick={() => { setForgotStep("idle"); setFpError(""); setFpSuccess(""); }}>
                  ← Back to sign in
                </button>
                <h1 className="auth-title">Reset Password</h1>
                <p className="auth-subtitle">We&apos;ll send a 6-digit OTP to your email</p>

                <form onSubmit={handleSendOtp} noValidate>
                  {fpError && <div className="auth-error"><span>⚠</span><span>{fpError}</span></div>}
                  {fpSuccess && <div className="auth-success"><span>✓</span><span>{fpSuccess}</span></div>}

                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      className="form-input"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={fpEmail}
                      onChange={(e) => setFpEmail(e.target.value)}
                    />
                  </div>

                  <button className="auth-btn" type="submit" disabled={fpLoading}>
                    {fpLoading ? "Sending…" : "Send OTP →"}
                  </button>
                </form>
              </>
            )}

            {/* ── FORGOT: VERIFY OTP + NEW PASSWORD ── */}
            {forgotStep === "verifyOtp" && (
              <>
                <button className="back-link" onClick={() => { setForgotStep("sendOtp"); setFpError(""); setFpSuccess(""); }}>
                  ← Back
                </button>
                <h1 className="auth-title">New Password</h1>
                <p className="auth-subtitle">Enter the OTP sent to <strong>{fpEmail}</strong></p>

                <form onSubmit={handleResetPassword} noValidate>
                  {fpError && <div className="auth-error"><span>⚠</span><span>{fpError}</span></div>}
                  {fpSuccess && <div className="auth-success"><span>✓</span><span>{fpSuccess}</span></div>}

                  <div className="form-group">
                    <label className="form-label">OTP Code</label>
                    <input
                      className="form-input otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="••••••"
                      value={fpOtp}
                      onChange={(e) => setFpOtp(e.target.value.replace(/\D/g, ""))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input
                      className="form-input"
                      type="password"
                      autoComplete="new-password"
                      placeholder="At least 6 characters"
                      value={fpNewPassword}
                      onChange={(e) => setFpNewPassword(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Confirm Password</label>
                    <input
                      className="form-input"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Repeat new password"
                      value={fpConfirmPassword}
                      onChange={(e) => setFpConfirmPassword(e.target.value)}
                    />
                  </div>

                  <button className="auth-btn" type="submit" disabled={fpLoading}>
                    {fpLoading ? "Resetting…" : "Reset Password →"}
                  </button>
                </form>

                <div className="auth-switch" style={{ marginTop: 16 }}>
                  Didn&apos;t receive the OTP?{" "}
                  <a href="#" onClick={(e) => { e.preventDefault(); handleSendOtp(e as unknown as React.FormEvent); }}>Resend</a>
                </div>
              </>
            )}

            {/* ── VERIFY EMAIL (Unverified account) ── */}
            {forgotStep === "verifyEmail" && (
              <>
                <button className="back-link" onClick={() => { setForgotStep("idle"); setFpError(""); setFpSuccess(""); }}>
                  ← Back to login
                </button>
                <h1 className="auth-title">Verify Email</h1>
                <p className="auth-subtitle">Enter the verification code sent to <strong>{fpEmail}</strong></p>

                <form onSubmit={handleVerifyEmail} noValidate>
                  {fpError && <div className="auth-error"><span>⚠</span><span>{fpError}</span></div>}
                  {fpSuccess && <div className="auth-success"><span>✓</span><span>{fpSuccess}</span></div>}

                  <div className="form-group">
                    <label className="form-label">Verification Code</label>
                    <input
                      className="form-input otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="••••••"
                      value={fpOtp}
                      onChange={(e) => setFpOtp(e.target.value.replace(/\D/g, ""))}
                    />
                  </div>

                  <button className="auth-btn" type="submit" disabled={fpLoading}>
                    {fpLoading ? "Verifying…" : "Verify & Sign In →"}
                  </button>
                </form>

                <div className="auth-switch" style={{ marginTop: 16 }}>
                  Didn&apos;t receive the code?{" "}
                  <a href="#" onClick={(e) => { e.preventDefault(); handleResendVerification(); }}>Resend</a>
                </div>
              </>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
