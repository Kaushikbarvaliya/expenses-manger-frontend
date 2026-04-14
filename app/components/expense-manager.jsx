"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import AppLayout from "./layout/app-layout";
import ExpenseItem from "./expenses/expense-item";
import AddExpenseModal from "./expenses/add-expense-modal";
import EditExpenseModal from "./expenses/edit-expense-modal";
import AddIncomeModal from "./income/add-income-modal";
import EditIncomeModal from "./income/edit-income-modal";
import IncomeItem from "./income/income-item";
import VoiceExpense from "./VoiceExpense";

// ─── DESIGN TOKENS ──────────────────────────────────────────────────────────
const CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #f4f4f8;
    --surface: #ffffff;
    --surface2: #f0f0f6;
    --surface3: #e8e8f0;
    --border: rgba(0,0,0,0.06);
    --border2: rgba(0,0,0,0.1);
    --text: #0f0f1a;
    --text2: #5a5a7a;
    --text3: #9090b0;
    --accent: #7c6aff;
    --accent2: #6655ee;
    --accent-glow: rgba(124,106,255,0.15);
    --green: #059669;
    --red: #dc2626;
    --amber: #d97706;
    --blue: #2563eb;
    --pink: #db2777;
    --r: 16px;
    --r2: 12px;
    --shadow: 0 4px 24px rgba(0,0,0,0.08);
    --shadow2: 0 2px 8px rgba(0,0,0,0.06);
  }
  body { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; overflow-x: hidden; }
  h1,h2,h3,h4 { font-family: 'Syne', sans-serif; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }
  
  .app { display: flex; min-height: 100vh; }
  
  /* SIDEBAR */
  .sidebar {
    width: 240px; min-height: 100vh; background: var(--surface);
    border-right: 1px solid var(--border); display: flex; flex-direction: column;
    position: fixed; left: 0; top: 0; z-index: 100; transition: transform 0.3s cubic-bezier(.4,0,.2,1);
  }
  .sidebar-logo { padding: 24px 20px 16px; display: flex; align-items: center; gap: 10px; }
  .logo-icon { width: 32px; height: 32px; background: var(--accent); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 0 20px var(--accent-glow); }
  .logo-text { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 17px; letter-spacing: -0.3px; }
  .logo-badge { font-size: 9px; background: var(--accent); color: white; padding: 1px 5px; border-radius: 4px; font-weight: 600; margin-left: 2px; vertical-align: middle; }
  .sidebar-section { padding: 8px 12px 4px; font-size: 10px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: var(--text3); }
  .nav-item {
    display: flex; align-items: center; gap: 10px; padding: 9px 12px; margin: 1px 8px;
    border-radius: var(--r2); cursor: pointer; font-size: 13.5px; font-weight: 500; color: var(--text2);
    transition: all 0.15s; position: relative;
  }
  .nav-item:hover { background: var(--surface2); color: var(--text); }
  .nav-item.active { background: var(--accent-glow); color: var(--accent2); }
  .nav-item.active::before { content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 3px; height: 60%; background: var(--accent); border-radius: 0 2px 2px 0; }
  .nav-badge { margin-left: auto; background: var(--surface3); color: var(--text2); font-size: 10px; font-weight: 600; padding: 1px 6px; border-radius: 10px; }
  .nav-badge.red { background: rgba(248,113,113,0.15); color: var(--red); }
  .sidebar-bottom { margin-top: auto; padding: 16px; border-top: 1px solid var(--border); }
  .user-card { display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: var(--r2); cursor: pointer; }
  .user-card:hover { background: var(--surface2); }
  .avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--pink)); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: white; flex-shrink: 0; }
  .user-info { flex: 1; min-width: 0; }
  .user-name { font-size: 13px; font-weight: 600; truncate: ellipsis; white-space: nowrap; overflow: hidden; }
  .user-plan { font-size: 11px; color: var(--text3); }
  
  /* MAIN */
  .main { flex: 1; margin-left: 240px; padding: 0; min-height: 100vh; display: flex; flex-direction: column; }
  .topbar {
    position: sticky; top: 0; z-index: 50; background: var(--bg); border-bottom: 1px solid var(--border);
    padding: 0 28px; height: 60px; display: flex; align-items: center; gap: 16px;
    backdrop-filter: blur(20px);
  }
  .topbar-title { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 700; flex: 1; }
  .topbar-actions { display: flex; align-items: center; gap: 8px; }
  .icon-btn { width: 36px; height: 36px; border-radius: var(--r2); border: 1px solid var(--border); background: var(--surface); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 15px; transition: all 0.15s; color: var(--text2); }
  .icon-btn:hover { background: var(--surface2); color: var(--text); border-color: var(--border2); }
  .content { padding: 28px; flex: 1; }
  .app-footer {
    border-top: 1px solid var(--border);
    padding: 12px 28px;
    background: var(--surface);
    color: var(--text3);
    font-size: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  /* CARDS */
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); padding: 20px; }
  .card-sm { border-radius: var(--r2); padding: 16px; }
  
  /* GRID */
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
  
  /* STAT CARDS */
  .stat-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--r);
    padding: 20px; position: relative; overflow: hidden; transition: all 0.2s;
  }
  .stat-card:hover { border-color: var(--border2); transform: translateY(-1px); box-shadow: var(--shadow); }
  .stat-label { font-size: 12px; font-weight: 500; color: var(--text3); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
  .stat-value { font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; }
  .stat-sub { font-size: 12px; color: var(--text2); margin-top: 6px; display: flex; align-items: center; gap: 4px; }
  .stat-sub .up { color: var(--green); }
  .stat-sub .down { color: var(--red); }
  .stat-glow { position: absolute; top: -30px; right: -30px; width: 100px; height: 100px; border-radius: 50%; opacity: 0.15; filter: blur(30px); }
  
  /* BUTTONS */
  .btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 16px; border-radius: var(--r2); font-size: 13.5px; font-weight: 500; cursor: pointer; border: none; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
  .btn-primary { background: var(--accent); color: white; box-shadow: 0 0 20px var(--accent-glow); }
  .btn-primary:hover { background: var(--accent2); transform: translateY(-1px); }
  .btn-secondary { background: var(--surface2); color: var(--text); border: 1px solid var(--border); }
  .btn-secondary:hover { background: var(--surface3); }
  .btn-ghost { background: transparent; color: var(--text2); }
  .btn-ghost:hover { background: var(--surface2); color: var(--text); }
  .btn-sm { padding: 6px 12px; font-size: 12px; }
  .btn-danger { background: rgba(248,113,113,0.15); color: var(--red); border: 1px solid rgba(248,113,113,0.2); }
  .btn-danger:hover { background: rgba(248,113,113,0.25); }
  
  /* FAB */
  .fab {
    position: fixed; bottom: 28px; right: 28px; width: 56px; height: 56px;
    background: var(--accent); border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 24px; cursor: pointer; box-shadow: 0 4px 20px var(--accent-glow), 0 0 40px var(--accent-glow);
    z-index: 200; transition: all 0.2s; color: white; border: none;
    animation: fabPulse 3s ease-in-out infinite;
  }
  .fab:hover { transform: scale(1.1) rotate(45deg); box-shadow: 0 6px 30px var(--accent-glow); }
  @keyframes fabPulse { 0%,100% { box-shadow: 0 4px 20px var(--accent-glow), 0 0 0 0 var(--accent-glow); } 50% { box-shadow: 0 4px 20px var(--accent-glow), 0 0 0 8px transparent; } }
  
  /* MODAL */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.55); backdrop-filter: blur(8px);
    z-index: 300; display: flex; align-items: center; justify-content: center; padding: 16px;
    animation: fadeIn 0.15s ease;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .modal {
    background: var(--surface); border: 1px solid var(--border2); border-radius: 24px;
    width: 100%; max-width: 500px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.05);
    animation: slideUp 0.22s cubic-bezier(.4,0,.2,1);
    display: flex; flex-direction: column; max-height: 92vh; overflow: hidden;
  }
  @keyframes slideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
  .modal-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 22px 24px 0; flex-shrink: 0;
  }
  .modal-title { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 700; }
  .modal-subtitle { font-size: 12px; color: var(--text3); margin-top: 1px; }
  .modal-body { flex: 1; overflow-y: auto; padding: 18px 24px 4px; }
  .modal-body::-webkit-scrollbar { width: 3px; }
  .modal-body::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }
  .modal-footer {
    padding: 12px 24px 20px; flex-shrink: 0;
    border-top: 1px solid var(--border);
    display: flex; flex-direction: column; gap: 8px;
  }
  .modal-add-btn {
    width: 100%; padding: 13px; border-radius: 14px; border: none;
    background: var(--accent); color: white;
    font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700;
    cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
    transition: all 0.15s; box-shadow: 0 4px 16px var(--accent-glow);
    letter-spacing: 0.1px;
  }
  .modal-add-btn:hover { background: var(--accent2); transform: translateY(-1px); box-shadow: 0 6px 24px var(--accent-glow); }
  .modal-add-btn:active { transform: translateY(0); }
  .modal-add-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
  .modal-cancel-btn {
    width: 100%; padding: 9px; border-radius: 12px; border: 1px solid var(--border);
    background: transparent; color: var(--text2); font-family: 'DM Sans', sans-serif;
    font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.15s;
  }
  .modal-cancel-btn:hover { background: var(--surface2); color: var(--text); }

  /* INVITE MODAL */
  .invite-tabs { display: flex; gap: 0; background: var(--surface2); border-radius: 10px; padding: 3px; margin-bottom: 16px; }
  .invite-tab { flex: 1; padding: 7px; text-align: center; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; color: var(--text2); transition: all 0.15s; }
  .invite-tab.active { background: white; color: var(--text); box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
  .invite-link-box { display: flex; align-items: center; gap: 8px; background: var(--surface2); border: 1px solid var(--border); border-radius: 12px; padding: 10px 14px; }
  .invite-link-text { flex: 1; font-size: 12px; color: var(--text3); font-family: monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .copy-btn { padding: 5px 12px; border-radius: 8px; border: 1px solid var(--border); background: white; font-size: 12px; font-weight: 600; cursor: pointer; color: var(--accent); transition: all 0.15s; white-space: nowrap; }
  .copy-btn:hover { background: var(--accent); color: white; border-color: var(--accent); }
  .copy-btn.copied { background: var(--green); color: white; border-color: var(--green); }
  .member-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
  .member-row:last-child { border-bottom: none; }
  .member-row-info { flex: 1; min-width: 0; }
  .member-row-name { font-size: 14px; font-weight: 500; }
  .member-row-email { font-size: 12px; color: var(--text3); }
  .role-select { font-size: 12px; padding: 4px 8px; border-radius: 8px; border: 1px solid var(--border); background: var(--surface2); color: var(--text2); cursor: pointer; outline: none; }
  .remove-btn { width: 28px; height: 28px; border-radius: 8px; border: 1px solid rgba(220,38,38,0.2); background: rgba(220,38,38,0.06); color: var(--red); font-size: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
  .remove-btn:hover { background: rgba(220,38,38,0.15); }
  .pending-badge { font-size: 10px; padding: 2px 7px; border-radius: 10px; background: rgba(217,119,6,0.12); color: var(--amber); font-weight: 600; }
  .active-badge { font-size: 10px; padding: 2px 7px; border-radius: 10px; background: rgba(5,150,105,0.12); color: var(--green); font-weight: 600; }
  
  /* FORM */
  .form-group { margin-bottom: 14px; }
  .form-label { font-size: 12px; font-weight: 600; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; display: block; }
  .form-input {
    width: 100%; background: var(--surface2); border: 1px solid var(--border); border-radius: var(--r2);
    padding: 10px 14px; font-size: 14px; color: var(--text); font-family: 'DM Sans', sans-serif;
    outline: none; transition: all 0.15s;
  }
  .form-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); }
  .form-input::placeholder { color: var(--text3); }
  .amount-input-wrap { position: relative; }
  .amount-prefix { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); font-size: 16px; font-weight: 600; color: var(--text2); }
  .amount-input { padding-left: 30px !important; font-size: 22px !important; font-family: 'Syne', sans-serif !important; font-weight: 700 !important; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .form-select { appearance: none; cursor: pointer; }
  
  /* CATEGORY PILLS */
  .cat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .cat-pill {
    display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 4px;
    border-radius: var(--r2); border: 1px solid var(--border); cursor: pointer; transition: all 0.15s;
    font-size: 10px; font-weight: 600; color: var(--text2); text-align: center;
  }
  .cat-pill:hover { border-color: var(--border2); background: var(--surface2); }
  .cat-pill.selected { border-color: var(--accent); background: var(--accent-glow); color: var(--accent2); }
  .cat-icon { font-size: 18px; }
  
  /* EXPENSE LIST */
  .expense-item {
    display: flex; align-items: center; gap: 14px; padding: 14px 0;
    border-bottom: 1px solid var(--border); cursor: pointer; transition: all 0.15s;
    position: relative;
  }
  .expense-item:last-child { border-bottom: none; }
  .expense-item:hover { padding-left: 6px; }
  .expense-cat-icon { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
  .expense-info { flex: 1; min-width: 0; }
  .expense-name { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .expense-meta { font-size: 12px; color: var(--text3); margin-top: 2px; }
  .expense-amount { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; }
  .expense-amount.neg { color: var(--red); }
  .expense-amount.pos { color: var(--green); }
  
  /* CHARTS */
  .chart-bar { display: flex; align-items: flex-end; gap: 6px; height: 80px; }
  .bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .bar { width: 100%; border-radius: 4px 4px 0 0; min-height: 4px; transition: height 0.5s cubic-bezier(.4,0,.2,1); }
  .bar-label { font-size: 10px; color: var(--text3); }
  
  /* PIE CHART */
  .pie-legend { display: flex; flex-direction: column; gap: 8px; }
  .legend-item { display: flex; align-items: center; gap: 10px; font-size: 13px; }
  .legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
  .legend-pct { margin-left: auto; font-weight: 600; font-size: 12px; }
  
  /* INSIGHT CARDS */
  .insight-card { background: var(--surface2); border: 1px solid var(--border); border-radius: var(--r2); padding: 14px; display: flex; gap: 12px; align-items: flex-start; }
  .insight-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
  .insight-text { font-size: 13px; line-height: 1.5; color: var(--text2); }
  .insight-text strong { color: var(--text); }
  
  /* BUDGET BAR */
  .budget-item { margin-bottom: 16px; }
  .budget-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; font-size: 13px; }
  .budget-track { height: 6px; background: var(--surface3); border-radius: 3px; overflow: hidden; }
  .budget-fill { height: 100%; border-radius: 3px; transition: width 0.6s cubic-bezier(.4,0,.2,1); }
  
  /* MEMBER CHIPS */
  .member-chip { display: inline-flex; align-items: center; gap: 6px; background: var(--surface2); border: 1px solid var(--border); border-radius: 20px; padding: 4px 10px 4px 4px; font-size: 12px; cursor: pointer; }
  .member-chip.active { background: var(--accent-glow); border-color: var(--accent); color: var(--accent2); }
  .chip-avatar { width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: white; }
  
  /* SEARCH */
  .search-wrap { position: relative; }
  .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); font-size: 14px; }
  .search-input { padding-left: 36px !important; }
  
  /* TABS */
  .tabs { display: flex; gap: 4px; background: var(--surface2); border-radius: var(--r2); padding: 3px; margin-bottom: 20px; }
  .tab { flex: 1; padding: 7px; text-align: center; border-radius: 9px; font-size: 13px; font-weight: 500; cursor: pointer; color: var(--text2); transition: all 0.15s; }
  .tab.active { background: var(--surface); color: var(--text); box-shadow: var(--shadow2); }
  
  /* TOAST */
  .toast {
    position: fixed; bottom: 100px; right: 28px; background: var(--surface); border: 1px solid var(--border2);
    border-radius: var(--r2); padding: 12px 16px; font-size: 13px; box-shadow: var(--shadow); z-index: 400;
    display: flex; align-items: center; gap: 8px; animation: slideUp 0.2s ease;
  }
  .toast.success { border-color: rgba(52,211,153,0.3); }
  .toast-icon { font-size: 16px; }
  
  /* QUICK AMOUNTS */
  .quick-amounts { display: flex; gap: 6px; flex-wrap: wrap; }
  .quick-amt { padding: 5px 12px; background: var(--surface3); border: 1px solid var(--border); border-radius: 20px; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.15s; color: var(--text2); }
  .quick-amt:hover { background: var(--accent-glow); border-color: var(--accent); color: var(--accent2); }
  
  /* RECURRING BADGE */
  .badge { display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 20px; font-size: 10px; font-weight: 600; }
  .badge-blue { background: rgba(96,165,250,0.15); color: var(--blue); }
  .badge-green { background: rgba(52,211,153,0.15); color: var(--green); }
  .badge-amber { background: rgba(251,191,36,0.15); color: var(--amber); }
  .badge-red { background: rgba(248,113,113,0.15); color: var(--red); }
  
  /* SECTION HEADER */
  .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .section-title { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 700; }
  
  /* PAYMENT METHOD ICONS */
  .pay-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .pay-pill { padding: 8px; border-radius: var(--r2); border: 1px solid var(--border); text-align: center; font-size: 11px; font-weight: 600; cursor: pointer; transition: all 0.15s; color: var(--text2); }
  .pay-pill:hover { border-color: var(--border2); }
  .pay-pill.selected { border-color: var(--accent); background: var(--accent-glow); color: var(--accent2); }
  .pay-emoji { font-size: 16px; display: block; margin-bottom: 3px; }
  
  /* MOBILE OVERLAY */
  .sidebar-overlay { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 99; }
  .hamburger { display: none; }
  
  @media (max-width: 900px) {
    .sidebar { transform: translateX(-100%); }
    .sidebar.open { transform: translateX(0); }
    .sidebar-overlay { display: block; }
    .main { margin-left: 0; }
    .hamburger { display: flex; }
    .grid-4 { grid-template-columns: repeat(2, 1fr); }
    .topbar { padding: 0 16px; }
    .content { padding: 16px; }
    .grid-3, .grid-2 { grid-template-columns: 1fr; }
    .form-row { grid-template-columns: 1fr; }
    .fab { bottom: 20px; right: 20px; }
  }
  
  /* ANIMATIONS */
  .fade-in { animation: fadeIn 0.3s ease; }
  .slide-in { animation: slideUp 0.3s ease; }
  
  .empty-state { text-align: center; padding: 40px 20px; color: var(--text3); }
  .empty-icon { font-size: 40px; margin-bottom: 12px; }
  .empty-text { font-size: 14px; }
  
  select option { background: var(--surface); }
  
  .progress-ring { transform: rotate(-90deg); }
  
  .split-divider { display: flex; align-items: center; gap: 12px; margin: 12px 0; color: var(--text3); font-size: 12px; }
  .split-line { flex: 1; height: 1px; background: var(--border); }
  .auth-error {
    background: rgba(220,38,38,0.08); border: 1px solid rgba(220,38,38,0.22); border-radius: 10px;
    padding: 10px 14px; font-size: 13px; color: var(--red); margin-bottom: 14px;
    display: flex; align-items: flex-start; gap: 8px; line-height: 1.4;
  }
  .auth-switch { text-align: center; font-size: 13px; color: var(--text3); margin-top: 2px; }
  .auth-switch span { color: var(--accent2); cursor: pointer; font-weight: 600; }
  .auth-switch span:hover { text-decoration: underline; }
  .signin-btn {
    width: 100%; padding: 10px 16px; border-radius: var(--r2); border: 1px solid var(--border2);
    background: var(--surface2); font-size: 13.5px; font-weight: 600; color: var(--text);
    cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .signin-btn:hover { background: var(--accent); color: white; border-color: var(--accent); }
`;

// ─── DATA ────────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: "food", label: "Food", icon: "🍔", color: "#f97316" },
  { id: "rent", label: "Rent", icon: "🏠", color: "#8b5cf6" },
  { id: "travel", label: "Travel", icon: "✈️", color: "#3b82f6" },
  { id: "shopping", label: "Shopping", icon: "🛍️", color: "#ec4899" },
  { id: "bills", label: "Bills", icon: "⚡", color: "#eab308" },
  { id: "emi", label: "EMI", icon: "💳", color: "#ef4444" },
  { id: "health", label: "Health", icon: "💊", color: "#10b981" },
  { id: "education", label: "Education", icon: "📚", color: "#06b6d4" },
  { id: "entertainment", label: "Fun", icon: "🎬", color: "#a855f7" },
  { id: "groceries", label: "Grocery", icon: "🛒", color: "#84cc16" },
  { id: "fuel", label: "Fuel", icon: "⛽", color: "#f59e0b" },
  { id: "other", label: "Other", icon: "📦", color: "#64748b" },
];

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", icon: "📲" },
  { id: "card", label: "Card", icon: "💳" },
  { id: "cash", label: "Cash", icon: "💵" },
  { id: "netbanking", label: "NetBank", icon: "🏦" },
  { id: "wallet", label: "Wallet", icon: "👛" },
  { id: "salary", label: "Salary", icon: "💰" },
];

const INCOME_SOURCES = [
  { id: "salary", label: "Salary", icon: "💰", color: "#10b981" },
  { id: "freelance", label: "Freelance", icon: "💻", color: "#3b82f6" },
  { id: "business", label: "Business", icon: "🏢", color: "#8b5cf6" },
  { id: "investments", label: "Investments", icon: "📈", color: "#f59e0b" },
  { id: "rental", label: "Rental", icon: "🏠", color: "#ec4899" },
  { id: "bonus", label: "Bonus", icon: "🎁", color: "#f97316" },
  { id: "other", label: "Other", icon: "➕", color: "#64748b" },
];

const INCOME_SMART_DETECT = {
  salary: "salary",
  paycheck: "salary",
  "freelance": "freelance",
  "upwork": "freelance",
  "fiverr": "freelance",
  dividend: "investments",
  "mutual fund": "investments",
  rent: "rental",
  bonus: "bonus",
};

const SMART_DETECT = {
  swiggy: "food", zomato: "food", mcdonalds: "food", starbucks: "food",
  amazon: "shopping", flipkart: "shopping", myntra: "shopping",
  uber: "travel", ola: "travel", rapido: "travel",
  netflix: "entertainment", spotify: "entertainment", hotstar: "entertainment",
  electricity: "bills", internet: "bills", wifi: "bills", phone: "bills",
  gym: "health", hospital: "health", pharmacy: "health",
};

const MEMBERS = [
  { id: "all", name: "All", color: "#7c6aff" },
  { id: "me", name: "Rahul", color: "#f472b6" },
  { id: "wife", name: "Priya", color: "#34d399" },
  { id: "kid", name: "Aryan", color: "#60a5fa" },
];

const SEED_EXPENSES = [
  { id: 1, name: "Swiggy Dinner", cat: "food", amount: 420, date: "2025-03-26", method: "upi", member: "me", note: "Biryani for two" },
  { id: 2, name: "Electricity Bill", cat: "bills", amount: 1840, date: "2025-03-25", method: "netbanking", member: "me", note: "", recurring: true },
  { id: 3, name: "Amazon Shopping", cat: "shopping", amount: 2399, date: "2025-03-24", method: "card", member: "wife", note: "Shoes" },
  { id: 4, name: "Petrol", cat: "fuel", amount: 500, date: "2025-03-24", method: "cash", member: "me", note: "" },
  { id: 5, name: "Netflix", cat: "entertainment", amount: 649, date: "2025-03-23", method: "card", member: "me", recurring: true },
  { id: 6, name: "Home Rent", cat: "rent", amount: 18000, date: "2025-03-01", method: "netbanking", member: "me", recurring: true },
  { id: 7, name: "Groceries", cat: "groceries", amount: 1200, date: "2025-03-22", method: "upi", member: "wife" },
  { id: 8, name: "School Fees", cat: "education", amount: 4500, date: "2025-03-15", method: "netbanking", member: "kid" },
  { id: 9, name: "Gym Membership", cat: "health", amount: 999, date: "2025-03-01", method: "upi", member: "me", recurring: true },
  { id: 10, name: "Zomato Lunch", cat: "food", amount: 280, date: "2025-03-26", method: "upi", member: "me" },
  { id: 11, name: "Car EMI", cat: "emi", amount: 8500, date: "2025-03-05", method: "netbanking", member: "me", recurring: true },
  { id: 12, name: "Uber Ride", cat: "travel", amount: 180, date: "2025-03-21", method: "upi", member: "wife" },
];

const BUDGETS = { food: 5000, shopping: 3000, entertainment: 1500, travel: 4000, bills: 3000, health: 2000 };

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://expenses-manger.onrender.com/api";

const ROLE_CAPABILITIES = {
  owner: {
    canManageExpenses: true,
    canManageFamily: true,
    canManageBudget: true,
    canInvite: true,
  },
  admin: {
    canManageExpenses: true,
    canManageFamily: true,
    canManageBudget: true,
    canInvite: true,
  },
  member: {
    canManageExpenses: true,
    canManageFamily: false,
    canManageBudget: false,
    canInvite: false,
  },
  viewer: {
    canManageExpenses: false,
    canManageFamily: false,
    canManageBudget: false,
    canInvite: false,
  },
};

function getRoleCapabilities(role) {
  return ROLE_CAPABILITIES[role] || ROLE_CAPABILITIES.member;
}

function fmt(n) { return Number(n).toLocaleString("en-IN"); }

function normalizeExpense(expense) {
  return {
    ...expense,
    id: expense.id || expense._id || expense.id,
    cat: expense.cat || expense.category || "other",
    member: String(
      (expense.familyMember?._id || expense.familyMember?.id || (typeof expense.familyMember === "string" ? expense.familyMember : null)) ||
      (expense.assignedUser?._id || expense.assignedUser?.id || (typeof expense.assignedUser === "string" ? expense.assignedUser : null)) ||
      (expense.user?._id || expense.user?.id || (typeof expense.user === "string" ? expense.user : null)) ||
      "self"
    ),
    memberName: expense.familyMemberName || expense.familyMember?.name || "",
    date: expense.date ? new Date(expense.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
  };
}

function normalizeIncome(income) {
  return {
    ...income,
    id: income.id || income._id || income.id,
    source: income.source || "other",
    member: String(
      (income.familyMember?._id || income.familyMember?.id || (typeof income.familyMember === "string" ? income.familyMember : null)) ||
      (income.assignedUser?._id || income.assignedUser?.id || (typeof income.assignedUser === "string" ? income.assignedUser : null)) ||
      (income.user?._id || income.user?.id || (typeof income.user === "string" ? income.user : null)) ||
      "self"
    ),
    familyMemberName: income.familyMemberName || income.familyMember?.name || "",
    date: income.date ? new Date(income.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
  };
}

function getMonthlyComparisonData(expenses, limit = null) {
  const monthlyTotals = new Map();

  expenses.forEach((expense) => {
    const expenseDate = new Date(expense.date);
    if (Number.isNaN(expenseDate.getTime())) {
      return;
    }

    const month = expenseDate.getMonth();
    const year = expenseDate.getFullYear();
    const key = `${year}-${String(month + 1).padStart(2, "0")}`;

    if (!monthlyTotals.has(key)) {
      monthlyTotals.set(key, {
        key,
        month,
        year,
        date: new Date(year, month, 1),
        total: 0,
      });
    }

    monthlyTotals.get(key).total += Number(expense.amount || 0);
  });

  const buckets = Array.from(monthlyTotals.values()).sort((left, right) => left.date - right.date);
  const hasMultipleYears = new Set(buckets.map((bucket) => bucket.year)).size > 1;
  const selectedBuckets = limit ? buckets.slice(-limit) : buckets;

  return selectedBuckets.map((bucket) => ({
    key: bucket.key,
    month: bucket.month,
    year: bucket.year,
    v: bucket.total,
    m: bucket.date.toLocaleString("en-IN", {
      month: "short",
      ...(hasMultipleYears ? { year: "2-digit" } : {}),
    }),
    label: bucket.date.toLocaleString("en-IN", {
      month: "long",
      year: "numeric",
    }),
  }));
}

function getCategoryInsights(expenses, limit = null) {
  const monthBuckets = getMonthlyComparisonData(expenses);
  if (monthBuckets.length < 2) {
    return [];
  }

  const currentBucket = monthBuckets[monthBuckets.length - 1];
  const previousBucket = monthBuckets[monthBuckets.length - 2];
  const currentMonth = currentBucket.month;
  const currentYear = currentBucket.year;
  const previousMonth = previousBucket.month;
  const previousYear = previousBucket.year;

  const categoryTotals = new Map();
  CATEGORIES.forEach((category) => {
    categoryTotals.set(category.id, { current: 0, previous: 0 });
  });

  expenses.forEach((expense) => {
    const expenseDate = new Date(expense.date);
    if (Number.isNaN(expenseDate.getTime())) {
      return;
    }

    const categoryId = expense.cat || "other";
    if (!categoryTotals.has(categoryId)) {
      categoryTotals.set(categoryId, { current: 0, previous: 0 });
    }

    const totals = categoryTotals.get(categoryId);
    const expenseMonth = expenseDate.getMonth();
    const expenseYear = expenseDate.getFullYear();

    if (expenseMonth === currentMonth && expenseYear === currentYear) {
      totals.current += Number(expense.amount || 0);
    }

    if (expenseMonth === previousMonth && expenseYear === previousYear) {
      totals.previous += Number(expense.amount || 0);
    }
  });

  const insights = Array.from(categoryTotals.entries())
    .map(([categoryId, totals]) => {
      const category = CATEGORIES.find((item) => item.id === categoryId) || CATEGORIES[CATEGORIES.length - 1];
      const amountDiff = totals.current - totals.previous;
      const baseAmount = totals.previous === 0 ? totals.current : totals.previous;
      const percentageDiff = baseAmount === 0 ? 0 : (amountDiff / baseAmount) * 100;

      if (totals.current === 0 && totals.previous === 0) {
        return null;
      }

      if (amountDiff === 0) {
        return {
          id: categoryId,
          icon: "➖",
          bg: "rgba(148,163,184,0.14)",
          text: `<strong>${category.label}</strong> spending stayed flat in <strong>${currentBucket.label}</strong> at <strong>${fmt(totals.current)}</strong> compared to <strong>${previousBucket.label}</strong>.`,
          delta: 0,
        };
      }

      const direction = amountDiff > 0 ? "increased" : "decreased";
      const icon = amountDiff > 0 ? "📈" : "📉";
      const bg = amountDiff > 0 ? "rgba(248,113,113,0.1)" : "rgba(52,211,153,0.1)";
      const pctLabel = `${Math.abs(percentageDiff).toFixed(1).replace(/\.0$/, "")}%`;

      return {
        id: categoryId,
        icon,
        bg,
        text: `<strong>${category.label}</strong> expenses ${direction} by <strong>${pctLabel}</strong> (${fmt(Math.abs(amountDiff))}) in <strong>${currentBucket.label}</strong> compared to <strong>${previousBucket.label}</strong>.`,
        delta: Math.abs(amountDiff),
      };
    })
    .filter(Boolean)
    .sort((left, right) => right.delta - left.delta);

  if (typeof limit === "number" && limit > 0) {
    return insights.slice(0, limit);
  }

  return insights;
}

function SmartInsights({ expenses, limit = null }) {
  const insights = getCategoryInsights(expenses, limit);

  if (!insights.length) {
    return (
      <div className="empty-state" style={{ padding: "24px 12px" }}>
        <div className="empty-icon">💡</div>
        <p className="empty-text">Add expenses across two different months to unlock category comparisons.</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {insights.map((insight) => (
        <div key={insight.id} className="insight-card" style={{ background: insight.bg, border: "none" }}>
          <div className="insight-icon">{insight.icon}</div>
          <p className="insight-text" dangerouslySetInnerHTML={{ __html: insight.text }} />
        </div>
      ))}
    </div>
  );
}

// ─── MINI COMPONENTS ─────────────────────────────────────────────────────────
function PieChart({ data }) {
  const total = data.reduce((s, d) => s + d.v, 0);
  let cumulative = 0;
  const r = 50, cx = 60, cy = 60;
  const slices = data.map(d => {
    const pct = d.v / total;
    const startAngle = cumulative * Math.PI * 2 - Math.PI / 2;
    cumulative += pct;
    const endAngle = cumulative * Math.PI * 2 - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle), y2 = cy + r * Math.sin(endAngle);
    return { ...d, path: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${pct > 0.5 ? 1 : 0},1 ${x2},${y2} Z`, pct };
  });
  return (
    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
      <svg width={120} height={120}>
        {slices.map((s, i) => <path key={i} d={s.path} fill={s.color} opacity={0.9} />)}
        <circle cx={cx} cy={cy} r={28} fill="var(--surface)" />
      </svg>
      <div className="pie-legend" style={{ flex: 1 }}>
        {data.map((d, i) => (
          <div key={i} className="legend-item">
            <span className="legend-dot" style={{ background: d.color }} />
            <span style={{ fontSize: 12, color: "var(--text2)" }}>{d.label}</span>
            <span className="legend-pct" style={{ color: "var(--text)" }}>{fmt(d.v)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.v));
  return (
    <div className="chart-bar">
      {data.map((d, i) => (
        <div key={i} className="bar-col">
          <div className="bar" style={{
            height: `${(d.v / max) * 68}px`,
            background: i === data.length - 1 ? "var(--accent)" : "var(--surface3)",
          }} />
          <span className="bar-label">{d.m}</span>
        </div>
      ))}
    </div>
  );
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function SetBudgetModal({ onClose, onSave, initialBudget }) {
  const now = new Date();
  const [periodType, setPeriodType] = useState(initialBudget?.periodType || "monthly");
  const [month, setMonth] = useState(initialBudget?.month || now.getMonth() + 1);
  const [year, setYear] = useState(initialBudget?.year || now.getFullYear());
  const [totalBudget, setTotalBudget] = useState(initialBudget?.totalBudget || "");
  const [categoryAmounts, setCategoryAmounts] = useState(() => {
    const map = {};
    CATEGORIES.forEach((cat) => {
      const existing = initialBudget?.categories?.find((c) => c.category === cat.id);
      map[cat.id] = existing ? existing.amount : "";
    });
    return map;
  });
  const [saving, setSaving] = useState(false);

  const handleCategoryChange = (categoryId, amount) => {
    setCategoryAmounts((prev) => ({ ...prev, [categoryId]: amount }));
  };

  const totalAllocated = Object.values(categoryAmounts).reduce((sum, v) => sum + Number(v || 0), 0);

  const handleSubmit = async () => {
    const numYear = Number(year);
    const numMonth = periodType === "yearly" ? 1 : Number(month);

    if (numYear < 1970 || numYear > 3000) { alert("Invalid year"); return; }
    if (periodType === "monthly" && (numMonth < 1 || numMonth > 12)) { alert("Invalid month"); return; }
    if (!totalBudget || Number(totalBudget) <= 0) { alert("Total budget must be greater than 0"); return; }

    setSaving(true);
    const payload = {
      periodType,
      month: numMonth,
      year: numYear,
      totalBudget: Number(totalBudget),
      categories: CATEGORIES.map((cat) => ({
        category: cat.id,
        amount: Number(categoryAmounts[cat.id] || 0),
      })),
    };
    const ok = await onSave(payload);
    setSaving(false);
    if (ok) onClose();
  };

  const isEditing = Boolean(initialBudget?._id);
  const canSubmit = Number(totalBudget) > 0 && year >= 1970 && !saving;
  const currentYear = now.getFullYear();
  const yearOptions = Array.from({ length: 10 }, (_, i) => currentYear - 2 + i);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 620 }}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">{isEditing ? "Edit Budget" : "Add New Budget"}</h3>
            <p className="modal-subtitle">Set a monthly or yearly spending limit with category breakdowns.</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ borderRadius: "50%", width: 32, height: 32 }}>✕</button>
        </div>

        <div className="modal-body">
          {/* Period Type Toggle */}
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Budget Period</label>
            <div style={{ display: "flex", gap: 8 }}>
              {[{ id: "monthly", label: "📅 Monthly", desc: "Track per month" }, { id: "yearly", label: "📆 Yearly", desc: "Track full year" }].map(opt => (
                <div
                  key={opt.id}
                  onClick={() => setPeriodType(opt.id)}
                  style={{
                    flex: 1, padding: "12px 14px", borderRadius: 12,
                    border: `2px solid ${periodType === opt.id ? "var(--accent)" : "var(--border)"}`,
                    background: periodType === opt.id ? "var(--accent-glow)" : "var(--surface2)",
                    cursor: "pointer", transition: "all 0.15s",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13, color: periodType === opt.id ? "var(--accent2)" : "var(--text)" }}>{opt.label}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>{opt.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Date Selectors */}
          <div className="form-row" style={{ marginBottom: 16 }}>
            {periodType === "monthly" && (
              <div className="form-group">
                <label className="form-label">Month</label>
                <select className="form-input form-select" value={month} onChange={e => setMonth(Number(e.target.value))}>
                  {MONTH_FULL.map((name, i) => (
                    <option key={i + 1} value={i + 1}>{name}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Year</label>
              <select className="form-input form-select" value={year} onChange={e => setYear(Number(e.target.value))}>
                {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>

          {/* Total Budget */}
          <div className="form-group" style={{ marginBottom: 18 }}>
            <label className="form-label">Total Budget (₹)</label>
            <div className="amount-input-wrap">
              <span className="amount-prefix">₹</span>
              <input
                type="number" min="0" className="form-input amount-input"
                placeholder="0"
                value={totalBudget}
                onChange={(e) => setTotalBudget(e.target.value)}
              />
            </div>
          </div>

          {/* Category breakdown */}
          <div className="section-header" style={{ marginBottom: 10 }}>
            <h4 className="section-title" style={{ fontSize: 14 }}>Category Limits <span style={{ fontWeight: 400, color: "var(--text3)", fontSize: 12 }}>(optional)</span></h4>
            <span style={{ fontSize: 12, color: totalAllocated > Number(totalBudget) ? "var(--red)" : "var(--text3)" }}>
              Allocated: ₹{fmt(totalAllocated)}{Number(totalBudget) > 0 ? ` / ₹${fmt(Number(totalBudget))}` : ""}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {CATEGORIES.map((cat) => (
              <div key={cat.id} className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ textTransform: "none", letterSpacing: 0 }}>
                  {cat.icon} {cat.label}
                </label>
                <input
                  type="number" min="0" className="form-input"
                  placeholder="0"
                  value={categoryAmounts[cat.id] ?? ""}
                  onChange={(e) => handleCategoryChange(cat.id, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-add-btn" onClick={handleSubmit} disabled={!canSubmit}>
            {saving ? "Saving..." : isEditing ? "Update Budget" : "Create Budget"}
          </button>
          <button className="modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// Helper: filter expenses for a given budget period
function filterExpensesForBudget(expenses, budget) {
  return expenses.filter(e => {
    const d = new Date(e.date);
    if (isNaN(d.getTime())) return false;
    const expYear = d.getFullYear();
    const expMonth = d.getMonth() + 1;
    if (budget.periodType === "yearly") return expYear === budget.year;
    return expYear === budget.year && expMonth === budget.month;
  });
}

// Single budget card
function BudgetCard({ budget, expenses, onEdit, onDelete, canManage }) {
  const periodLabel = budget.periodType === "yearly"
    ? `Year ${budget.year}`
    : `${MONTH_FULL[budget.month - 1]} ${budget.year}`;
  const periodIcon = budget.periodType === "yearly" ? "📆" : "📅";

  const scoped = filterExpensesForBudget(expenses, budget);
  const totalSpent = scoped.reduce((s, e) => s + Number(e.amount || 0), 0);
  const totalBudget = Number(budget.totalBudget || 0);
  const remaining = totalBudget - totalSpent;
  const pct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;
  const overBudget = remaining < 0;
  const barColor = pct >= 100 ? "var(--red)" : pct >= 80 ? "var(--amber)" : "var(--green)";

  // Category breakdown (only categories with a budget > 0)
  const catMap = Object.fromEntries((budget.categories || []).map(c => [c.category, Number(c.amount || 0)]));
  const catSpend = {};
  scoped.forEach(e => { catSpend[e.cat] = (catSpend[e.cat] || 0) + Number(e.amount || 0); });
  const budgetedCats = CATEGORIES.filter(c => catMap[c.id] > 0);

  return (
    <div className="card" style={{ position: "relative", overflow: "hidden", transition: "all 0.2s" }}>
      {/* Period badge */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
            <span style={{ fontSize: 16 }}>{periodIcon}</span>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15 }}>{periodLabel}</span>
            <span style={{
              fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 8,
              background: budget.periodType === "yearly" ? "rgba(124,106,255,0.12)" : "rgba(52,211,153,0.12)",
              color: budget.periodType === "yearly" ? "var(--accent2)" : "var(--green)",
            }}>{budget.periodType === "yearly" ? "Yearly" : "Monthly"}</span>
          </div>
          <div style={{ fontSize: 11, color: "var(--text3)" }}>Total Budget: ₹{fmt(totalBudget)}</div>
        </div>
        {canManage && (
          <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
            <button
              onClick={() => onEdit(budget)}
              style={{
                width: 28, height: 28, borderRadius: 8, border: "1px solid var(--border)",
                background: "var(--surface2)", cursor: "pointer", fontSize: 12,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
              title="Edit budget"
            >✏️</button>
            <button
              onClick={() => onDelete(budget)}
              style={{
                width: 28, height: 28, borderRadius: 8,
                border: "1px solid rgba(220,38,38,0.2)",
                background: "rgba(220,38,38,0.06)", color: "var(--red)",
                cursor: "pointer", fontSize: 12,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
              title="Delete budget"
            >🗑</button>
          </div>
        )}
      </div>

      {/* Overall progress */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
          <span style={{ color: "var(--text2)" }}>Spent</span>
          <span style={{ fontWeight: 700, color: overBudget ? "var(--red)" : "var(--text)" }}>₹{fmt(totalSpent)}</span>
        </div>
        <div className="budget-track" style={{ height: 8, marginBottom: 6 }}>
          <div className="budget-fill" style={{ width: `${pct}%`, background: barColor }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
          <span style={{ color: "var(--text3)" }}>{pct.toFixed(0)}% used</span>
          <span style={{ fontWeight: 600, color: overBudget ? "var(--red)" : "var(--green)" }}>
            {overBudget ? `⚠ ₹${fmt(Math.abs(remaining))} over` : `₹${fmt(remaining)} left`}
          </span>
        </div>
      </div>

      {/* Category breakdown */}
      {budgetedCats.length > 0 && (
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Categories</div>
          {budgetedCats.map(cat => {
            const bAmt = catMap[cat.id];
            const sAmt = catSpend[cat.id] || 0;
            const cPct = Math.min((sAmt / bAmt) * 100, 100);
            const cColor = cPct >= 100 ? "var(--red)" : cPct >= 80 ? "var(--amber)" : cat.color;
            return (
              <div key={cat.id} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                  <span>{cat.icon} {cat.label}</span>
                  <span style={{ color: "var(--text2)", fontWeight: 500 }}>₹{fmt(sAmt)} / ₹{fmt(bAmt)}</span>
                </div>
                <div className="budget-track" style={{ height: 4 }}>
                  <div className="budget-fill" style={{ width: `${cPct}%`, background: cColor }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


function AuthModal({ onClose, onSuccess }) {
  const [tab, setTab] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setError("");
  };

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (tab === "register" && !name.trim()) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const endpoint = tab === "login" ? "/auth/login" : "/auth/register";
      const payload = tab === "login"
        ? { email: email.trim(), password }
        : { name: name.trim(), email: email.trim(), password };

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      onSuccess(data);
    } catch (submitError) {
      setError(submitError.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="modal-overlay" onClick={event => event.target === event.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">{tab === "login" ? "Welcome back" : "Create your account"}</h3>
            <p className="modal-subtitle">{tab === "login" ? "Sign in before adding an expense" : "Register before adding your first expense"}</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ borderRadius: "50%", width: 32, height: 32 }}>✕</button>
        </div>

        <div className="modal-body">
          <div className="invite-tabs" style={{ marginBottom: 18 }}>
            <div className={`invite-tab ${tab === "login" ? "active" : ""}`} onClick={() => switchTab("login")}>Sign In</div>
            <div className={`invite-tab ${tab === "register" ? "active" : ""}`} onClick={() => switchTab("register")}>Register</div>
          </div>

          {error && (
            <div className="auth-error">
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          {tab === "register" && (
            <div className="form-group">
              <label className="form-label">Name</label>
              <input
                className="form-input"
                placeholder="Your name"
                value={name}
                onChange={event => setName(event.target.value)}
                onKeyDown={handleKeyDown}
                style={{ borderRadius: 12 }}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              placeholder="you@example.com"
              type="email"
              autoComplete="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              onKeyDown={handleKeyDown}
              style={{ borderRadius: 12 }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Password</label>
            <input
              className="form-input"
              placeholder={tab === "register" ? "At least 6 characters" : "Your password"}
              type="password"
              autoComplete={tab === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={event => setPassword(event.target.value)}
              onKeyDown={handleKeyDown}
              style={{ borderRadius: 12 }}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-add-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? "Please wait..." : tab === "login" ? "Sign In" : "Create Account"}
          </button>
          <p className="auth-switch">
            {tab === "login" ? "No account? " : "Already registered? "}
            <span onClick={() => switchTab(tab === "login" ? "register" : "login")}>
              {tab === "login" ? "Register here" : "Sign in here"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

function ChangePasswordModal({ initialEmail, onClose, onSendOtp, onResetPassword }) {
  const [email, setEmail] = useState(initialEmail || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loadingSendOtp, setLoadingSendOtp] = useState(false);
  const [loadingReset, setLoadingReset] = useState(false);
  const [error, setError] = useState("");

  const handleSendOtp = async () => {
    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    setLoadingSendOtp(true);
    setError("");

    const result = await onSendOtp(email.trim(), { showSuccessToast: true });
    if (!result.ok) {
      setError(result.message || "Failed to send OTP");
    }

    setLoadingSendOtp(false);
  };

  const handleResetPassword = async () => {
    if (!email.trim() || !otp.trim() || !newPassword || !confirmPassword) {
      setError("Please fill all fields");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoadingReset(true);
    setError("");

    const result = await onResetPassword({
      email: email.trim(),
      otp: otp.trim(),
      newPassword,
      confirmPassword,
    });

    if (!result.ok) {
      setError(result.message || "Failed to update password");
      setLoadingReset(false);
      return;
    }

    setLoadingReset(false);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Change Password</h3>
            <p className="modal-subtitle">OTP is sent to your registered email</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ borderRadius: "50%", width: 32, height: 32 }}>✕</button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="auth-error" style={{ marginBottom: 12 }}>
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">OTP</label>
            <input className="form-input" type="text" value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="Enter 6-digit OTP" />
          </div>

          <div className="form-group">
            <label className="form-label">New Password</label>
            <input className="form-input" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="At least 6 characters" />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Confirm Password</label>
            <input className="form-input" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Re-enter new password" />
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-add-btn" onClick={handleResetPassword} disabled={loadingReset || loadingSendOtp}>
            {loadingReset ? "Updating..." : "Update Password"}
          </button>
          <button className="modal-cancel-btn" onClick={handleSendOtp} disabled={loadingSendOtp || loadingReset}>
            {loadingSendOtp ? "Sending OTP..." : "Resend OTP"}
          </button>
          <button className="modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ─── VIEWS ───────────────────────────────────────────────────────────────────
function Dashboard({ expenses, incomes, setShowAdd, members, onRefresh, showToast, setView }) {
  const [totalRecent, setTotalRecent] = useState(0);
  const monthlyData = getMonthlyComparisonData(expenses, 6);
  const incomeMonthlyData = getMonthlyComparisonData(incomes, 6);
  const today = new Date().toISOString().slice(0, 10);
  const todayExpenseTotal = expenses.filter(e => e.date === today).reduce((s, e) => s + e.amount, 0);
  const todayIncomeTotal = incomes.filter(e => e.date === today).reduce((s, e) => s + e.amount, 0);
  const monthExpenseTotal = expenses.reduce((s, e) => s + e.amount, 0);
  const monthIncomeTotal = incomes.reduce((s, e) => s + e.amount, 0);
  const netBalance = monthIncomeTotal - monthExpenseTotal;
  const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - 7);
  const weekExpenseTotal = expenses.filter(e => new Date(e.date) >= weekStart).reduce((s, e) => s + e.amount, 0);
  const weekIncomeTotal = incomes.filter(e => new Date(e.date) >= weekStart).reduce((s, e) => s + e.amount, 0);
  const [filterMember, setFilterMember] = useState("all");

  const catData = CATEGORIES.filter(c => {
    const sum = expenses.filter(e => e.cat === c.id).reduce((s, e) => s + e.amount, 0);
    return sum > 0;
  }).slice(0, 5).map(c => ({
    label: c.label, color: c.color,
    v: expenses.filter(e => e.cat === c.id).reduce((s, e) => s + e.amount, 0)
  }));

  const sourceData = INCOME_SOURCES.filter(s => {
    const sum = incomes.filter(e => e.source === s.id).reduce((s, e) => s + e.amount, 0);
    return sum > 0;
  }).slice(0, 5).map(s => ({
    label: s.label, color: s.color,
    v: incomes.filter(e => e.source === s.id).reduce((s, e) => s + e.amount, 0)
  }));

  const filteredExpenses = String(filterMember) === "all" ? expenses : expenses.filter(e => String(e.member) === String(filterMember));
  const filteredIncomes = String(filterMember) === "all" ? incomes : incomes.filter(e => String(e.member) === String(filterMember));
  const recentExpenses = [...filteredExpenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
  const recentIncomes = [...filteredIncomes].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);

  useEffect(() => {
    setTotalRecent(recentExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0));
  }, [expenses, filterMember]);

  return (
    <div className="fade-in">
      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        {[
          { label: "Today", value: fmt(todayIncomeTotal - todayExpenseTotal), sub: `${incomes.filter(e => e.date === today).length + expenses.filter(e => e.date === today).length} transactions`, color: netBalance >= 0 ? "#10b981" : "#ef4444", glow: netBalance >= 0 ? "#10b981" : "#ef4444" },
          { label: "This Week", value: fmt(weekIncomeTotal - weekExpenseTotal), sub: "Net earnings", color: "#34d399", glow: "#34d399" },
          { label: "Income", value: fmt(monthIncomeTotal), sub: `↑ ${((monthIncomeTotal / (monthIncomeTotal + 1)) * 100).toFixed(0)}% MoM`, color: "#10b981", glow: "#10b981" },
          { label: "Expenses", value: fmt(monthExpenseTotal), sub: "↓ Track spending", color: "#f472b6", glow: "#f472b6" },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-glow" style={{ background: s.glow }} />
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-sub"><span>{s.sub}</span></div>
          </div>
        ))}
      </div>

      <div className="grid-3" style={{ marginBottom: 20 }}>
        {/* Monthly Chart */}
        <div className="card" style={{ gridColumn: "span 1" }}>
          <div className="section-header">
            <h3 className="section-title">Monthly Trend</h3>
            <span style={{ fontSize: 12, color: "var(--text3)" }}>{monthlyData.length || 0} month{monthlyData.length === 1 ? "" : "s"}</span>
          </div>
          <BarChart data={monthlyData.length ? monthlyData : [{ m: "No Data", v: 0 }]} />
        </div>

        {/* Category Pie */}
        <div className="card" style={{ gridColumn: "span 1" }}>
          <div className="section-header">
            <h3 className="section-title">By Category</h3>
          </div>
          <PieChart data={catData} />
        </div>

        {/* Smart Insights */}
        <div className="card" style={{ gridColumn: "span 1" }}>
          <div className="section-header">
            <h3 className="section-title">💡 Insights</h3>
          </div>
          <SmartInsights expenses={expenses} />
        </div>
      </div>

      <div className="grid-2">
        {/* Recent Expenses */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">Recent Expenses</h3>
            <div style={{ display: "flex", gap: 4 }}>
              {(members || []).map(m => (
                <div key={m.id} className={`member-chip ${filterMember === m.id ? "active" : ""}`} onClick={() => setFilterMember(m.id)}>
                  {m.id !== "all" && <div className="chip-avatar" style={{ background: m.color || `hsl(${Math.abs(String(m.id).split("").reduce((a, b) => a + b.charCodeAt(0), 0)) % 360}, 70%, 60%)` }}>{m.name[0]}</div>}
                  {m.id === "all" ? "All" : m.name}
                </div>
              ))}
            </div>
          </div>
          {recentExpenses.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">💸</div><p className="empty-text">No expenses yet. Add your first!</p></div>
          ) : (
            <>
              {recentExpenses.map(e => <ExpenseItem key={e.id} exp={e} categories={CATEGORIES} members={MEMBERS} formatAmount={fmt} capabilities={{ canManageExpenses: true }} onEdit={() => { }} onDelete={() => { }} />)}
              <div className="expense-item" style={{ borderTop: "1px solid var(--border)", marginTop: "12px", paddingTop: "14px", cursor: "default" }}>
                <div className="expense-cat-icon" style={{ background: "transparent" }}></div>
                <div className="expense-info">
                  <div className="expense-name" style={{ fontSize: "15px", fontWeight: "700" }}>Recent Total</div>
                </div>
                <div className="expense-amount" style={{ fontSize: "16px", color: "var(--text)" }}>₹{fmt(totalRecent)}</div>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}

function ExpensesView({ expenses, filterMembers, capabilities, onDelete, onEdit }) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [memberFilter, setMemberFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [totalExpenses, setTotalExpenses] = useState(0);

  const handleExportPdf = () => {
    const rows = [...expenses]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((expense, index) => {
        const catInfo = CATEGORIES.find(c => c.id === expense.cat);
        const mappedMemberName = (filterMembers || []).find(m => m.id === expense.member)?.name;
        const memberLabel = expense.memberName || mappedMemberName || (expense.member === "self" ? "Me" : "Unknown");
        return [
          String(index + 1),
          expense.name || "Expense",
          catInfo?.label || expense.cat,
          Number(expense.amount || 0).toFixed(2),
          memberLabel,
          expense.method ? expense.method.toUpperCase() : "",
          new Date(expense.date).toLocaleDateString("en-IN"),
        ];
      });

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFontSize(16);
    doc.text("Expense List", 40, 40);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString("en-IN")}`, 40, 58);

    autoTable(doc, {
      startY: 74,
      head: [["#", "Name", "Category", "Amount", "Member", "Method", "Date"]],
      body: rows,
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [124, 106, 255] },
      theme: "striped",
      margin: { left: 40, right: 40 },
    });

    const safeDate = new Date().toISOString().slice(0, 10);
    doc.save(`expenses-${safeDate}.pdf`);
  };

  const filtered = expenses.filter(e => {
    const q = search.toLowerCase();
    const memberNameStr = ((filterMembers || MEMBERS).find(m => m.id === e.member)?.name || e.memberName || "").toLowerCase();
    const matchSearch = !q || e.name.toLowerCase().includes(q) || e.cat.toLowerCase().includes(q) || memberNameStr.includes(q);
    const matchCat = catFilter === "all" || e.cat === catFilter;
    const matchMember = String(memberFilter) === "all" || String(e.member) === String(memberFilter);
    return matchSearch && matchCat && matchMember;
  }).sort((a, b) => sortBy === "date" ? new Date(b.date) - new Date(a.date) : b.amount - a.amount);

  useEffect(() => {
    setTotalExpenses(filtered.reduce((sum, e) => sum + Number(e.amount || 0), 0));
  }, [expenses, search, catFilter, memberFilter]);

  return (
    <div className="fade-in">
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div className="search-wrap" style={{ flex: 1, minWidth: 200 }}>
            <span className="search-icon">🔍</span>
            <input className="form-input search-input" placeholder="Search expenses..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-input form-select" style={{ width: 140 }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
          </select>
          <select className="form-input form-select" style={{ width: 130 }} value={memberFilter} onChange={e => setMemberFilter(e.target.value)}>
            {(filterMembers || MEMBERS).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select className="form-input form-select" style={{ width: 120 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="date">By Date</option>
            <option value="amount">By Amount</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={handleExportPdf}>⬇ Export PDF</button>
        </div>
      </div>

      <div className="card">
        <div className="section-header">
          <h3 className="section-title">All Expenses</h3>
          <span style={{ fontSize: 13, color: "var(--text3)" }}>{filtered.length} transactions · {fmt(filtered.reduce((s, e) => s + e.amount, 0))}</span>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🔎</div><p className="empty-text">No expenses match your filters</p></div>
        ) : (
          <>
            {filtered.map(e => <ExpenseItem key={e.id} exp={e} categories={CATEGORIES} members={filterMembers || MEMBERS} formatAmount={fmt} capabilities={capabilities} onEdit={onEdit} onDelete={onDelete} />)}
            <div className="expense-item" style={{ borderTop: "2px solid var(--border)", marginTop: "12px", paddingTop: "16px", cursor: "default" }}>
              <div className="expense-cat-icon" style={{ background: "transparent" }}></div>
              <div className="expense-info">
                <div className="expense-name" style={{ fontSize: "15px", fontWeight: "700" }}>Total Listed Expenses</div>
              </div>
              <div className="expense-amount" style={{ fontSize: "18px", color: "var(--text)", fontWeight: "700" }}>₹{fmt(totalExpenses)}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function IncomesView({ incomes, filterMembers, capabilities, onDelete, onEdit, formatAmount, sources, INCOME_SMART_DETECT }) {
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [memberFilter, setMemberFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");

  const handleExportPdf = () => {
    const rows = [...incomes]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((incomeItem, index) => {
        const sourceInfo = sources.find(s => s.id === incomeItem.source);
        const mappedMemberName = (filterMembers || []).find(m => m.id === incomeItem.member)?.name;
        const memberLabel = incomeItem.familyMemberName || mappedMemberName || (incomeItem.member === "self" ? "Me" : "Unknown");
        return [
          String(index + 1),
          incomeItem.name || "Income",
          sourceInfo?.label || incomeItem.source || "Other",
          Number(incomeItem.amount || 0).toFixed(2),
          memberLabel,
          incomeItem.method ? incomeItem.method.toUpperCase() : "",
          new Date(incomeItem.date).toLocaleDateString("en-IN"),
        ];
      });

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFontSize(16);
    doc.text("Income List", 40, 40);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString("en-IN")}`, 40, 58);

    autoTable(doc, {
      startY: 74,
      head: [["#", "Name", "Source", "Amount", "Member", "Method", "Date"]],
      body: rows,
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [16, 185, 129] },
      theme: "striped",
      margin: { left: 40, right: 40 },
    });

    const safeDate = new Date().toISOString().slice(0, 10);
    doc.save(`incomes-${safeDate}.pdf`);
  };

  const filtered = incomes.filter(e => {
    const q = search.toLowerCase();
    const mappedMemberName = (filterMembers || []).find(m => m.id === e.member)?.name || e.familyMemberName || "";
    const memberNameStr = (mappedMemberName || (e.member === "self" ? "Me" : "Unknown")).toLowerCase();
    const matchSearch = !q || e.name.toLowerCase().includes(q) || e.source.toLowerCase().includes(q) || memberNameStr.includes(q);
    const matchSource = sourceFilter === "all" || e.source === sourceFilter;
    const matchMember = String(memberFilter) === "all" || String(e.member) === String(memberFilter);
    return matchSearch && matchSource && matchMember;
  }).sort((a, b) => sortBy === "date" ? new Date(b.date) - new Date(a.date) : b.amount - a.amount);

  return (
    <div className="fade-in">
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div className="search-wrap" style={{ flex: 1, minWidth: 200 }}>
            <span className="search-icon">🔍</span>
            <input className="form-input search-input" placeholder="Search incomes..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-input form-select" style={{ width: 140 }} value={sourceFilter} onChange={e => setSourceFilter(e.target.value)}>
            <option value="all">All Sources</option>
            {sources.map(s => <option key={s.id} value={s.id}>{s.icon} {s.label}</option>)}
          </select>
          <select className="form-input form-select" style={{ width: 130 }} value={memberFilter} onChange={e => setMemberFilter(e.target.value)}>
            {(filterMembers || MEMBERS).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select className="form-input form-select" style={{ width: 120 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="date">By Date</option>
            <option value="amount">By Amount</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={handleExportPdf}>⬇ Export PDF</button>
        </div>
      </div>

      <div className="card">
        <div className="section-header">
          <h3 className="section-title">All Income</h3>
          <span style={{ fontSize: 13, color: "var(--text3)" }}>{filtered.length} transactions · +{fmt(filtered.reduce((s, e) => s + e.amount, 0))}</span>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🔎</div><p className="empty-text">No income entries match your filters</p></div>
        ) : (
          filtered.map(e => <IncomeItem key={e.id} exp={e} sources={sources} members={filterMembers || MEMBERS} formatAmount={formatAmount} capabilities={capabilities} onEdit={onEdit} onDelete={onDelete} />)
        )}
      </div>
    </div>
  );
}

function InviteMemberModal({ onClose, onSendInvite, currentSheet }) {
  const [tab, setTab] = useState("email");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSendInvite = async () => {
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const result = await onSendInvite({ email: email.trim(), role });
    setLoading(false);

    if (!result.ok) {
      setError(result.message || "Failed to send invite");
      return;
    }

    setInviteLink(result.inviteLink || "");
    setSuccess(result.message || "Invite sent successfully");
    setTab("link");
  };

  const handleCopy = () => {
    if (!inviteLink) return;
    navigator.clipboard.writeText(inviteLink).catch(() => { });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">🤝 Invite Team Member</h3>
            <p className="modal-subtitle">Shared sheet: {currentSheet?.sheetName || currentSheet?.ownerName || "My Sheet"}</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ borderRadius: "50%", width: 32, height: 32 }}>✕</button>
        </div>

        <div className="modal-body">
          {error && <div className="auth-error" style={{ marginBottom: 12 }}><span>⚠</span><span>{error}</span></div>}
          {success && <div style={{ marginBottom: 12, color: "var(--green)", fontSize: 13 }}>{success}</div>}

          <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 16, padding: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 12 }}>
              Invite Options
            </div>

            <div className="invite-tabs">
              {["email", "link"].map(t => (
                <div key={t} className={`invite-tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                  {t === "email" ? "✉️ Email Invite" : "🔗 Secure Link"}
                </div>
              ))}
            </div>

            {tab === "email" ? (
              <div>
                <div className="form-group">
                  <label className="form-label">Member Email</label>
                  <input
                    className="form-input"
                    style={{ borderRadius: 12 }}
                    placeholder="member@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSendInvite()}
                    type="email"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Role</label>
                  <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 8 }}>
                    Sheet creator remains Owner. Invited users can be Admin or Member.
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {[
                      { id: "admin", label: "Admin" },
                      { id: "member", label: "Member" },
                    ].map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setRole(item.id)}
                        style={{
                          flex: 1,
                          padding: "8px 0",
                          textAlign: "center",
                          borderRadius: 10,
                          border: `1px solid ${role === item.id ? "var(--accent)" : "var(--border)"}`,
                          background: role === item.id ? "var(--accent-glow)" : "white",
                          color: role === item.id ? "var(--accent)" : "var(--text2)",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                          transition: "all 0.15s",
                        }}
                      >
                        {item.label}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  className="modal-add-btn"
                  onClick={handleSendInvite}
                  disabled={loading}
                  style={{ borderRadius: 12, fontSize: 14 }}
                >
                  {loading ? "Sending..." : "✉️ Send Invite + Generate Link"}
                </button>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: 13, color: "var(--text2)", marginBottom: 12, lineHeight: 1.5 }}>
                  This secure link is generated when you send an email invite. Share it manually if needed.
                </p>
                <div className="invite-link-box">
                  <span className="invite-link-text">{inviteLink || "Send an invite email to generate a secure link"}</span>
                  <button className={`copy-btn ${copied ? "copied" : ""}`} onClick={handleCopy} disabled={!inviteLink}>
                    {copied ? "✓ Copied!" : "Copy Link"}
                  </button>
                </div>
                <p style={{ fontSize: 11, color: "var(--text3)", marginTop: 10 }}>
                  🔒 Invite links are signed and expire automatically.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-cancel-btn" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

function FamilyView({ expenses, members, onAddMember, onDeleteMember, onOpenInvite, teamSheets, activeSheetId, onSwitchSheet, currentSheet, permissions }) {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onAddMember({ name, relation });
    if (ok) {
      setName("");
      setRelation("");
    }
  };

  return (
    <div className="fade-in">
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-header">
          <h3 className="section-title">Shared Sheets</h3>
          <button className="btn btn-secondary btn-sm" onClick={onOpenInvite} disabled={!permissions.canInvite}>🤝 Invite Member</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
          <select
            className="form-input form-select"
            value={activeSheetId || ""}
            onChange={(e) => onSwitchSheet(e.target.value)}
          >
            {(teamSheets || []).map((sheet) => (
              <option key={sheet.sheetId} value={sheet.sheetId}>
                {sheet.sheetName || sheet.ownerName} {sheet.isOwner ? "(Owned)" : `(${sheet.role})`}
              </option>
            ))}
          </select>
          <div style={{ fontSize: 12, color: "var(--text3)" }}>
            Active role: <strong style={{ color: "var(--text2)", textTransform: "capitalize" }}>{currentSheet?.role || "owner"}</strong> · Choose which shared expense sheet you want to manage.
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-header">
          <h3 className="section-title">Add Family Member</h3>
        </div>
        {!permissions.canManageFamily ? (
          <div style={{ fontSize: 13, color: "var(--text3)" }}>
            Your role cannot add or remove family members in this shared sheet.
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 10 }}>
            <input className="form-input" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
            <input className="form-input" placeholder="Relation (e.g. Wife, Son)" value={relation} onChange={e => setRelation(e.target.value)} />
            <button className="btn btn-primary" type="submit">+ Add</button>
          </form>
        )}
      </div>

      <div className="card">
        <div className="section-header">
          <h3 className="section-title">Family Members</h3>
          <span style={{ fontSize: 13, color: "var(--text3)" }}>{members.length} total</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <th style={{ textAlign: "left", padding: "10px 6px" }}>Name</th>
                <th style={{ textAlign: "left", padding: "10px 6px" }}>Relation</th>
                <th style={{ textAlign: "right", padding: "10px 6px" }}>Spent</th>
                <th style={{ textAlign: "right", padding: "10px 6px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: "16px 6px", color: "var(--text3)", textAlign: "center" }}>No family members yet</td>
                </tr>
              ) : (
                members.map((member) => {
                  const spent = expenses
                    .filter(e => e.member === member.id)
                    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
                  return (
                    <tr key={member.id} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "12px 6px" }}>
                        {member.name}
                        {member.isSystemUser && <span style={{ marginLeft: 8, fontSize: 10, background: "var(--accent-glow)", color: "var(--accent)", padding: "2px 6px", borderRadius: 4, fontWeight: 600 }}>System</span>}
                      </td>
                      <td style={{ padding: "12px 6px", color: "var(--text2)" }}>{member.relation}</td>
                      <td style={{ padding: "12px 6px", textAlign: "right", fontWeight: 600 }}>{fmt(spent)}</td>
                      <td style={{ padding: "12px 6px", textAlign: "right" }}>
                        <button className="btn btn-danger btn-sm" onClick={() => onDeleteMember(member.id)} disabled={!permissions.canManageFamily || member.isSystemUser}>Delete</button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function BudgetView({ expenses, budgets, onAddBudget, onEditBudget, onDeleteBudget, canManageBudget }) {
  const hasBudgets = budgets && budgets.length > 0;

  return (
    <div className="fade-in">
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, margin: 0 }}>Budgets & Goals</h2>
          <p style={{ fontSize: 13, color: "var(--text3)", margin: "4px 0 0" }}>
            {hasBudgets ? `${budgets.length} budget${budgets.length !== 1 ? "s" : ""} active` : "No budgets yet"}
          </p>
        </div>
        {canManageBudget && (
          <button className="btn btn-primary" onClick={onAddBudget} style={{ gap: 6 }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Add Budget
          </button>
        )}
        {!canManageBudget && (
          <span style={{ fontSize: 12, color: "var(--text3)" }}>Read-only access</span>
        )}
      </div>

      {/* Budget cards grid */}
      {hasBudgets ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16, marginBottom: 24 }}>
          {budgets.map(b => (
            <BudgetCard
              key={b._id}
              budget={b}
              expenses={expenses}
              onEdit={onEditBudget}
              onDelete={onDeleteBudget}
              canManage={canManageBudget}
            />
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: "center", padding: "56px 32px" }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>🎯</div>
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No budgets yet</h3>
          <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 20, maxWidth: 340, margin: "0 auto 20px" }}>
            Create your first monthly or yearly budget to start tracking your spending against your limits.
          </p>
          {canManageBudget && (
            <button className="btn btn-primary" onClick={onAddBudget}>+ Create Your First Budget</button>
          )}
        </div>
      )}

      {/* Smart Insights below cards */}
      {hasBudgets && (
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">💡 Smart Insights</h3>
          </div>
          <SmartInsights expenses={expenses} />
        </div>
      )}
    </div>
  );
}

const FREQ_OPTIONS = [
  { id: "monthly", label: "Monthly", multiplier: 1, icon: "📅" },
  { id: "weekly", label: "Weekly", multiplier: 4.33, icon: "🗓️" },
  { id: "yearly", label: "Yearly", multiplier: 1 / 12, icon: "📆" },
  { id: "quarterly", label: "Quarterly", multiplier: 1 / 3, icon: "🗃️" },
];

function getFreqLabel(freq) {
  return FREQ_OPTIONS.find(f => f.id === freq) || FREQ_OPTIONS[0];
}

function getNextDueDate(expense) {
  // next occurrence is 1 period after the expense date
  const base = new Date(expense.date);
  if (isNaN(base.getTime())) return null;
  const freq = expense.frequency || "monthly";
  const next = new Date(base);
  if (freq === "weekly") next.setDate(next.getDate() + 7);
  else if (freq === "yearly") next.setFullYear(next.getFullYear() + 1);
  else if (freq === "quarterly") next.setMonth(next.getMonth() + 3);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

function RecurringView({ expenses, openAddRecurring, capabilities, handleDelete, handleEdit, fmt, CATEGORIES, MEMBERS }) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [freqFilter, setFreqFilter] = useState("all");
  const [paused, setPaused] = useState({});   // id → true/false

  const recurring = expenses.filter(e => e.recurring);

  // enrich with frequency (fallback to monthly if not stored)
  const enriched = recurring.map(e => ({
    ...e,
    frequency: e.frequency || "monthly",
  }));

  // filtered list
  const filtered = enriched.filter(e => {
    const q = search.toLowerCase();
    const memberNameStr = ((MEMBERS).find(m => m.id === e.member)?.name || e.memberName || "").toLowerCase();
    const matchSearch = !q || e.name.toLowerCase().includes(q) || memberNameStr.includes(q);
    const matchCat = catFilter === "all" || e.cat === catFilter;
    const matchFreq = freqFilter === "all" || e.frequency === freqFilter;
    return matchSearch && matchCat && matchFreq;
  }).sort((a, b) => {
    const da = getNextDueDate(a), db = getNextDueDate(b);
    return (da?.getTime() || 0) - (db?.getTime() || 0);
  });

  // stats
  const activeRecurring = enriched.filter(e => !paused[e.id]);
  const monthlyTotal = activeRecurring.reduce((s, e) => {
    const m = getFreqLabel(e.frequency).multiplier;
    return s + e.amount * m;
  }, 0);
  const annualTotal = monthlyTotal * 12;

  // next due across all active
  const nextDueItem = activeRecurring
    .map(e => ({ e, d: getNextDueDate(e) }))
    .filter(x => x.d)
    .sort((a, b) => a.d - b.d)[0];

  const today = new Date();
  const nextDueDays = nextDueItem
    ? Math.ceil((nextDueItem.d - today) / 86400000)
    : null;

  // category breakdown
  const catBreakdown = CATEGORIES
    .map(c => {
      const items = activeRecurring.filter(e => e.cat === c.id);
      const total = items.reduce((s, e) => s + e.amount * getFreqLabel(e.frequency).multiplier, 0);
      return { ...c, total, count: items.length };
    })
    .filter(c => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const maxCat = catBreakdown[0]?.total || 1;

  const usedCats = [...new Set(enriched.map(e => e.cat))];
  const usedFreqs = [...new Set(enriched.map(e => e.frequency))];

  return (
    <div className="fade-in">
      {/* ── Stats Row ── */}
      <div className="grid-3" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-glow" style={{ background: "var(--blue)" }} />
          <div className="stat-label">Monthly Cost</div>
          <div className="stat-value" style={{ color: "var(--blue)" }}>{fmt(Math.round(monthlyTotal))}</div>
          <div className="stat-sub">{activeRecurring.length} active · {paused && Object.values(paused).filter(Boolean).length} paused</div>
        </div>
        <div className="stat-card">
          <div className="stat-glow" style={{ background: "var(--pink)" }} />
          <div className="stat-label">Annual Cost</div>
          <div className="stat-value" style={{ color: "var(--pink)" }}>{fmt(Math.round(annualTotal))}</div>
          <div className="stat-sub">Projected yearly spend</div>
        </div>
        <div className="stat-card">
          <div className="stat-glow" style={{ background: "var(--amber)" }} />
          <div className="stat-label">Next Due</div>
          {nextDueItem ? (
            <>
              <div className="stat-value" style={{ color: "var(--amber)", fontSize: 18 }}>
                {nextDueItem.d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </div>
              <div className="stat-sub">
                {nextDueItem.e.name} · ₹{fmt(nextDueItem.e.amount)}
                {nextDueDays !== null && (
                  <span style={{ marginLeft: 6, color: nextDueDays <= 3 ? "var(--red)" : "var(--text3)" }}>
                    ({nextDueDays <= 0 ? "today" : `in ${nextDueDays}d`})
                  </span>
                )}
              </div>
            </>
          ) : (
            <div className="stat-value" style={{ color: "var(--text3)", fontSize: 16 }}>—</div>
          )}
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div className="grid-2" style={{ marginBottom: 20, alignItems: "start" }}>
        {/* Category Breakdown */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">📊 By Category</h3>
            <span style={{ fontSize: 12, color: "var(--text3)" }}>{catBreakdown.length} categories</span>
          </div>
          {catBreakdown.length === 0 ? (
            <div style={{ fontSize: 13, color: "var(--text3)", padding: "12px 0" }}>No data yet</div>
          ) : catBreakdown.map(c => (
            <div key={c.id} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                <span>{c.icon} {c.label} <span style={{ color: "var(--text3)", fontSize: 11 }}>×{c.count}</span></span>
                <span style={{ fontWeight: 600 }}>₹{fmt(Math.round(c.total))}/mo</span>
              </div>
              <div className="budget-track">
                <div className="budget-fill" style={{ width: `${(c.total / maxCat) * 100}%`, background: c.color }} />
              </div>
            </div>
          ))}
        </div>

        {/* Frequency Summary */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">⏱ By Frequency</h3>
          </div>
          {FREQ_OPTIONS.filter(f => usedFreqs.includes(f.id)).map(f => {
            const items = activeRecurring.filter(e => e.frequency === f.id);
            const total = items.reduce((s, e) => s + e.amount, 0);
            const monthly = items.reduce((s, e) => s + e.amount * f.multiplier, 0);
            return (
              <div key={f.id} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 0", borderBottom: "1px solid var(--border)"
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10, background: "var(--surface2)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0
                }}>{f.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{f.label}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)" }}>{items.length} expense{items.length !== 1 ? "s" : ""} · ₹{fmt(Math.round(total))} each cycle</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, color: "var(--accent)" }}>₹{fmt(Math.round(monthly))}/mo</div>
              </div>
            );
          })}
          {usedFreqs.length === 0 && (
            <div style={{ fontSize: 13, color: "var(--text3)", padding: "12px 0" }}>No recurring expenses yet</div>
          )}
        </div>
      </div>

      {/* ── Full Expense List ── */}
      <div className="card">
        {/* Toolbar */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
          <div className="search-wrap" style={{ flex: 1, minWidth: 180 }}>
            <span className="search-icon">🔍</span>
            <input
              className="form-input search-input"
              placeholder="Search recurring..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          {usedCats.length > 0 && (
            <select className="form-input form-select" style={{ width: 140 }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
              <option value="all">All Categories</option>
              {CATEGORIES.filter(c => usedCats.includes(c.id)).map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
              ))}
            </select>
          )}
          {usedFreqs.length > 1 && (
            <select className="form-input form-select" style={{ width: 130 }} value={freqFilter} onChange={e => setFreqFilter(e.target.value)}>
              <option value="all">All Frequencies</option>
              {FREQ_OPTIONS.filter(f => usedFreqs.includes(f.id)).map(f => (
                <option key={f.id} value={f.id}>{f.icon} {f.label}</option>
              ))}
            </select>
          )}
          <button
            className="btn btn-primary btn-sm"
            onClick={openAddRecurring}
            disabled={!capabilities.canManageExpenses}
          >+ Add Recurring</button>
        </div>

        <div className="section-header">
          <h3 className="section-title">🔄 Recurring Expenses</h3>
          <span style={{ fontSize: 13, color: "var(--text3)" }}>
            {filtered.length} of {recurring.length} shown
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔄</div>
            <p className="empty-text">
              {recurring.length === 0
                ? "No recurring expenses yet. Add your first subscription!"
                : "No matches found. Try adjusting your filters."}
            </p>
          </div>
        ) : (
          filtered.map(e => {
            const nextDue = getNextDueDate(e);
            const daysUntil = nextDue ? Math.ceil((nextDue - today) / 86400000) : null;
            const isPaused = !!paused[e.id];
            const freqInfo = getFreqLabel(e.frequency);
            const catInfo = CATEGORIES.find(c => c.id === e.cat);

            return (
              <div key={e.id} style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 0", borderBottom: "1px solid var(--border)",
                opacity: isPaused ? 0.5 : 1, transition: "opacity 0.2s"
              }}>
                {/* Icon */}
                <div className="expense-cat-icon" style={{ background: catInfo ? `${catInfo.color}22` : "var(--surface2)" }}>
                  {catInfo?.icon || "💸"}
                </div>

                {/* Info */}
                <div className="expense-info">
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="expense-name">{e.name}</span>
                    <span style={{
                      fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 8,
                      background: "rgba(124,106,255,0.12)", color: "var(--accent2)"
                    }}>{freqInfo.icon} {freqInfo.label}</span>
                    {isPaused && (
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 8,
                        background: "rgba(217,119,6,0.12)", color: "var(--amber)"
                      }}>Paused</span>
                    )}
                    {daysUntil !== null && daysUntil <= 3 && !isPaused && (
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 8,
                        background: "rgba(220,38,38,0.12)", color: "var(--red)"
                      }}>Due {daysUntil <= 0 ? "today" : `in ${daysUntil}d`}</span>
                    )}
                  </div>
                  <div className="expense-meta">
                    {catInfo?.label} ·{" "}
                    {nextDue
                      ? `Next: ${nextDue.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
                      : e.date}
                    {e.note ? ` · ${e.note}` : ""}
                  </div>
                </div>

                {/* Amount */}
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div className="expense-amount neg">−₹{fmt(e.amount)}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)" }}>
                    ₹{fmt(Math.round(e.amount * freqInfo.multiplier))}/mo
                  </div>
                </div>

                {/* Actions */}
                {capabilities.canManageExpenses && (
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button
                      title={isPaused ? "Resume" : "Pause"}
                      onClick={() => setPaused(p => ({ ...p, [e.id]: !p[e.id] }))}
                      style={{
                        width: 30, height: 30, borderRadius: 8, border: "1px solid var(--border)",
                        background: "var(--surface2)", cursor: "pointer", fontSize: 13,
                        display: "flex", alignItems: "center", justifyContent: "center"
                      }}
                    >
                      {isPaused ? "▶" : "⏸"}
                    </button>
                    <button
                      title="Edit"
                      onClick={() => handleEdit && handleEdit(e)}
                      style={{
                        width: 30, height: 30, borderRadius: 8, border: "1px solid var(--border)",
                        background: "var(--surface2)", cursor: "pointer", fontSize: 13,
                        display: "flex", alignItems: "center", justifyContent: "center"
                      }}
                    >✏️</button>
                    <button
                      title="Delete"
                      onClick={() => handleDelete(e)}
                      style={{
                        width: 30, height: 30, borderRadius: 8,
                        border: "1px solid rgba(220,38,38,0.2)",
                        background: "rgba(220,38,38,0.06)", color: "var(--red)",
                        cursor: "pointer", fontSize: 13,
                        display: "flex", alignItems: "center", justifyContent: "center"
                      }}
                    >🗑</button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function SettingsView({ user, onOpenAuth, onLogout, onOpenChangePassword }) {
  if (!user) {
    return (
      <div className="fade-in">
        <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
          <div className="section-header"><h3 className="section-title">👤 Profile</h3></div>
          <div className="empty-state" style={{ padding: "28px 12px" }}>
            <div className="empty-icon">🔐</div>
            <p className="empty-text" style={{ marginBottom: 14 }}>Sign in to view your profile details and account settings.</p>
            <button className="btn btn-primary" onClick={onOpenAuth}>Sign In Or Register</button>
          </div>
        </div>
      </div>
    );
  }

  const initials = user.name
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";

  return (
    <div className="fade-in">
      <div className="grid-2">
        <div className="card">
          <div className="section-header"><h3 className="section-title">👤 Profile</h3></div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
            <div className="avatar" style={{ width: 60, height: 60, fontSize: 22, background: "linear-gradient(135deg, var(--accent), var(--pink))" }}>{initials}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{user.name || "User"}</div>
              <div style={{ fontSize: 13, color: "var(--text3)" }}>{user.email || "No email available"}</div>
              <span className="badge badge-green" style={{ marginTop: 4 }}>Logged In</span>
            </div>
          </div>
          <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={user.name || ""} readOnly /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={user.email || ""} readOnly /></div>
          <div className="form-group"><label className="form-label">Account Status</label><input className="form-input" value="Authenticated" readOnly /></div>
          <div className="form-group"><label className="form-label">Currency</label>
            <select className="form-input form-select"><option>₹ INR - Indian Rupee</option><option>$ USD</option><option>€ EUR</option></select>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-danger" onClick={onLogout}>Sign Out</button>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div className="section-header"><h3 className="section-title">🔔 Notifications</h3></div>
            {["Budget alerts", "Weekly summary email", "Monthly report", "Recurring reminders"].map(n => (
              <div key={n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
                <span>{n}</span>
                <div style={{ width: 36, height: 20, background: "var(--accent)", borderRadius: 10, cursor: "pointer", position: "relative" }}>
                  <div style={{ width: 16, height: 16, background: "white", borderRadius: "50%", position: "absolute", right: 2, top: 2 }} />
                </div>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="section-header"><h3 className="section-title">🔐 Security</h3></div>
            <button className="btn btn-secondary" style={{ width: "100%", marginBottom: 8 }} onClick={onOpenChangePassword}>Change Password</button>
            <button className="btn btn-danger" style={{ width: "100%" }}>Delete Account</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────
export default function ExpenseManager() {
  const [view, setView] = useState("expenses");
  const [expenses, setExpenses] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [editingBudget, setEditingBudget] = useState(null); // null = new, object = editing
  const [showSetBudget, setShowSetBudget] = useState(false);
  const [incomes, setIncomes] = useState([]);
  const [showAddIncome, setShowAddIncome] = useState(false);
  const [showAddRecurring, setShowAddRecurring] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  const [teamSheets, setTeamSheets] = useState([]);
  const [activeSheetId, setActiveSheetId] = useState("");
  const pendingAddRef = useRef(false);

  useEffect(() => {
    try {
      const storedUser = window.localStorage.getItem("expense-tracker-user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch {
      setUser(null);
    }
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const getSheetQuery = useCallback((authUser, overrideSheetId = "") => {
    const sheetId = String(overrideSheetId || activeSheetId || "").trim();
    if (!sheetId || !authUser?._id) {
      return "";
    }
    return `?sheetId=${encodeURIComponent(sheetId)}`;
  }, [activeSheetId]);

  const currentSheet = teamSheets.find((sheet) => String(sheet.sheetId) === String(activeSheetId));
  const activeRole = currentSheet?.isOwner ? "owner" : (currentSheet?.role || "owner");
  const capabilities = user?.token
    ? {
      ...getRoleCapabilities(activeRole),
      canManageIncome: true, // map_income permissions
    }
    : getRoleCapabilities("owner");

  const openAddFlow = useCallback(() => {
    if (!user?.token) {
      window.location.href = '/login';
      return;
    }

    if (!capabilities.canManageExpenses) {
      showToast("Your role has read-only access for this sheet", "error");
      return;
    }

    setShowAdd(true);
  }, [user, capabilities]);

  const openAddRecurring = useCallback(() => {
    if (!user?.token) {
      window.location.href = '/login';
      return;
    }

    if (!capabilities.canManageExpenses) {
      showToast("Your role has read-only access for this sheet", "error");
      return;
    }

    setShowAddRecurring(true);
  }, [user, capabilities]);

  const loadExpenses = useCallback(async (authUser) => {
    if (!authUser?.token) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/expenses${getSheetQuery(authUser)}`, {
        headers: {
          Authorization: `Bearer ${authUser.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load expenses");
      }

      setExpenses(data.map(normalizeExpense));
    } catch (error) {
      showToast(error.message || "Could not load expenses", "error");
    }
  }, [getSheetQuery]);

  const loadIncomes = useCallback(async (authUser) => {
    if (!authUser?.token) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/incomes${getSheetQuery(authUser)}`, {
        headers: {
          Authorization: `Bearer ${authUser.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load incomes");
      }

      setIncomes(data.map(normalizeIncome));
    } catch (error) {
      showToast(error.message || "Could not load incomes", "error");
    }
  }, [getSheetQuery]);

  const loadFamilyMembers = useCallback(async (authUser) => {
    if (!authUser?.token) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/family-members${getSheetQuery(authUser)}`, {
        headers: {
          Authorization: `Bearer ${authUser.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load family members");
      }

      setFamilyMembers(data.map((member) => ({
        id: member._id,
        name: member.name,
        relation: member.relation,
        isSystemUser: member.isSystemUser,
      })));
    } catch (error) {
      showToast(error.message || "Could not load family members", "error");
    }
  }, [getSheetQuery]);

  const loadAllBudgets = useCallback(async (authUser) => {
    if (!authUser?.token) return;
    try {
      const response = await fetch(`${API_BASE}/budgets${getSheetQuery(authUser)}`, {
        headers: { Authorization: `Bearer ${authUser.token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to load budgets");
      setBudgets(Array.isArray(data) ? data : []);
    } catch (error) {
      showToast(error.message || "Could not load budgets", "error");
    }
  }, [getSheetQuery]);

  const loadTeamSheets = useCallback(async (authUser) => {
    if (!authUser?.token) {
      setTeamSheets([]);
      setActiveSheetId("");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/team/sheets`, {
        headers: {
          Authorization: `Bearer ${authUser.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load shared sheets");
      }

      setTeamSheets(Array.isArray(data) ? data : []);
      const savedSheetId = window.localStorage.getItem("expense-tracker-active-sheet-id") || window.localStorage.getItem("expense-tracker-active-sheet-owner") || "";
      const normalizedSheets = Array.isArray(data) ? data : [];
      const allowedIds = new Set(normalizedSheets.map((sheet) => String(sheet.sheetId)));
      const fallbackSheetId = String(normalizedSheets[0]?.sheetId || "").trim();
      const nextSheetId = allowedIds.has(savedSheetId) ? savedSheetId : fallbackSheetId;
      setActiveSheetId(nextSheetId);
      if (nextSheetId) {
        window.localStorage.setItem("expense-tracker-active-sheet-id", nextSheetId);
      }
    } catch (error) {
      setTeamSheets([]);
      setActiveSheetId("");
      showToast(error.message || "Could not load shared sheets", "error");
    }
  }, []);

  const refreshAll = useCallback(() => {
    if (user) {
      loadExpenses(user);
      loadIncomes(user);
      loadFamilyMembers(user);
      loadAllBudgets(user);
    }
  }, [user, loadExpenses, loadIncomes, loadFamilyMembers, loadAllBudgets]);

  const handleAuthSuccess = useCallback((authUser) => {
    window.localStorage.setItem("expense-tracker-user", JSON.stringify(authUser));
    setUser(authUser);
    showToast(`Welcome, ${authUser.name}!`);
    loadExpenses(authUser);
    loadFamilyMembers(authUser);
    loadAllBudgets(authUser);
    loadTeamSheets(authUser);

    if (pendingAddRef.current) {
      pendingAddRef.current = false;
      setShowAdd(true);
    }
  }, [loadExpenses, loadFamilyMembers, loadAllBudgets, loadTeamSheets]);

  const router = useRouter();
  const handleLogout = useCallback(() => {
    window.localStorage.removeItem("expense-tracker-user");
    setUser(null);
    setExpenses([]);
    setFamilyMembers([]);
    setBudgets([]);
    setTeamSheets([]);
    setActiveSheetId("");
    window.localStorage.removeItem("expense-tracker-active-sheet-id");
    window.localStorage.removeItem("expense-tracker-active-sheet-owner");
    setShowChangePassword(false);
    showToast("Signed out");
    router.push("/");
  }, [router]);

  const handleSendPasswordResetOtp = useCallback(async (email, options = {}) => {
    const { showSuccessToast = true } = options;

    try {
      const response = await fetch(`${API_BASE}/auth/forgot-password/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (!response.ok) {
        return { ok: false, message: data.message || "Failed to send OTP" };
      }

      if (showSuccessToast) {
        showToast(data.message || "OTP sent to your email");
      }

      return { ok: true, message: data.message };
    } catch (error) {
      return { ok: false, message: error.message || "Failed to send OTP" };
    }
  }, []);

  const handleResetPasswordWithOtp = useCallback(async ({ email, otp, newPassword, confirmPassword }) => {
    try {
      const response = await fetch(`${API_BASE}/auth/forgot-password/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword, confirmPassword }),
      });

      const data = await response.json();
      if (!response.ok) {
        return { ok: false, message: data.message || "Failed to update password" };
      }

      showToast(data.message || "Password updated successfully");
      return { ok: true, message: data.message };
    } catch (error) {
      return { ok: false, message: error.message || "Failed to update password" };
    }
  }, []);

  const openChangePasswordFlow = useCallback(async () => {
    if (!user?.email) {
      showToast("Login required", "error");
      return;
    }

    setShowChangePassword(true);
    const otpResult = await handleSendPasswordResetOtp(user.email, { showSuccessToast: true });
    if (!otpResult.ok) {
      showToast(otpResult.message || "Could not send OTP", "error");
    }
  }, [user, handleSendPasswordResetOtp]);

  const handleSaveBudget = async (payload) => {
    if (!user?.token) { showToast("Login required", "error"); return false; }
    if (!capabilities.canManageBudget) { showToast("Your role cannot update budgets on this sheet", "error"); return false; }

    try {
      const sheetQuery = getSheetQuery(user);
      if (!sheetQuery) { showToast("Please select a sheet before saving the budget", "error"); return false; }

      const response = await fetch(`${API_BASE}/budgets${sheetQuery}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to save budget");

      await loadAllBudgets(user);
      showToast("Budget saved ✓");
      return true;
    } catch (error) {
      showToast(error.message || "Failed to save budget", "error");
      return false;
    }
  };

  const handleDeleteBudget = async (budget) => {
    if (!user?.token) return;
    if (!capabilities.canManageBudget) { showToast("Your role cannot manage budgets on this sheet", "error"); return; }
    const label = budget.periodType === "yearly" ? `Year ${budget.year}` : `${MONTH_FULL[budget.month - 1]} ${budget.year}`;
    if (!confirm(`Delete "${label}" budget?`)) return;

    try {
      const sheetQuery = getSheetQuery(user);
      const response = await fetch(`${API_BASE}/budgets/${budget._id}${sheetQuery}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to delete budget");
      }
      setBudgets(prev => prev.filter(b => b._id !== budget._id));
      showToast("Budget deleted");
    } catch (error) {
      showToast(error.message || "Failed to delete budget", "error");
    }
  };

  const handleDelete = useCallback(async (exp) => {
    if (!confirm(`Delete "${exp.name}" (₹${fmt(exp.amount)})?`)) return;

    if (!user?.token) {
      showToast("Login required", "error");
      return;
    }

    if (!capabilities.canManageExpenses) {
      showToast("Your role cannot delete expenses", "error");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/expenses/${exp.id}${getSheetQuery(user)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to delete expense");
      }

      setExpenses(prev => prev.filter(e => e.id !== exp.id));
      showToast(`"${exp.name}" deleted`);
    } catch (error) {
      showToast(error.message || "Failed to delete expense", "error");
    }
  }, [user, capabilities, getSheetQuery]);

  const handleAddMember = async ({ name, relation }) => {
    if (!user?.token) {
      showToast("Login required", "error");
      return false;
    }

    if (!capabilities.canManageFamily) {
      showToast("Your role cannot manage family members on this sheet", "error");
      return false;
    }

    if (!name.trim() || !relation.trim()) {
      showToast("Name and relation are required", "error");
      return false;
    }

    try {
      const response = await fetch(`${API_BASE}/family-members${getSheetQuery(user)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ name: name.trim(), relation: relation.trim() }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to add family member");
      }

      setFamilyMembers(prev => [{ id: data._id, name: data.name, relation: data.relation }, ...prev]);
      showToast("Family member added");
      return true;
    } catch (error) {
      showToast(error.message || "Failed to add family member", "error");
      return false;
    }
  };

  const handleDeleteMember = async (memberId) => {
    if (!user?.token) {
      return;
    }

    if (!capabilities.canManageFamily) {
      showToast("Your role cannot remove family members on this sheet", "error");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/family-members/${memberId}${getSheetQuery(user)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to delete family member");
      }

      setFamilyMembers(prev => prev.filter(member => member.id !== memberId));
      showToast("Family member deleted");
    } catch (error) {
      showToast(error.message || "Failed to delete family member", "error");
    }
  };

  const handleUpdate = async (updatedExp) => {
    if (!user?.token) {
      showToast("Login required", "error");
      return false;
    }

    if (!capabilities.canManageExpenses) {
      showToast("Your role has read-only access for this sheet", "error");
      return false;
    }

    try {
      const response = await fetch(`${API_BASE}/expenses/${updatedExp.id}${getSheetQuery(user)}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          ...updatedExp,
          category: updatedExp.cat,
          memberId: updatedExp.member,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to update expense");
      }

      const updatedExpenseData = normalizeExpense(data);
      // Force full reload to ensure all fields sync (name, category, etc.)
      setExpenses(prev => prev.map(e => e.id === updatedExp.id ? updatedExpenseData : e));
      // Reload full list to sync backend state
      loadExpenses(user);
      showToast(`✓ ${updatedExpenseData.name} updated!`);
      return true;
    } catch (error) {
      showToast(error.message || "Failed to update expense", "error");
      return false;
    }
  };

  const handleEdit = (exp) => {
    setEditingExpense(exp);
  };

  const handleAddExpense = async (exp) => {
    if (!user?.token) {
      window.location.href = '/login';
      return false;
    }

    if (!capabilities.canManageExpenses) {
      showToast("Your role has read-only access for this sheet", "error");
      return false;
    }

    try {
      const response = await fetch(`${API_BASE}/expenses${getSheetQuery(user)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          ...exp,
          category: exp.cat,
          memberId: exp.member,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to create expense");
      }

      const createdExpense = normalizeExpense(data);
      setExpenses(prev => [createdExpense, ...prev]);
      showToast(`✓ ${createdExpense.name} — ${fmt(createdExpense.amount)} added!`);
      return true;
    } catch (error) {
      showToast(error.message || "Failed to create expense", "error");
      return false;
    }
  };

  const handleAddIncome = async (income) => {
    if (!user?.token) {
      window.location.href = '/login';
      return false;
    }

    if (!capabilities.canManageIncome) {
      showToast("Your role has read-only access for this sheet", "error");
      return false;
    }

    try {
      const response = await fetch(`${API_BASE}/incomes${getSheetQuery(user)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          ...income,
          memberId: income.member,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to create income");
      }

      const createdIncome = normalizeIncome(data);
      setIncomes(prev => [createdIncome, ...prev]);
      showToast(`✓ +${fmt(createdIncome.amount)} ${createdIncome.name || createdIncome.source} added!`);
      return true;
    } catch (error) {
      showToast(error.message || "Failed to create income", "error");
      return false;
    }
  };

  const handleDeleteIncome = useCallback(async (inc) => {
    if (!confirm(`Delete "${inc.name}" (+₹${fmt(inc.amount)})?`)) return;

    if (!user?.token) {
      showToast("Login required", "error");
      return;
    }

    if (!capabilities.canManageIncome) {
      showToast("Your role cannot delete incomes", "error");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/incomes/${inc.id}${getSheetQuery(user)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to delete income");
      }

      setIncomes(prev => prev.filter(e => e.id !== inc.id));
      showToast(`"${inc.name}" deleted`);
    } catch (error) {
      showToast(error.message || "Failed to delete income", "error");
    }
  }, [user, capabilities, getSheetQuery]);

  const handleEditIncome = (inc) => {
    setEditingIncome(inc);
  };

  const handleUpdateIncome = async (updatedInc) => {
    if (!user?.token) {
      showToast("Login required", "error");
      return false;
    }

    if (!capabilities.canManageIncome) {
      showToast("Your role has read-only access for this sheet", "error");
      return false;
    }

    try {
      const response = await fetch(`${API_BASE}/incomes/${updatedInc.id}${getSheetQuery(user)}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          ...updatedInc,
          memberId: updatedInc.member,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to update income");
      }

      const updatedIncomeData = normalizeIncome(data);
      setIncomes(prev => prev.map(e => e.id === updatedInc.id ? updatedIncomeData : e));
      loadIncomes(user);
      showToast(`✓ ${updatedIncomeData.name} updated!`);
      return true;
    } catch (error) {
      showToast(error.message || "Failed to update income", "error");
      return false;
    }
  };

  const handleSendTeamInvite = async ({ email, role }) => {
    if (!user?.token) {
      return { ok: false, message: "Login required" };
    }

    if (!capabilities.canInvite) {
      return { ok: false, message: "Your role cannot send invites for this sheet" };
    }

    try {
      const response = await fetch(`${API_BASE}/team/invite${getSheetQuery(user)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ email, role }),
      });

      const data = await response.json();
      if (!response.ok) {
        return { ok: false, message: data.message || "Failed to send invite" };
      }

      showToast(data.message || "Invite sent");
      return { ok: true, message: data.message, inviteLink: data.inviteLink };
    } catch (error) {
      return { ok: false, message: error.message || "Failed to send invite" };
    }
  };

  const handleSwitchSheet = (sheetId) => {
    const normalized = String(sheetId || "").trim();
    setActiveSheetId(normalized);
    window.localStorage.setItem("expense-tracker-active-sheet-id", normalized);
  };

  const openInviteFlow = () => {
    if (!capabilities.canInvite) {
      showToast("Your role cannot send invites for this sheet", "error");
      return;
    }
    setShowInvite(true);
  };

  useEffect(() => {
    if (user?.token) {
      if (!activeSheetId) {
        loadTeamSheets(user);
        return;
      }
      loadExpenses(user);
      loadIncomes(user);
      loadFamilyMembers(user);
      loadAllBudgets(user);
      return;
    }

    setExpenses(SEED_EXPENSES);
    setIncomes([]);
  }, [user, activeSheetId, loadExpenses, loadIncomes, loadFamilyMembers, loadAllBudgets, loadTeamSheets]);

  useEffect(() => {
    const handler = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); openAddFlow(); } };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openAddFlow]);

  const NAV = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "expenses", icon: "💸", label: "Expenses", badge: expenses.length },
    { id: "income", icon: "💵", label: "Income", badge: incomes.length },
    { id: "family", icon: "👨‍👩‍👧", label: "Family" },
    { id: "budget", icon: "🎯", label: "Budgets", badge: "2!", badgeType: "red" },
    { id: "recurring", icon: "🔄", label: "Recurring" },
  ];

  const TITLES = { dashboard: "Dashboard", expenses: "All Expenses", income: "All Income", family: "Family Mode", budget: "Budgets & Goals", recurring: "Recurring Expenses", settings: "Settings" };

  // Build a unified member list without duplicating the current user ("Me")
  const currentUserIdStr = user?._id ? String(user._id) : "";
  const filteredParticipants = familyMembers.filter(m => String(m.id) !== currentUserIdStr);
  const baseMemberOptions = [
    { id: user?._id || "self", name: user?.name || "Me", relation: "Self" },
    ...filteredParticipants
  ];

  const expenseMemberOptions = baseMemberOptions;
  const expenseFilterMembers = [{ id: "all", name: "All", color: "#7c6aff" }, ...expenseMemberOptions];
  const incomeMemberOptions = baseMemberOptions;
  const incomeFilterMembers = [{ id: "all", name: "All", color: "#7c6aff" }, ...incomeMemberOptions];

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <AppLayout
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          navItems={NAV}
          reportItems={[{ id: "settings", icon: "⚙️", label: "Settings" }]}
          activeView={view}
          onNavigate={setView}
          user={user}
          onLogout={handleLogout}
          title={TITLES[view] || "SpendSmart"}
          onOpenAddExpense={openAddFlow}
          onOpenAddIncome={() => setShowAddIncome(true)}
        >
          {view === "dashboard" && <Dashboard
            expenses={expenses}
            incomes={incomes}
            members={expenseFilterMembers}
            onRefresh={refreshAll}
            showToast={showToast}
            setView={setView}
          />}
          {view === "expenses" && <ExpensesView expenses={expenses} filterMembers={expenseFilterMembers} capabilities={capabilities} onDelete={handleDelete} onEdit={handleEdit} />}
          {view === "income" && <IncomesView incomes={incomes} filterMembers={incomeFilterMembers} capabilities={capabilities} onDelete={handleDeleteIncome} onEdit={handleEditIncome} formatAmount={fmt} sources={INCOME_SOURCES} />}
          {view === "family" && (
            <FamilyView
              expenses={expenses}
              incomes={incomes}
              members={familyMembers}
              onAddMember={handleAddMember}
              onDeleteMember={handleDeleteMember}
              onOpenInvite={openInviteFlow}
              teamSheets={teamSheets}
              activeSheetId={activeSheetId}
              onSwitchSheet={handleSwitchSheet}
              currentSheet={currentSheet}
              permissions={capabilities}
            />
          )}
          {view === "budget" && (
            <BudgetView
              expenses={expenses}
              budgets={budgets}
              onAddBudget={() => { setEditingBudget(null); setShowSetBudget(true); }}
              onEditBudget={(b) => { setEditingBudget(b); setShowSetBudget(true); }}
              onDeleteBudget={handleDeleteBudget}
              canManageBudget={capabilities.canManageBudget && Boolean(activeSheetId)}
            />
          )}
          {view === "recurring" && <RecurringView expenses={expenses} openAddRecurring={openAddRecurring} capabilities={capabilities} handleDelete={handleDelete} handleEdit={handleEdit} fmt={fmt} CATEGORIES={CATEGORIES} MEMBERS={expenseFilterMembers} />}
          {view === "settings" && <SettingsView user={user} onOpenAuth={() => { window.location.href = '/login'; }} onLogout={handleLogout} onOpenChangePassword={openChangePasswordFlow} />}


        </AppLayout>

        {/* Voice Assistant Only */}
        <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 200 }}>
          <VoiceExpense onRefresh={refreshAll} showToast={showToast} setView={setView} />
        </div>

        {/* Modals */}
        {showSetBudget && (
          <SetBudgetModal
            onClose={() => { setShowSetBudget(false); setEditingBudget(null); }}
            onSave={handleSaveBudget}
            initialBudget={editingBudget}
          />
        )}
        {showChangePassword && (
          <ChangePasswordModal
            initialEmail={user?.email || ""}
            onClose={() => setShowChangePassword(false)}
            onSendOtp={handleSendPasswordResetOtp}
            onResetPassword={handleResetPasswordWithOtp}
          />
        )}
        {showAdd && (
          <AddExpenseModal
            onClose={() => setShowAdd(false)}
            onAdd={handleAddExpense}
            memberOptions={expenseMemberOptions}
            categories={CATEGORIES}
            paymentMethods={PAYMENT_METHODS}
            smartDetect={SMART_DETECT}
            formatAmount={fmt}
            fallbackMembers={MEMBERS}
            isRecurring={false}
          />
        )}
        {showAddRecurring && (
          <AddExpenseModal
            onClose={() => setShowAddRecurring(false)}
            onAdd={handleAddExpense}
            memberOptions={expenseMemberOptions}
            categories={CATEGORIES}
            paymentMethods={PAYMENT_METHODS}
            smartDetect={SMART_DETECT}
            formatAmount={fmt}
            fallbackMembers={MEMBERS}
            isRecurring={true}
          />
        )}
        {showAddIncome && (
          <AddIncomeModal
            onClose={() => setShowAddIncome(false)}
            onAdd={handleAddIncome}
            memberOptions={incomeMemberOptions}
            sources={INCOME_SOURCES}
            paymentMethods={PAYMENT_METHODS}
            smartDetect={INCOME_SMART_DETECT}
            formatAmount={fmt}
            fallbackMembers={MEMBERS}
          />
        )}
        {editingExpense && (
          <EditExpenseModal
            expense={editingExpense}
            onClose={() => setEditingExpense(null)}
            onUpdate={handleUpdate}
            memberOptions={expenseMemberOptions}
            categories={CATEGORIES}
            paymentMethods={PAYMENT_METHODS}
            formatAmount={fmt}
            fallbackMembers={MEMBERS}
          />
        )}
        {editingIncome && (
          <EditIncomeModal
            income={editingIncome}
            onClose={() => setEditingIncome(null)}
            onUpdate={handleUpdateIncome}
            memberOptions={incomeMemberOptions}
            sources={INCOME_SOURCES}
            paymentMethods={PAYMENT_METHODS}
            formatAmount={fmt}
            fallbackMembers={MEMBERS}
          />
        )}
        {showInvite && (
          <InviteMemberModal
            onClose={() => setShowInvite(false)}
            onSendInvite={handleSendTeamInvite}
            currentSheet={currentSheet}
          />
        )}

        {/* Toast */}
        {toast && (
          <div className={`toast ${toast.type}`}>
            <span className="toast-icon">✅</span>
            {toast.msg}
          </div>
        )}
      </div>
    </>
  );
}