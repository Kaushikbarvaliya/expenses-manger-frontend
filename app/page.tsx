"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const FEATURES = [
  {
    icon: "📊",
    title: "Smart Expense Tracking",
    desc: "Log every expense with category, amount, date, and payment method. Filter by member or category to stay on top of your spending.",
    color: "#7c6aff",
    bg: "rgba(124,106,255,0.1)",
  },
  {
    icon: "🎯",
    title: "Budget Management",
    desc: "Set monthly budgets for each category. Visual progress bars show exactly how much you've spent versus your limits.",
    color: "#2563eb",
    bg: "rgba(37,99,235,0.1)",
  },
  {
    icon: "👨‍👩‍👧",
    title: "Family Member Tracking",
    desc: "Add family members with their relation and assign expenses to each person. See who's spending what at a glance.",
    color: "#059669",
    bg: "rgba(5,150,105,0.1)",
  },
  {
    icon: "🔄",
    title: "Recurring Expenses",
    desc: "Mark subscriptions and regular bills as recurring so you never lose track of your monthly commitments.",
    color: "#d97706",
    bg: "rgba(217,119,6,0.1)",
  },
  {
    icon: "💳",
    title: "Payment Methods",
    desc: "Track expenses across UPI, cash, credit card, and more. Understand your payment habits at a glance.",
    color: "#db2777",
    bg: "rgba(219,39,119,0.1)",
  },
  {
    icon: "📄",
    title: "PDF Export",
    desc: "Export your expense reports as professional PDFs with one click. Perfect for records, reviews, and sharing.",
    color: "#0891b2",
    bg: "rgba(8,145,178,0.1)",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Create Your Account",
    desc: "Sign up in seconds with your email and password. Reset it anytime via a secure OTP email flow.",
    icon: "🔐",
  },
  {
    num: "02",
    title: "Add Family Members",
    desc: "Set up profiles for every family member so you can assign and track expenses per person.",
    icon: "👥",
  },
  {
    num: "03",
    title: "Track & Optimise",
    desc: "Log expenses, set budgets per category, and use insights to make smarter financial decisions every month.",
    icon: "📈",
  },
];

