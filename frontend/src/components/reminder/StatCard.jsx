// StatCard.jsx
import { Ico } from "../Icons";

export default function StatCard({ label, val, sub, filled = false }) {
  return (
    <div
      className={`rounded-2xl p-6 card-lift ${
        filled ? "bg-[#00377F] text-white" : "bg-white text-[#1C1C1C]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span
          className={`text-sm font-semibold ${
            filled ? "text-blue-200" : "text-gray-500"
          }`}
        >
          {label}
        </span>
        <button
          className={`w-8 h-8 rounded-full border flex items-center justify-center ${
            filled
              ? "border-blue-400 text-blue-300"
              : "border-gray-200 text-gray-400"
          }`}
        >
          <Ico n="arrowOut" size={13} />
        </button>
      </div>

      {/* Value */}
      <p
        className={`text-5xl font-bold tracking-tight mb-3 ${
          filled ? "text-white" : "text-[#1C1C1C]"
        }`}
      >
        {val}
      </p>

      {/* Footer */}
      <div className="flex items-center gap-1.5">
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
            filled
              ? "bg-white/20 text-blue-100"
              : "bg-[#E6EAFF] text-[#2695EB]"
          }`}
        >
          <Ico n="trendUp" size={10} /> ↑
        </span>
        <span
          className={`text-xs ${
            filled ? "text-blue-200" : "text-gray-400"
          }`}
        >
          {sub}
        </span>
      </div>
    </div>
  );
}