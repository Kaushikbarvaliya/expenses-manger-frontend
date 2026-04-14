"use client";

import dynamic from "next/dynamic";

const ExpenseManager = dynamic(() => import("./expense-manager"), {
  ssr: false,
});

export default ExpenseManager;