const CATEGORIES = [
  ["🛒", "Groceries"],
  ["🍽️", "Food & Dining"],
  ["⚡", "Utilities"],
  ["🚗", "Transport"],
  ["💊", "Healthcare"],
  ["🎓", "Education"],
  ["🎬", "Entertainment"],
  ["🏠", "Housing"],
  ["👗", "Shopping"],
  ["✈️", "Travel"],
  ["💼", "Business"],
  ["🐾", "Pet Care"],
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #f4f4f8;
          --surface: #ffffff;
          --text: #0f0f1a;
          --text2: #5a5a7a;
          --text3: #9090b0;
          --accent: #7c6aff;
          --accent2: #6655ee;
          --accent-glow: rgba(124,106,255,0.18);
          --border: rgba(0,0,0,0.06);
        }
        html { scroll-behavior: smooth; }
        body { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); overflow-x: hidden; }
        h1,h2,h3,h4 { font-family: 'Syne', sans-serif; }

        /* NAV */
        .ln-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          padding: 0 6%; height: 68px;
          display: flex; align-items: center; justify-content: space-between;
          transition: all 0.3s;
        }
        .ln-nav.scrolled {
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
          box-shadow: 0 2px 16px rgba(0,0,0,0.06);
        }
        .ln-logo { display: flex; align-items: center; gap: 10px; text-decoration: none; color: inherit; }
        .ln-logo-icon { width: 36px; height: 36px; background: var(--accent); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 0 20px var(--accent-glow); }
        .ln-logo-text { font-family:'Syne',sans-serif; font-size: 18px; font-weight: 800; letter-spacing: -0.5px; }
        .ln-nav-links { display: flex; align-items: center; gap: 8px; }
        .ln-btn-ghost { padding: 8px 18px; border-radius: 10px; border: 1px solid var(--border); background: transparent; font-size: 14px; font-weight: 500; cursor: pointer; color: var(--text2); font-family:'DM Sans',sans-serif; text-decoration: none; transition: all 0.15s; }
        .ln-btn-ghost:hover { color: var(--text); background: rgba(0,0,0,0.04); }
        .ln-btn-primary { padding: 8px 20px; border-radius: 10px; border: none; background: var(--accent); color: white; font-size: 14px; font-weight: 600; cursor: pointer; font-family:'DM Sans',sans-serif; text-decoration: none; box-shadow: 0 4px 16px var(--accent-glow); transition: all 0.15s; }
        .ln-btn-primary:hover { background: var(--accent2); transform: translateY(-1px); box-shadow: 0 6px 24px var(--accent-glow); }

        /* HERO */
        .ln-hero {
          min-height: 100vh; display: flex; align-items: center; justify-content: center;
          padding: 100px 6% 80px; text-align: center; position: relative; overflow: hidden;
          background: radial-gradient(ellipse 80% 60% at 50% -10%, rgba(124,106,255,0.12) 0%, transparent 60%),
                      radial-gradient(ellipse 40% 40% at 90% 80%, rgba(219,39,119,0.06) 0%, transparent 50%), var(--bg);
        }
        .ln-hero::before { content:''; position:absolute; top:0; left:0; right:0; height:1px; background: linear-gradient(90deg,transparent,rgba(124,106,255,0.3),transparent); }
        .ln-badge { display:inline-flex; align-items:center; gap:7px; background:rgba(124,106,255,0.1); border:1px solid rgba(124,106,255,0.2); border-radius:20px; padding:6px 14px; font-size:13px; font-weight:500; color:var(--accent2); margin-bottom:24px; }
        .ln-badge-dot { width:7px; height:7px; background:var(--accent); border-radius:50%; animation:lnpulse 2s ease-in-out infinite; }
        @keyframes lnpulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.5; transform:scale(0.8); } }
        .ln-hero-title { font-family:'Syne',sans-serif; font-size:clamp(40px,7vw,72px); font-weight:800; letter-spacing:-2.5px; line-height:1.06; max-width:820px; margin:0 auto 24px; }
        .ln-grad { background:linear-gradient(135deg,var(--accent),#a855f7,#db2777); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
        .ln-hero-sub { font-size:clamp(16px,2vw,19px); color:var(--text2); max-width:540px; margin:0 auto 40px; line-height:1.65; }
        .ln-hero-cta { display:flex; align-items:center; justify-content:center; gap:12px; flex-wrap:wrap; }
        .ln-cta-primary { display:inline-flex; align-items:center; gap:8px; padding:14px 28px; border-radius:14px; border:none; background:var(--accent); color:white; font-size:16px; font-weight:700; cursor:pointer; text-decoration:none; font-family:'Syne',sans-serif; box-shadow:0 8px 32px var(--accent-glow); transition:all 0.2s; letter-spacing:-0.2px; }
        .ln-cta-primary:hover { background:var(--accent2); transform:translateY(-2px); box-shadow:0 14px 40px rgba(124,106,255,0.3); }
        .ln-cta-secondary { display:inline-flex; align-items:center; gap:8px; padding:14px 28px; border-radius:14px; border:1px solid rgba(0,0,0,0.1); background:white; color:var(--text); font-size:16px; font-weight:500; cursor:pointer; text-decoration:none; font-family:'DM Sans',sans-serif; transition:all 0.2s; box-shadow:0 2px 8px rgba(0,0,0,0.06); }
        .ln-cta-secondary:hover { border-color:var(--accent); color:var(--accent2); transform:translateY(-1px); }

        /* MOCKUP */
        .ln-mockup { margin:64px auto 0; max-width:900px; width:100%; }
        .ln-window { background:white; border-radius:20px; box-shadow:0 32px 80px rgba(0,0,0,0.14),0 0 0 1px rgba(0,0,0,0.06); overflow:hidden; }
        .ln-window-bar { background:#f5f5f7; border-bottom:1px solid rgba(0,0,0,0.08); height:38px; display:flex; align-items:center; padding:0 16px; gap:6px; }
        .ln-dot { width:12px; height:12px; border-radius:50%; }
        .ln-window-body { padding:20px; display:grid; grid-template-columns:175px 1fr; gap:16px; min-height:270px; }
        .ln-mock-sidebar { background:#fafafa; border-radius:12px; padding:14px; display:flex; flex-direction:column; gap:6px; }
        .ln-mock-nav { height:28px; border-radius:8px; background:#eee; }
        .ln-mock-nav.act { background:rgba(124,106,255,0.15); }
        .ln-mock-main { display:flex; flex-direction:column; gap:12px; }
        .ln-mock-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
        .ln-mock-stat { background:#f8f8fc; border-radius:12px; padding:14px; }
        .ln-mock-stat-val { font-family:'Syne',sans-serif; font-size:19px; font-weight:800; }
        .ln-mock-stat-lbl { font-size:11px; color:var(--text3); margin-top:3px; }
        .ln-mock-list { background:#f8f8fc; border-radius:12px; padding:14px; flex:1; }
        .ln-mock-list-title { font-size:11px; font-weight:700; font-family:'Syne',sans-serif; color:var(--text3); letter-spacing:0.8px; text-transform:uppercase; margin-bottom:10px; }
        .ln-mock-row { height:36px; background:white; border-radius:8px; margin-bottom:6px; display:flex; align-items:center; padding:0 10px; gap:8px; }
        .ln-mock-icon { width:24px; height:24px; border-radius:6px; flex-shrink:0; display:flex; align-items:center; justify-content:center; font-size:13px; }
        .ln-mock-line { flex:1; height:8px; border-radius:4px; background:#eee; }
        .ln-mock-amt { width:52px; height:10px; border-radius:4px; }

        /* STATS BAND */
        .ln-band { background:var(--accent); padding:42px 6%; display:flex; justify-content:center; flex-wrap:wrap; }
        .ln-band-item { flex:1; min-width:150px; text-align:center; padding:10px 20px; border-right:1px solid rgba(255,255,255,0.15); }
        .ln-band-item:last-child { border-right:none; }
        .ln-band-num { font-family:'Syne',sans-serif; font-size:38px; font-weight:800; color:white; letter-spacing:-1.5px; line-height:1; }
        .ln-band-lbl { font-size:13px; color:rgba(255,255,255,0.72); margin-top:4px; }

        /* FEATURES */
        .ln-features { padding:100px 6%; }
        .ln-section-hd { text-align:center; margin-bottom:60px; }
        .ln-eyebrow { display:inline-block; background:rgba(124,106,255,0.1); color:var(--accent2); font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1.5px; padding:5px 14px; border-radius:20px; margin-bottom:16px; }
        .ln-section-title { font-family:'Syne',sans-serif; font-size:clamp(28px,4vw,44px); font-weight:800; letter-spacing:-1px; line-height:1.15; margin-bottom:16px; }
        .ln-section-sub { font-size:17px; color:var(--text2); max-width:480px; margin:0 auto; line-height:1.6; }
        .ln-grid-6 { display:grid; grid-template-columns:repeat(auto-fit,minmax(285px,1fr)); gap:20px; max-width:1160px; margin:0 auto; }
        .ln-feat-card { background:white; border:1px solid rgba(0,0,0,0.06); border-radius:20px; padding:28px; transition:all 0.25s; position:relative; overflow:hidden; }
        .ln-feat-card::before { content:''; position:absolute; inset:0; opacity:0; background:radial-gradient(ellipse at top left,var(--card-bg,rgba(124,106,255,0.06)) 0%,transparent 60%); transition:opacity 0.3s; }
        .ln-feat-card:hover { transform:translateY(-4px); box-shadow:0 20px 40px rgba(0,0,0,0.08); border-color:rgba(0,0,0,0.1); }
        .ln-feat-card:hover::before { opacity:1; }
        .ln-feat-icon { width:52px; height:52px; border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:24px; margin-bottom:18px; }
        .ln-feat-title { font-family:'Syne',sans-serif; font-size:17px; font-weight:700; margin-bottom:10px; }
        .ln-feat-desc { font-size:14px; color:var(--text2); line-height:1.65; }

        /* HOW IT WORKS */
        .ln-how { padding:100px 6%; background:linear-gradient(180deg,var(--bg) 0%,rgba(124,106,255,0.03) 50%,var(--bg) 100%); }
        .ln-steps { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:32px; max-width:860px; margin:0 auto; position:relative; }
        .ln-steps::before { content:''; position:absolute; top:35px; left:15%; right:15%; height:1px; background:linear-gradient(90deg,transparent,rgba(124,106,255,0.3),transparent); }
        .ln-step { text-align:center; padding:0 16px; position:relative; z-index:1; }
        .ln-step-num { font-family:'Syne',sans-serif; font-size:12px; font-weight:800; color:var(--accent); letter-spacing:1.5px; margin-bottom:14px; }
        .ln-step-icon { width:70px; height:70px; border-radius:22px; background:white; border:1px solid rgba(0,0,0,0.08); box-shadow:0 8px 24px rgba(0,0,0,0.08); display:flex; align-items:center; justify-content:center; font-size:30px; margin:0 auto 20px; }
        .ln-step-title { font-family:'Syne',sans-serif; font-size:19px; font-weight:700; margin-bottom:10px; }
        .ln-step-desc { font-size:14px; color:var(--text2); line-height:1.65; }

        /* CATEGORIES */
        .ln-cats { padding:80px 6%; background:white; }
        .ln-cat-grid { display:flex; flex-wrap:wrap; gap:12px; justify-content:center; max-width:700px; margin:0 auto; }
        .ln-cat-tag { display:inline-flex; align-items:center; gap:8px; background:#f8f8fc; border:1px solid rgba(0,0,0,0.07); border-radius:12px; padding:10px 18px; font-size:14px; font-weight:500; color:var(--text2); transition:all 0.2s; cursor:default; }
        .ln-cat-tag:hover { background:rgba(124,106,255,0.08); border-color:rgba(124,106,255,0.2); color:var(--accent2); transform:translateY(-2px); }
        .ln-cat-tag span { font-size:20px; }

        /* CTA */
        .ln-cta-section { padding:120px 6%; background:radial-gradient(ellipse 80% 80% at 50% 50%,rgba(124,106,255,0.1) 0%,transparent 60%),var(--bg); }
        .ln-cta-card { background:linear-gradient(135deg,var(--accent),#6655ee,#a855f7); border-radius:28px; padding:72px 40px; max-width:800px; margin:0 auto; text-align:center; box-shadow:0 32px 80px rgba(124,106,255,0.3); position:relative; overflow:hidden; }
        .ln-cta-card::before { content:''; position:absolute; top:-50%; right:-20%; width:420px; height:420px; border-radius:50%; background:rgba(255,255,255,0.06); pointer-events:none; }
        .ln-cta-card::after { content:''; position:absolute; bottom:-30%; left:-10%; width:300px; height:300px; border-radius:50%; background:rgba(255,255,255,0.04); pointer-events:none; }
        .ln-cta-title { font-family:'Syne',sans-serif; font-size:clamp(26px,4vw,42px); font-weight:800; letter-spacing:-1px; color:white; margin-bottom:16px; position:relative; z-index:1; }
        .ln-cta-sub { font-size:17px; color:rgba(255,255,255,0.8); margin-bottom:36px; line-height:1.6; position:relative; z-index:1; }
        .ln-cta-btns { display:flex; align-items:center; justify-content:center; gap:12px; flex-wrap:wrap; position:relative; z-index:1; }
        .ln-cta-white { display:inline-flex; align-items:center; gap:8px; padding:14px 30px; border-radius:14px; border:none; background:white; color:var(--accent2); font-size:16px; font-weight:700; cursor:pointer; text-decoration:none; font-family:'Syne',sans-serif; box-shadow:0 8px 24px rgba(0,0,0,0.15); transition:all 0.2s; }
        .ln-cta-white:hover { transform:translateY(-2px); box-shadow:0 14px 32px rgba(0,0,0,0.2); }
        .ln-cta-outline { display:inline-flex; align-items:center; gap:8px; padding:14px 24px; border-radius:14px; border:1.5px solid rgba(255,255,255,0.35); background:transparent; color:white; font-size:16px; font-weight:500; cursor:pointer; text-decoration:none; font-family:'DM Sans',sans-serif; transition:all 0.2s; }
        .ln-cta-outline:hover { background:rgba(255,255,255,0.12); border-color:rgba(255,255,255,0.55); transform:translateY(-1px); }

        /* FOOTER */
        .ln-footer { background:white; border-top:1px solid var(--border); padding:24px 6%; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
        .ln-footer-logo { display:flex; align-items:center; gap:8px; font-family:'Syne',sans-serif; font-size:15px; font-weight:700; }
        .ln-footer-icon { width:28px; height:28px; background:var(--accent); border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:14px; }
        .ln-footer-copy { font-size:13px; color:var(--text3); }
        .ln-footer-links { display:flex; gap:20px; }
        .ln-footer-link { font-size:13px; color:var(--text3); text-decoration:none; transition:color 0.15s; }
        .ln-footer-link:hover { color:var(--accent); }

        @media (max-width: 768px) {
          .ln-window-body { grid-template-columns: 1fr; }
          .ln-mock-sidebar { display:none; }
          .ln-btn-ghost { display:none; }
          .ln-steps::before { display:none; }
          .ln-footer { flex-direction:column; text-align:center; }
          .ln-footer-links { justify-content:center; }
          .ln-band-item { min-width:120px; }
          .ln-cta-card { padding:48px 24px; }
        }
      `}</style>

      {/* NAVBAR */}
      <nav className={`ln-nav${scrolled ? " scrolled" : ""}`}>
        <Link href="/" className="ln-logo">
          <div className="ln-logo-icon">💰</div>
          <span className="ln-logo-text">SpendSmart</span>
        </Link>
        <div className="ln-nav-links">
          <a href="#features" className="ln-btn-ghost">Features</a>
          <a href="#how-it-works" className="ln-btn-ghost">How it works</a>
          <Link href="/login" className="ln-btn-ghost">Log In</Link>
          <Link href="/register" className="ln-btn-primary">Sign Up Free →</Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="ln-hero">
        <div style={{ width: "100%", maxWidth: 1100 }}>
          <div className="ln-badge">
            <span className="ln-badge-dot" />
            Smart Family Finance Tracker
          </div>
          <h1 className="ln-hero-title">
            Take Control of{" "}
            <span className="ln-grad">Every Expense</span>
          </h1>
          <p className="ln-hero-sub">
            Track spending, set budgets, manage family finances — all in one beautifully simple app. Know exactly where your money goes.
          </p>
          <div className="ln-hero-cta">
            <Link href="/register" className="ln-cta-primary">Start Tracking Free →</Link>
            <a href="#features" className="ln-cta-secondary">Explore Features</a>
          </div>

          {/* Browser Mockup */}
          <div className="ln-mockup">
            <div className="ln-window">
              <div className="ln-window-bar">
                <div className="ln-dot" style={{ background: "#ff5f56" }} />
                <div className="ln-dot" style={{ background: "#ffbd2e" }} />
                <div className="ln-dot" style={{ background: "#27c93f" }} />
              </div>
              <div className="ln-window-body">
                <div className="ln-mock-sidebar">
                  {["Dashboard", "Expenses", "Budget", "Family"].map((item, i) => (
                    <div key={item} className={`ln-mock-nav${i === 0 ? " act" : ""}`} style={{ opacity: 1 - i * 0.12 }} />
                  ))}
                </div>
                <div className="ln-mock-main">
                  <div className="ln-mock-stats">
                    <div className="ln-mock-stat">
                      <div className="ln-mock-stat-val" style={{ color: "#7c6aff" }}>₹42,500</div>
                      <div className="ln-mock-stat-lbl">Monthly Budget</div>
                    </div>
                    <div className="ln-mock-stat">
                      <div className="ln-mock-stat-val" style={{ color: "#dc2626" }}>₹28,340</div>
                      <div className="ln-mock-stat-lbl">Spent So Far</div>
                    </div>
                    <div className="ln-mock-stat">
                      <div className="ln-mock-stat-val" style={{ color: "#059669" }}>₹14,160</div>
                      <div className="ln-mock-stat-lbl">Remaining</div>
                    </div>
                  </div>
                  <div className="ln-mock-list">
                    <div className="ln-mock-list-title">Recent Expenses</div>
                    {[
                      { bg: "#fef3c7", icon: "🛒", amt: "rgba(124,106,255,0.2)" },
                      { bg: "#fce7f3", icon: "🍕", amt: "rgba(220,38,38,0.15)" },
                      { bg: "#dcfce7", icon: "⚡", amt: "rgba(5,150,105,0.15)" },
                      { bg: "#ede9fe", icon: "🎬", amt: "rgba(124,106,255,0.2)" },
                    ].map((e, i) => (
                      <div key={i} className="ln-mock-row">
                        <div className="ln-mock-icon" style={{ background: e.bg }}>{e.icon}</div>
                        <div className="ln-mock-line" />
                        <div className="ln-mock-amt" style={{ background: e.amt }} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAND */}
      <div className="ln-band">
        {[
          { num: "₹∞", label: "Track Any Amount" },
          { num: "10+", label: "Expense Categories" },
          { num: "4+", label: "Payment Methods" },
          { num: "100%", label: "Private & Secure" },
        ].map((s) => (
          <div key={s.label} className="ln-band-item">
            <div className="ln-band-num">{s.num}</div>
            <div className="ln-band-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      {/* FEATURES */}
      <section id="features" className="ln-features">
        <div className="ln-section-hd">
          <span className="ln-eyebrow">Everything You Need</span>
          <h2 className="ln-section-title">Powerful features,<br />beautifully simple</h2>
          <p className="ln-section-sub">Every tool you need to manage household finances — from daily expenses to monthly budget planning.</p>
        </div>
        <div className="ln-grid-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="ln-feat-card"
              style={{ "--card-bg": f.bg } as React.CSSProperties}
            >
              <div className="ln-feat-icon" style={{ background: f.bg }}>{f.icon}</div>
              <h3 className="ln-feat-title">{f.title}</h3>
              <p className="ln-feat-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="ln-how">
        <div className="ln-section-hd">
          <span className="ln-eyebrow">Get Started Fast</span>
          <h2 className="ln-section-title">Up and running<br />in 3 simple steps</h2>
        </div>
        <div className="ln-steps">
          {STEPS.map((step) => (
            <div key={step.num} className="ln-step">
              <div className="ln-step-num">STEP {step.num}</div>
              <div className="ln-step-icon">{step.icon}</div>
              <h3 className="ln-step-title">{step.title}</h3>
              <p className="ln-step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES SHOWCASE */}
      <section className="ln-cats">
        <div className="ln-section-hd">
          <span className="ln-eyebrow">All Categories</span>
          <h2 className="ln-section-title">Track every type<br />of expense</h2>
          <p className="ln-section-sub">Pre-built categories cover everything from groceries to entertainment — assign any category you need.</p>
        </div>
        <div className="ln-cat-grid">
          {CATEGORIES.map(([icon, label]) => (
            <div key={label} className="ln-cat-tag">
              <span>{icon}</span>
              {label}
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="ln-cta-section">
        <div className="ln-cta-card">
          <h2 className="ln-cta-title">Ready to take control<br />of your finances?</h2>
          <p className="ln-cta-sub">Start tracking your family's expenses today.<br />Free to use — no credit card required.</p>
          <div className="ln-cta-btns">
            <Link href="/register" className="ln-cta-white">Start Tracking Free →</Link>
            <a href="#features" className="ln-cta-outline">Explore Features</a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="ln-footer">
        <div className="ln-footer-logo">
          <div className="ln-footer-icon">💰</div>
          SpendSmart
        </div>
        <p className="ln-footer-copy">© 2025 SpendSmart. All rights reserved.</p>
        <div className="ln-footer-links">
          <a href="#features" className="ln-footer-link">Features</a>
          <a href="#how-it-works" className="ln-footer-link">How it Works</a>
          <Link href="/login" className="ln-footer-link">Log In</Link>
        </div>
      </footer>
    </>
  );
}
