import React from "react";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function formatBudgetDate({ type, year, month, day }) {
  if (type === "daily" && year && month && day) {
    return `${day.toString().padStart(2, "0")} ${months[month - 1]} ${year}`;
  }
  if (type === "monthly" && year && month) {
    return `${months[month - 1]} ${year}`;
  }
  if (type === "yearly" && year) {
    return `${year}`;
  }
  return "";
}

export default function BudgetDateDisplay({ type, year, month, day }) {
  return (
    <span className="text-xs text-gray-500">
      {formatBudgetDate({ type, year, month, day })}
    </span>
  );
}
