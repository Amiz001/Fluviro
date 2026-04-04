export default function StatCard({ value, label, fillPct, color }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 hover:shadow-md transition-shadow">
      <div className="Poppins text-[30px] leading-none" style={{ color }}>
        {value}
      </div>
      <div className="font-body text-[14px] text-gray-500 mt-1">{label}</div>
      <div className="h-[3px] rounded-full mt-2.5" style={{ background: "#ede8e4" }}>
        <div className="h-full rounded-full transition-all duration-300" style={{ width: fillPct, background: color }} />
      </div>
    </div>
  );
}
