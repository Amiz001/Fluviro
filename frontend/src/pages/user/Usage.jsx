const ZONES = [
  {name:"Zone 1 – Colombo Central",    today:"8,240", avg:"7,100", status:"High"},
  {name:"Zone 2 – Negombo District",   today:"5,980", avg:"6,200", status:"Normal"},
  {name:"Zone 3 – Gampaha Industrial", today:"14,320",avg:"11,000",status:"Critical"},
  {name:"Zone 4 – Kalutara South",     today:"4,110", avg:"4,500", status:"Low"},
  {name:"Zone 5 – Kelaniya Commercial",today:"7,650", avg:"7,800", status:"Normal"},
];

const zoneBadge = {Critical:"bg-red-100 text-red-600",High:"bg-amber-100 text-amber-600",Normal:"bg-green-100 text-green-700",Low:"bg-blue-100 text-blue-700"};

export default function Usage() {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-4">
        {[["Total Today","48,320 L","▲ +4.2% today",true],["Weekly Average","43,700 L","Stable baseline",null],["Conservation Saved","12,480 L","▲ +8.1% this week",true]].map(([l,v,s,up])=>(
          <div key={l} className="bg-white rounded-2xl p-6 card-lift">
            <p className="text-xs font-semibold text-gray-400 mb-2">{l}</p>
            <p className="text-4xl font-bold text-[#1C1C1C] mb-3">{v}</p>
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${up===true?"bg-[#E6EAFF] text-[#2695EB]":up===false?"bg-red-100 text-red-500":"bg-gray-100 text-gray-400"}`}>{s}</span>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl p-6">
        <h3 className="text-base font-bold text-[#1C1C1C] mb-5">Zone-wise Usage Today</h3>
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-[#E6EAFF]">
              {["Zone","Today (L)","Daily Avg (L)","Status"].map(h=>(
                <th key={h} className="text-left py-2 px-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ZONES.map((z,i)=>(
              <tr key={i} className="border-b border-[#E6EAFF] row-hl transition-colors">
                <td className="py-3.5 px-3 text-sm font-semibold text-[#1C1C1C]">{z.name}</td>
                <td className="py-3.5 px-3 text-sm text-[#1C1C1C]">{z.today}</td>
                <td className="py-3.5 px-3 text-sm text-gray-400">{z.avg}</td>
                <td className="py-3.5 px-3"><span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${zoneBadge[z.status]}`}>{z.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

