"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://expenses-manger.onrender.com/api";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [step, setStep] = useState<1 | 2>(1); // 1: Register, 2: Verify Email
  const [otp, setOtp] = useState("");
  const [resending, setResending] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("expense-tracker-user");
      if (stored) router.replace("/sheets");
    } catch {}
  }, [router]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) { setError("Please enter your name."); return; }
    if (!email.trim()) { setError("Please enter your email."); return; }
    if (!password) { setError("Please enter a password."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");
      
      setSuccessMsg(data.message);
      setStep(2);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!otp.trim() || otp.length < 6) { setError("Please enter the 6-digit code."); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Verification failed");
      
      window.localStorage.setItem("expense-tracker-user", JSON.stringify(data));
      router.replace("/sheets");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setResending(true);
    try {
      const res = await fetch(`${API_BASE}/auth/resend-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Request failed");
      setSuccessMsg("A new code has been sent!");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to resend code");
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #f4f4f8;
          --surface2: #f0f0f6;
          --border: rgba(0,0,0,0.07);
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
          background: linear-gradient(145deg, #059669 0%, #0891b2 60%, #7c6aff 100%);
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
        .al-steps { display: flex; flex-direction: column; gap: 20px; position: relative; z-index: 1; }
        .al-step { display: flex; align-items: flex-start; gap: 14px; }
        .al-step-num { width: 32px; height: 32px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 800; color: white; flex-shrink: 0; margin-top: 2px; }
        .al-step-body { }
        .al-step-title { color: white; font-size: 15px; font-weight: 600; margin-bottom: 2px; }
        .al-step-desc { color: rgba(255,255,255,0.7); font-size: 13px; line-height: 1.5; }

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
        .auth-subtitle { font-size: 15px; color: var(--text2); margin-bottom: 28px; }

        .form-group { margin-bottom: 14px; }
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

        .auth-error { display: flex; align-items: flex-start; gap: 8px; background: rgba(220,38,38,0.07); border: 1px solid rgba(220,38,38,0.2); border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--red); margin-bottom: 16px; }

        .auth-btn {
          width: 100%; padding: 13px; border-radius: 12px; border: none; margin-top: 4px;
          background: var(--accent); color: white;
          font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700;
          cursor: pointer; transition: all 0.15s; box-shadow: 0 4px 20px var(--accent-glow);
          letter-spacing: 0.1px;
        }
        .auth-btn:hover { background: var(--accent2); transform: translateY(-1px); box-shadow: 0 8px 28px var(--accent-glow); }
        .auth-btn:active { transform: none; }
        .auth-btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }

        .terms-note { font-size: 12px; color: var(--text3); text-align: center; margin-top: 14px; line-height: 1.5; }

        .auth-switch { text-align: center; font-size: 14px; color: var(--text2); margin-top: 20px; }
        .auth-switch a { color: var(--accent2); font-weight: 700; text-decoration: none; }
        .auth-switch a:hover { text-decoration: underline; }

        .strength-bar { height: 4px; border-radius: 2px; background: #eee; margin-top: 6px; overflow: hidden; }
        .strength-fill { height: 100%; border-radius: 2px; transition: all 0.3s; }
      `}</style>

      <div className="auth-page">
        {/* Left panel */}
        <div className="auth-left">
          <div className="al-brand">
            <div className="al-brand-icon">💰</div>
            <span className="al-brand-name">SpendSmart</span>
          </div>
          <h2 className="al-headline">Start your<br />financial journey</h2>
          <p className="al-sub">Join thousands tracking their expenses smarter. Free to use, always.</p>
          <div className="al-steps">
            {[
              { num: "1", title: "Create your account", desc: "Sign up in under 30 seconds with just your name, email and password." },
              { num: "2", title: "Add family members", desc: "Set up profiles for each person so you can track spending per member." },
              { num: "3", title: "Track & budget", desc: "Log expenses, set category budgets, and get actionable insights." },
            ].map((s) => (
              <div key={s.num} className="al-step">
                <div className="al-step-num">{s.num}</div>
                <div className="al-step-body">
                  <div className="al-step-title">{s.title}</div>
                  <div className="al-step-desc">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right form */}
        <div className="auth-right">
          <div className="auth-card">
            {/* Mobile-only logo */}
            <div className="auth-logo-sm">
              <div className="auth-logo-sm-icon">💰</div>
              <span className="auth-logo-sm-text">SpendSmart</span>
            </div>

            <h1 className="auth-title">
              {step === 1 ? "Create Account" : "Verify Email"}
            </h1>
            <p className="auth-subtitle">
              {step === 1 
                ? "Free forever — no credit card needed" 
                : `We've sent a 6-digit code to ${email}`}
            </p>

            {successMsg && !error && (
              <div style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.3)', color: 'var(--green)', padding: '10px 12px', borderRadius: '10px', fontSize: '13px', marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span>✓</span><span>{successMsg}</span>
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleRegister} noValidate>
                {error && (
                  <div className="auth-error">
                    <span>⚠</span><span>{error}</span>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    className="form-input"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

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
                      autoComplete="new-password"
                      placeholder="At least 6 characters"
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
                  {password.length > 0 && (
                    <div className="strength-bar">
                      <div
                        className="strength-fill"
                        style={{
                          width: password.length < 6 ? "33%" : password.length < 10 ? "66%" : "100%",
                          background: password.length < 6 ? "#ef4444" : password.length < 10 ? "#f59e0b" : "#10b981",
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <div className="pw-wrap">
                    <input
                      className="form-input"
                      type={showConfirm ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Repeat password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      style={{ paddingRight: 44 }}
                    />
                    <button
                      type="button"
                      className="pw-toggle"
                      onClick={() => setShowConfirm((v) => !v)}
                      tabIndex={-1}
                    >
                      {showConfirm ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>

                <button className="auth-btn" type="submit" disabled={loading}>
                  {loading ? "Creating account…" : "Create Account →"}
                </button>

                <p className="terms-note">
                  By creating an account you agree to our Terms of Service.
                </p>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} noValidate>
                {error && (
                  <div className="auth-error">
                    <span>⚠</span><span>{error}</span>
                  </div>
                )}
                
                <div className="form-group">
                  <label className="form-label">Verification Code</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="123456"
                    maxLength={6}
                    style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px', fontWeight: '800' }}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    autoFocus
                  />
                </div>

                <button className="auth-btn" type="submit" disabled={loading}>
                  {loading ? "Verifying…" : "Verify & Continue →"}
                </button>

                <div className="auth-switch" style={{ marginTop: '24px' }}>
                  Didn't receive the code?{" "}
                  <button 
                    type="button" 
                    onClick={handleResendOtp} 
                    disabled={resending}
                    style={{ background: 'none', border: 'none', color: 'var(--accent2)', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                  >
                    {resending ? "Sending..." : "Resend"}
                  </button>
                </div>
                
                <div className="auth-switch" style={{ marginTop: '12px' }}>
                  <button 
                    type="button" 
                    onClick={() => setStep(1)} 
                    style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: '13px', cursor: 'pointer' }}
                  >
                    ← Back to Registration
                  </button>
                </div>
              </form>
            )}

            <div className="auth-switch">
              Already have an account?{" "}
              <Link href="/login">Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
