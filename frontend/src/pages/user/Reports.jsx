import { Ico } from '../../components/Icons.jsx'

export default function Reports() {
  const reports = [
    {
      name: "Weekly Usage Summary",
      date: "Mar 17–22, 2026",
      size: "2.4 MB",
      status: "Ready",
    },
    {
      name: "Monthly Conservation Report",
      date: "February 2026",
      size: "4.1 MB",
      status: "Ready",
    },
    {
      name: "Zone 3 Critical Analysis",
      date: "Mar 20, 2026",
      size: "1.8 MB",
      status: "Ready",
    },
    {
      name: "Annual Water Audit 2025",
      date: "Dec 31, 2025",
      size: "12.6 MB",
      status: "Archived",
    },
    {
      name: "Q1 2026 Forecast",
      date: "Mar 22, 2026",
      size: "—",
      status: "Processing",
    },
  ];
  
  const sc = {
    Ready: "bg-green-100 text-green-700",
    Archived: "bg-gray-100 text-gray-500",
    Processing: "bg-amber-100 text-amber-600",
  };

  return (
    <div className="bg-white rounded-2xl p-6">
      <h3 className="text-base font-bold text-[#1C1C1C] mb-5">Reports</h3>
      <div className="flex flex-col gap-3">
        {reports.map((r, i) => (
          <div
            key={i}
            className="flex items-center justify-between border border-[#E6EAFF] rounded-xl px-4 py-3.5 row-hl transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6EAFF] flex items-center justify-center text-[#2695EB]">
                <Ico n="reports" size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1C1C1C]">{r.name}</p>
                <p className="text-xs text-gray-400">
                  {r.date} · {r.size}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${sc[r.status]}`}
              >
                {r.status}
              </span>
              {r.status === "Ready" && (
                <button className="flex items-center gap-1 text-xs font-bold text-[#2695EB] bg-[#E6EAFF] px-3 py-1.5 rounded-lg hover:bg-[#2695EB] hover:text-white transition-colors">
                  <Ico n="download" size={12} /> Download
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
