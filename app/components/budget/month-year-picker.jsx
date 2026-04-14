import React from "react";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function MonthYearPicker({
  month,
  year,
  setMonth,
  setYear,
  minYear = 1970,
  maxYear = new Date().getFullYear() + 5
}) {
  const minMonth = `${minYear.toString().padStart(4, "0")}-01`;
  const maxMonth = `${maxYear.toString().padStart(4, "0")}-12`;
  const value = `${year.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}`;
  const formatted = `${months[month - 1] || ""} ${year}`;
  return (
    <div className="flex flex-col gap-1">
      <input
        type="month"
        className="form-input px-2 py-1 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        value={value}
        min={minMonth}
        max={maxMonth}
        onChange={e => {
          const [y, m] = e.target.value.split("-");
          setYear(Number(y));
          setMonth(Number(m));
        }}
      />
      <span className="text-xs text-gray-500">{formatted}</span>
    </div>
  );
}
