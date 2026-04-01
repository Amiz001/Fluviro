import Sidebar from "../../components/Sidebar";

const ACTIVITIES = [
  {
    id: 1,
    user: "Ravi Kumar",
    action: "Updated Zone 4 valve settings",
    time: "10 min ago",
    ini: "RK",
    bg: "#bfdbfe",
  },
  {
    id: 2,
    user: "Sitha Bandara",
    action: "Closed leak alert in District 7",
    time: "42 min ago",
    ini: "SB",
    bg: "#bbf7d0",
  },
  {
    id: 3,
    user: "Amal Perera",
    action: "Generated monthly usage report",
    time: "2 hrs ago",
    ini: "AP",
    bg: "#fde68a",
  },
  {
    id: 4,
    user: "Nimal Jayawardene",
    action: "Added 3 new monitoring sensors",
    time: "4 hrs ago",
    ini: "NJ",
    bg: "#fecaca",
  },
  {
    id: 5,
    user: "Chamari Silva",
    action: "Approved maintenance schedule",
    time: "6 hrs ago",
    ini: "CS",
    bg: "#e9d5ff",
  },
];

export default function Activities() {
  return (
    <>
      {" "}
      <Sidebar />
      <div className="bg-white rounded-2xl p-6">
        <h3 className="text-base font-bold text-[#1C1C1C] mb-6">
          Activity Log
        </h3>
        {ACTIVITIES.map((a, i) => (
          <div
            key={a.id}
            className={`flex gap-4 pb-6 mb-6 relative ${i < ACTIVITIES.length - 1 ? "border-b border-[#E6EAFF]" : ""}`}
          >
            {i < ACTIVITIES.length - 1 && (
              <div className="absolute left-[17px] top-10 bottom-0 w-0.5 bg-[#E6EAFF]" />
            )}
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-gray-700 flex-shrink-0 z-10"
              style={{ background: a.bg }}
            >
              {a.ini}
            </div>
            <div>
              <p className="text-sm font-bold text-[#1C1C1C]">{a.user}</p>
              <p className="text-sm text-gray-400 mt-0.5">{a.action}</p>
              <p className="text-xs text-gray-300 mt-1">{a.time}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
