import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from '../../hooks/useAuth.js'

/* ─── Google Fonts ───────────────────────────────────────────────────────── */
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    *, body { font-family: 'Plus Jakarta Sans', sans-serif; }
    body { margin: 0; background: #E6EAFF; }
    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-thumb { background: #c7d2fe; border-radius: 99px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fadeUp { from { opacity:0;transform:translateY(8px);} to {opacity:1;transform:translateY(0);} }
    @keyframes shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
    .page-in { animation: fadeUp 0.3s ease both; }
    .shimmer-bg { background: linear-gradient(90deg,#E6EAFF 25%,#c7d2fe 50%,#E6EAFF 75%); background-size:1200px 100%; animation: shimmer 1.4s infinite; }
    .card-lift { transition: transform 0.2s ease, box-shadow 0.2s ease; }
    .card-lift:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(38,149,235,0.14); }
    .row-hl:hover { background: #f0f4ff; }
    .nav-btn { transition: background 0.15s, color 0.15s; }
    .nav-btn:hover:not(.nav-active) { background: rgba(38,149,235,0.08); color: #2695EB; }
    .nav-active { background: #2695EB !important; color: #fff !important; }
    .dd-item:hover { background: #E6EAFF; }
  `}</style>
);

/* ─── Icon ───────────────────────────────────────────────────────────────── */
const P = {
  dashboard: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z",
  usage:     "M18 20V10M12 20V4M6 20v-6",
  activities:"M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4 12.5-12.5z",
  reminders: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0",
  reports:   ["M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z","M14 2v6h6","M16 13H8","M16 17H8","M10 9H8"],
  logout:    "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
  search:    "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
  bell:      "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0",
  mail:      ["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"],
  droplet:   "M12 2.69l5.66 5.66a8 8 0 11-11.31 0z",
  check:     "M20 6L9 17l-5-5",
  xmark:     "M18 6L6 18M6 6l12 12",
  trash:     ["M3 6h18","M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"],
  menu:      ["M3 12h18","M3 6h18","M3 18h18"],
  arrowOut:  "M7 17L17 7M7 7h10v10",
  trendUp:   ["M23 6l-9.5 9.5-5-5L1 18","M17 6h6v6"],
  plus:      "M12 5v14M5 12h14",
  cam:       ["M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z","M12 17a4 4 0 100-8 4 4 0 000 8z"],
  settings:  ["M12 15a3 3 0 100-6 3 3 0 000 6z","M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"],
  user:      ["M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2","M12 11a4 4 0 100-8 4 4 0 000 8z"],
  download:  ["M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4","M7 10l5 5 5-5","M12 15V3"],
};
const Ico = ({ n, size = 18, cls = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`flex-shrink-0 ${cls}`}>
    {Array.isArray(P[n]) ? P[n].map((d, i) => <path key={i} d={d} />) : <path d={P[n]} />}
  </svg>
);

/* ─── useAuth ────────────────────────────────────────────────────────────── 
function useAuth() {
  const [user] = useState({ name: "Totok Michael", email: "tmichael20@mail.com", role: "Water Admin", initials: "TM" });
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const logout = useCallback(() => setIsAuthenticated(false), []);
  return { user, isAuthenticated, logout };
} */

/* ─── Mock data ──────────────────────────────────────────────────────────── */
const NOTIFS_INIT = [
  { id:1, title:"High Usage Alert",  msg:"Zone 3 exceeded daily limit by 23%",    time:"2 min ago",  read:false, type:"alert"   },
  { id:2, title:"Maintenance Due",   msg:"Filter replacement needed in Sector B",  time:"1 hr ago",   read:false, type:"info"    },
  { id:3, title:"Report Ready",      msg:"Weekly conservation report generated",   time:"3 hrs ago",  read:true,  type:"success" },
  { id:4, title:"Leak Detected",     msg:"Pressure anomaly in District 7 line",    time:"5 hrs ago",  read:false, type:"alert"   },
];
const WEEK = [
  {d:"S",v:55},{d:"M",v:80},{d:"T",v:91,hi:true},{d:"W",v:70},{d:"T",v:62},{d:"F",v:48},{d:"S",v:40},
];
const REMINDERS = [
  {id:1,title:"Zone Audit",        desc:"Submit to municipal authority",    date:"Mar 25",priority:"high"},
  {id:2,title:"Filter Replace",    desc:"Zone 5 & 7 filters needed",        date:"Mar 28",priority:"medium"},
  {id:3,title:"Team Briefing",     desc:"Monthly stand-up meeting",         date:"Apr 1", priority:"low"},
  {id:4,title:"Calibration",       desc:"Sensor calibration all districts", date:"Apr 5", priority:"high"},
];
const TEAM = [
  {id:1,name:"Alexandra Deff",      task:"Github Project Repository",                   status:"Completed",  ini:"AD",bg:"#fbcfe8"},
  {id:2,name:"Edwin Adenike",        task:"Integrate User Authentication System",         status:"In Progress",ini:"EA",bg:"#6ee7b7"},
  {id:3,name:"Isaac Oluwatemilorun", task:"Develop Search and Filter Functionality",      status:"Pending",    ini:"IO",bg:"#93c5fd"},
  {id:4,name:"David Oshodi",         task:"Responsive Layout for Homepage",               status:"In Progress",ini:"DO",bg:"#fcd34d"},
];
const PROJECTS = [
  {name:"Develop API Endpoints", due:"Nov 26, 2024", dot:"#2695EB"},
  {name:"Onboarding Flow",       due:"Nov 28, 2024", dot:"#00377F"},
  {name:"Build Dashboard",       due:"Nov 30, 2024", dot:"#38bdf8"},
  {name:"Optimize Page Load",    due:"Dec 5, 2024",  dot:"#f59e0b"},
  {name:"Cross-Browser Testing", due:"Dec 6, 2024",  dot:"#a78bfa"},
];
const ACTIVITIES = [
  {id:1,user:"Ravi Kumar",          action:"Updated Zone 4 valve settings",      time:"10 min ago",ini:"RK",bg:"#bfdbfe"},
  {id:2,user:"Sitha Bandara",       action:"Closed leak alert in District 7",     time:"42 min ago",ini:"SB",bg:"#bbf7d0"},
  {id:3,user:"Amal Perera",         action:"Generated monthly usage report",      time:"2 hrs ago", ini:"AP",bg:"#fde68a"},
  {id:4,user:"Nimal Jayawardene",   action:"Added 3 new monitoring sensors",      time:"4 hrs ago", ini:"NJ",bg:"#fecaca"},
  {id:5,user:"Chamari Silva",       action:"Approved maintenance schedule",       time:"6 hrs ago", ini:"CS",bg:"#e9d5ff"},
];
const ZONES = [
  {name:"Zone 1 – Colombo Central",    today:"8,240", avg:"7,100", status:"High"},
  {name:"Zone 2 – Negombo District",   today:"5,980", avg:"6,200", status:"Normal"},
  {name:"Zone 3 – Gampaha Industrial", today:"14,320",avg:"11,000",status:"Critical"},
  {name:"Zone 4 – Kalutara South",     today:"4,110", avg:"4,500", status:"Low"},
  {name:"Zone 5 – Kelaniya Commercial",today:"7,650", avg:"7,800", status:"Normal"},
];

/* ─── Badges ─────────────────────────────────────────────────────────────── */
const statusBadge  = {Completed:"bg-blue-100 text-blue-700","In Progress":"bg-sky-100 text-sky-700",Pending:"bg-amber-100 text-amber-600"};
const priorityBadge= {high:"bg-red-100 text-red-600",medium:"bg-amber-100 text-amber-600",low:"bg-green-100 text-green-600"};
const zoneBadge    = {Critical:"bg-red-100 text-red-600",High:"bg-amber-100 text-amber-600",Normal:"bg-green-100 text-green-700",Low:"bg-blue-100 text-blue-700"};

/* ─── Spinner & Skeleton ─────────────────────────────────────────────────── */
const Spinner = () => (
  <div className="flex items-center justify-center py-14">
    <div className="w-8 h-8 rounded-full border-4 border-[#E6EAFF] border-t-[#2695EB]" style={{animation:"spin 0.7s linear infinite"}}/>
  </div>
);
const Skel = () => (
  <div className="rounded-2xl bg-white p-6 space-y-3">
    {[85,55,70].map((w,i)=>(
      <div key={i} className="rounded-lg shimmer-bg" style={{height:i===1?28:13,width:`${w}%`}}/>
    ))}
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   DASHBOARD PAGE — mirrors the reference screenshot layout
   ═══════════════════════════════════════════════════════════════════════════ */
function DashboardPage() {
  const max = Math.max(...WEEK.map(d=>d.v));
  return (
    <div className="flex flex-col gap-5">

      {/* Row 1: 4 summary cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          {label:"Total Projects",  val:"24",sub:"Increased from last month",filled:true },
          {label:"Ended Projects",  val:"10",sub:"Increased from last month",filled:false},
          {label:"Running Projects",val:"12",sub:"Increased from last month",filled:false},
          {label:"Pending Project", val:"2", sub:"On Discuss",               filled:false},
        ].map((c,i)=>(
          <div key={i} className={`rounded-2xl p-6 card-lift ${c.filled?"bg-[#00377F] text-white":"bg-white text-[#1C1C1C]"}`}>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-sm font-semibold ${c.filled?"text-blue-200":"text-gray-500"}`}>{c.label}</span>
              <button className={`w-8 h-8 rounded-full border flex items-center justify-center ${c.filled?"border-blue-400 text-blue-300":"border-gray-200 text-gray-400"}`}>
                <Ico n="arrowOut" size={13}/>
              </button>
            </div>
            <p className={`text-5xl font-bold tracking-tight mb-3 ${c.filled?"text-white":"text-[#1C1C1C]"}`}>{c.val}</p>
            <div className="flex items-center gap-1.5">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${c.filled?"bg-white/20 text-blue-100":"bg-[#E6EAFF] text-[#2695EB]"}`}>
                <Ico n="trendUp" size={10}/> ↑
              </span>
              <span className={`text-xs ${c.filled?"text-blue-200":"text-gray-400"}`}>{c.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Row 2: Bar Chart | Reminders | Project List */}
      <div className="grid grid-cols-12 gap-4">

        {/* Analytics bar chart */}
        <div className="col-span-5 bg-white rounded-2xl p-6">
          <h3 className="text-base font-bold text-[#1C1C1C]">Project Analytics</h3>
          <p className="text-xs text-gray-400 mt-0.5 mb-5">Weekly overview</p>
          <div className="flex items-end gap-2.5 h-28">
            {WEEK.map((d,i)=>(
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                <div className="w-full relative flex items-end" style={{height:96}}>
                  {d.hi && <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#2695EB] whitespace-nowrap">{d.v}%</span>}
                  <div className="w-full rounded-xl" style={{
                    height:`${(d.v/max)*100}%`,
                    background: d.hi
                      ? "linear-gradient(180deg,#2695EB,#00377F)"
                      : "repeating-linear-gradient(135deg,#E6EAFF 0,#E6EAFF 3px,#c7d2fe 3px,#c7d2fe 6px)",
                    borderRadius:10,
                  }}/>
                </div>
                <span className="text-[11px] text-gray-400 font-medium">{d.d}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reminders */}
        <div className="col-span-3 bg-white rounded-2xl p-6 flex flex-col">
          <h3 className="text-base font-bold text-[#1C1C1C] mb-3">Reminders</h3>
          <div className="flex-1">
            <h4 className="text-xl font-bold text-[#1C1C1C] leading-snug">Meeting with Arc<br/>Company</h4>
            <p className="text-sm text-gray-400 mt-1.5">Time : 02.00 pm – 04.00 pm</p>
          </div>
          <button className="mt-4 flex items-center justify-center gap-2 bg-[#00377F] hover:bg-[#2695EB] transition-colors text-white text-sm font-semibold py-3 rounded-xl">
            <Ico n="cam" size={15}/> Start Meeting
          </button>
        </div>

        {/* Project list */}
        <div className="col-span-4 bg-white rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#1C1C1C]">Project</h3>
            <button className="text-xs font-semibold text-[#2695EB] bg-[#E6EAFF] px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-[#2695EB] hover:text-white transition-colors">
              <Ico n="plus" size={12}/> New
            </button>
          </div>
          <div className="flex flex-col gap-3.5">
            {PROJECTS.map((p,i)=>(
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{background:`${p.dot}22`}}>
                  <div className="w-3 h-3 rounded-sm" style={{background:p.dot}}/>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1C1C1C] truncate">{p.name}</p>
                  <p className="text-xs text-gray-400">Due date: {p.due}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Team | Progress | Time Tracker */}
      <div className="grid grid-cols-12 gap-4">

        {/* Team Collaboration */}
        <div className="col-span-5 bg-white rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#1C1C1C]">Team Collaboration</h3>
            <button className="text-xs font-semibold text-[#2695EB] border border-[#2695EB] px-3 py-1.5 rounded-lg hover:bg-[#2695EB] hover:text-white transition-colors">
              + Add Member
            </button>
          </div>
          <div className="flex flex-col gap-3.5">
            {TEAM.map(t=>(
              <div key={t.id} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-gray-700 flex-shrink-0" style={{background:t.bg}}>{t.ini}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1C1C1C]">{t.name}</p>
                  <p className="text-xs text-gray-400 truncate">Working on <span className="font-semibold text-gray-600">{t.task}</span></p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full flex-shrink-0 ${statusBadge[t.status]}`}>{t.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Project Progress donut */}
        <div className="col-span-4 bg-white rounded-2xl p-6">
          <h3 className="text-base font-bold text-[#1C1C1C] mb-3">Project Progress</h3>
          {(() => {
            const r=70,cx=90,cy=90,circ=2*Math.PI*r,arc=circ*0.75;
            return (
              <div className="flex items-center justify-center">
                <svg width="180" height="180" viewBox="0 0 180 180">
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke="#E6EAFF" strokeWidth="20" strokeLinecap="round"
                    strokeDasharray={`${arc} ${circ}`} strokeDashoffset="0" transform={`rotate(135 ${cx} ${cy})`}/>
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2695EB" strokeWidth="20" strokeLinecap="round"
                    strokeDasharray={`${arc*0.41} ${circ}`} strokeDashoffset="0" transform={`rotate(135 ${cx} ${cy})`}/>
                  <text x={cx} y={cy-4} textAnchor="middle" fontSize="22" fontWeight="800" fill="#1C1C1C" fontFamily="Plus Jakarta Sans">41%</text>
                  <text x={cx} y={cy+16} textAnchor="middle" fontSize="10" fill="#9CA3AF" fontFamily="Plus Jakarta Sans">Project Ended</text>
                </svg>
              </div>
            );
          })()}
          <div className="flex items-center justify-center gap-5 mt-1">
            {[["#2695EB","Completed"],["#00377F","In Progress"],["striped","Pending"]].map(([c,l])=>(
              <div key={l} className="flex items-center gap-1.5">
                {c==="striped"
                  ? <svg width="12" height="12"><rect width="12" height="12" rx="2" fill="none" stroke="#9CA3AF" strokeWidth="1"/>
                      <line x1="0" y1="4" x2="12" y2="4" stroke="#9CA3AF" strokeWidth="1"/>
                      <line x1="0" y1="8" x2="12" y2="8" stroke="#9CA3AF" strokeWidth="1"/></svg>
                  : <div className="w-3 h-3 rounded-full" style={{background:c}}/>}
                <span className="text-xs text-gray-500">{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Time Tracker */}
        <TimeTracker />
      </div>
    </div>
  );
}

/* ─── Time Tracker widget ────────────────────────────────────────────────── */
function TimeTracker() {
  const [running, setRunning] = useState(true);
  const [secs, setSecs] = useState(5048);
  useEffect(()=>{
    if (!running) return;
    const id = setInterval(()=>setSecs(s=>s+1),1000);
    return ()=>clearInterval(id);
  },[running]);
  const fmt = s => {
    const h=String(Math.floor(s/3600)).padStart(2,"0");
    const m=String(Math.floor((s%3600)/60)).padStart(2,"0");
    const sc=String(s%60).padStart(2,"0");
    return `${h}:${m}:${sc}`;
  };
  return (
    <div className="col-span-3 rounded-2xl p-6 flex flex-col items-center justify-between gap-5"
      style={{background:"linear-gradient(135deg,#001a40 0%,#00377F 70%,#003d8f 100%)"}}>
      <h3 className="text-sm font-bold text-blue-200 self-start">Time Tracker</h3>
      <span className="text-4xl font-bold text-white tracking-widest font-mono">{fmt(secs)}</span>
      <div className="flex gap-3">
        <button onClick={()=>setRunning(p=>!p)}
          className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors">
          {running
            ? <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            : <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21"/></svg>}
        </button>
        <button onClick={()=>{setRunning(false);setSecs(0);}}
          className="w-10 h-10 rounded-full bg-red-500 hover:bg-red-400 flex items-center justify-center transition-colors">
          <div className="w-4 h-4 rounded-sm bg-white"/>
        </button>
      </div>
    </div>
  );
}

/* ─── Usage Page ─────────────────────────────────────────────────────────── */
function UsagePage() {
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

/* ─── Activities Page ────────────────────────────────────────────────────── */
function ActivitiesPage() {
  return (
    <div className="bg-white rounded-2xl p-6">
      <h3 className="text-base font-bold text-[#1C1C1C] mb-6">Activity Log</h3>
      {ACTIVITIES.map((a,i)=>(
        <div key={a.id} className={`flex gap-4 pb-6 mb-6 relative ${i<ACTIVITIES.length-1?"border-b border-[#E6EAFF]":""}`}>
          {i<ACTIVITIES.length-1&&<div className="absolute left-[17px] top-10 bottom-0 w-0.5 bg-[#E6EAFF]"/>}
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-gray-700 flex-shrink-0 z-10" style={{background:a.bg}}>{a.ini}</div>
          <div>
            <p className="text-sm font-bold text-[#1C1C1C]">{a.user}</p>
            <p className="text-sm text-gray-400 mt-0.5">{a.action}</p>
            <p className="text-xs text-gray-300 mt-1">{a.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Reminders Page ─────────────────────────────────────────────────────── */
function RemindersPage() {
  const [items, setItems] = useState(REMINDERS);
  return (
    <div className="bg-white rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-bold text-[#1C1C1C]">All Reminders</h3>
        <button className="flex items-center gap-1.5 text-sm font-semibold text-white bg-[#00377F] hover:bg-[#2695EB] transition-colors px-4 py-2.5 rounded-xl">
          <Ico n="plus" size={14}/> Add Reminder
        </button>
      </div>
      <div className="flex flex-col gap-3">
        {items.map(r=>(
          <div key={r.id} className="flex items-center justify-between bg-[#E6EAFF]/40 border border-[#E6EAFF] rounded-2xl px-5 py-4">
            <div>
              <p className="text-sm font-bold text-[#1C1C1C]">{r.title}</p>
              <p className="text-xs text-gray-400 mt-0.5">{r.desc}</p>
              <p className="text-xs font-semibold text-[#2695EB] mt-1.5">📅 {r.date}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full capitalize ${priorityBadge[r.priority]}`}>{r.priority}</span>
              <button onClick={()=>setItems(p=>p.filter(x=>x.id!==r.id))}
                className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-400 hover:bg-red-100 transition-colors">
                <Ico n="trash" size={13}/>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Reports Page ───────────────────────────────────────────────────────── */
function ReportsPage() {
  const reports = [
    {name:"Weekly Usage Summary",        date:"Mar 17–22, 2026",size:"2.4 MB",status:"Ready"},
    {name:"Monthly Conservation Report", date:"February 2026",  size:"4.1 MB",status:"Ready"},
    {name:"Zone 3 Critical Analysis",    date:"Mar 20, 2026",   size:"1.8 MB",status:"Ready"},
    {name:"Annual Water Audit 2025",     date:"Dec 31, 2025",   size:"12.6 MB",status:"Archived"},
    {name:"Q1 2026 Forecast",            date:"Mar 22, 2026",   size:"—",      status:"Processing"},
  ];
  const sc={Ready:"bg-green-100 text-green-700",Archived:"bg-gray-100 text-gray-500",Processing:"bg-amber-100 text-amber-600"};
  return (
    <div className="bg-white rounded-2xl p-6">
      <h3 className="text-base font-bold text-[#1C1C1C] mb-5">Reports</h3>
      <div className="flex flex-col gap-3">
        {reports.map((r,i)=>(
          <div key={i} className="flex items-center justify-between border border-[#E6EAFF] rounded-xl px-4 py-3.5 row-hl transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6EAFF] flex items-center justify-center text-[#2695EB]"><Ico n="reports" size={16}/></div>
              <div>
                <p className="text-sm font-semibold text-[#1C1C1C]">{r.name}</p>
                <p className="text-xs text-gray-400">{r.date} · {r.size}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${sc[r.status]}`}>{r.status}</span>
              {r.status==="Ready"&&(
                <button className="flex items-center gap-1 text-xs font-bold text-[#2695EB] bg-[#E6EAFF] px-3 py-1.5 rounded-lg hover:bg-[#2695EB] hover:text-white transition-colors">
                  <Ico n="download" size={12}/> Download
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Notification Dropdown ──────────────────────────────────────────────── */
function NotifDropdown({ notifs, setNotifs, onClose }) {
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);
  useEffect(()=>{ const t=setTimeout(()=>setLoading(false),800); return()=>clearTimeout(t); },[]);
  useEffect(()=>{
    const h=e=>{ if(ref.current&&!ref.current.contains(e.target))onClose(); };
    document.addEventListener("mousedown",h); return()=>document.removeEventListener("mousedown",h);
  },[onClose]);
  const dotCls={alert:"bg-red-500",info:"bg-[#2695EB]",success:"bg-green-500"};
  return (
    <div ref={ref} className="absolute top-full right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-[#E6EAFF] z-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E6EAFF]">
        <span className="text-sm font-bold text-[#1C1C1C]">Notifications</span>
        <div className="flex gap-2">
          <button onClick={()=>setNotifs(p=>p.map(n=>({...n,read:true})))} className="text-xs font-semibold text-[#2695EB] bg-[#E6EAFF] px-2.5 py-1 rounded-lg hover:bg-[#2695EB] hover:text-white transition-colors">Mark all</button>
          <button onClick={()=>setNotifs([])} className="text-xs font-semibold text-red-500 bg-red-50 px-2.5 py-1 rounded-lg hover:bg-red-500 hover:text-white transition-colors">Clear</button>
        </div>
      </div>
      <div className="max-h-72 overflow-y-auto">
        {loading ? <Spinner/> : notifs.length===0
          ? <p className="text-sm text-gray-400 text-center py-10">All caught up!</p>
          : notifs.map(n=>(
            <div key={n.id} className={`flex gap-3 px-4 py-3 border-b border-[#E6EAFF] last:border-0 ${n.read?"":"bg-[#E6EAFF]/40"}`}>
              <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${dotCls[n.type]}`}/>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#1C1C1C]">{n.title}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{n.msg}</p>
                <p className="text-[10px] text-gray-300 mt-1">{n.time}</p>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                {!n.read&&<button onClick={()=>setNotifs(p=>p.map(x=>x.id===n.id?{...x,read:true}:x))} className="w-6 h-6 rounded-md bg-green-50 text-green-500 hover:bg-green-100 flex items-center justify-center"><Ico n="check" size={11}/></button>}
                <button onClick={()=>setNotifs(p=>p.filter(x=>x.id!==n.id))} className="w-6 h-6 rounded-md bg-red-50 text-red-400 hover:bg-red-100 flex items-center justify-center"><Ico n="xmark" size={11}/></button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ─── Profile Dropdown ───────────────────────────────────────────────────── */
function ProfileDropdown({ user, onLogout, onClose }) {
  const ref = useRef(null);
  useEffect(()=>{
    const h=e=>{ if(ref.current&&!ref.current.contains(e.target))onClose(); };
    document.addEventListener("mousedown",h); return()=>document.removeEventListener("mousedown",h);
  },[onClose]);
  return (
    <div ref={ref} className="absolute top-full right-0 mt-3 w-52 bg-white rounded-2xl shadow-2xl border border-[#E6EAFF] z-50 overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E6EAFF]">
        <p className="text-sm font-bold text-[#1C1C1C]">{user.name}</p>
        <p className="text-xs text-gray-400">{user.email}</p>
      </div>
      {["View Profile","Settings"].map(l=>(
        <button key={l} className="dd-item flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors">
          <Ico n={l==="View Profile"?"user":"settings"} size={15}/> {l}
        </button>
      ))}
      <button onClick={onLogout} className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors">
        <Ico n="logout" size={15}/> Logout
      </button>
    </div>
  );
}

/* ─── Logout Modal ───────────────────────────────────────────────────────── */
function LogoutModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[200]">
      <div className="bg-white rounded-2xl p-8 w-80 shadow-2xl text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4 text-red-500">
          <Ico n="logout" size={22}/>
        </div>
        <h3 className="text-lg font-bold text-[#1C1C1C] mb-2">Sign Out?</h3>
        <p className="text-sm text-gray-400 leading-relaxed mb-6">You'll be signed out of Aqua. Unsaved changes may be lost.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl border border-[#E6EAFF] text-sm font-semibold text-gray-500 hover:bg-[#E6EAFF] transition-colors">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors">Sign Out</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Toast ──────────────────────────────────────────────────────────────── */
function Toast({ msg, onDone }) {
  useEffect(()=>{ const t=setTimeout(onDone,2500); return()=>clearTimeout(t); },[onDone]);
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-[#00377F] text-white text-sm font-semibold px-6 py-3 rounded-full shadow-2xl z-[300]"
      style={{animation:"fadeUp 0.3s ease"}}>
      ✓ {msg}
    </div>
  );
}

/* ─── Sidebar ────────────────────────────────────────────────────────────── */
const NAV = [
  {id:"dashboard", label:"Dashboard", icon:"dashboard"},
  {id:"usage",     label:"Usage",     icon:"usage"},
  {id:"activities",label:"Activities",icon:"activities"},
  {id:"reminders", label:"Reminders", icon:"reminders"},
  {id:"reports",   label:"Reports",   icon:"reports"},
];

function Sidebar({ active, onNav, onLogout, collapsed }) {
  return (
    <aside className={`${collapsed?"w-[70px]":"w-[230px]"} bg-white h-screen flex flex-col flex-shrink-0 border-r border-[#E6EAFF] transition-all duration-300`}>
      {/* Logo */}
      <div className={`flex items-center ${collapsed?"justify-center py-7":"gap-2.5 px-5 py-7"}`}>
        <div className="w-9 h-9 rounded-xl bg-[#00377F] flex items-center justify-center flex-shrink-0">
          <Ico n="droplet" size={17} cls="text-white"/>
        </div>
        {!collapsed&&<span className="text-lg font-extrabold text-[#00377F] tracking-tight">Aqua</span>}
      </div>

      {!collapsed&&<p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase px-5 mb-2">Menu</p>}

      <nav className={`flex-1 flex flex-col gap-0.5 ${collapsed?"px-2":"px-3"}`}>
        {NAV.map(item=>{
          const isActive=active===item.id;
          return (
            <button key={item.id} onClick={()=>onNav(item.id)}
              className={`nav-btn ${isActive?"nav-active":""} flex items-center ${collapsed?"justify-center px-0":"gap-3 px-3"} w-full py-2.5 rounded-xl text-sm font-semibold`}
              style={{color:isActive?undefined:"#6B7A99"}}>
              <Ico n={item.icon} size={18}/>
              {!collapsed&&<>
                {item.label}
                {item.id==="reminders"&&<span className="ml-auto text-[10px] font-bold bg-[#2695EB] text-white rounded-full px-1.5 py-0.5">12+</span>}
              </>}
            </button>
          );
        })}
      </nav>

      {!collapsed&&<p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase px-5 mt-5 mb-2">General</p>}

      <div className={`flex flex-col gap-0.5 ${collapsed?"px-2":"px-3"} mb-4`}>
        {[["Settings","settings"],["Help","mail"],["Logout","logout"]].map(([l,ic])=>(
          <button key={l} onClick={l==="Logout"?onLogout:undefined}
            className={`nav-btn flex items-center ${collapsed?"justify-center px-0":"gap-3 px-3"} w-full py-2.5 rounded-xl text-sm font-semibold`}
            style={{color:l==="Logout"?"#ef4444":"#6B7A99"}}>
            <Ico n={ic} size={18}/>
            {!collapsed&&l}
          </button>
        ))}
      </div>

      {!collapsed&&(
        <div className="mx-3 mb-4 rounded-2xl p-4 text-white" style={{background:"linear-gradient(135deg,#001a40,#003d8f)"}}>
          <p className="text-xs font-bold leading-snug">Download our<br/>Mobile App</p>
          <p className="text-[10px] text-blue-300 mt-0.5 mb-3">Get easy in another way</p>
          <button className="w-full py-2 rounded-xl bg-[#2695EB] hover:bg-blue-400 transition-colors text-xs font-bold">Download</button>
        </div>
      )}
    </aside>
  );
}

/* ─── Navbar ─────────────────────────────────────────────────────────────── */
function Navbar({ user, notifs, setNotifs, onToggle, onSearch }) {
  const [search, setSearch] = useState("");
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [toast, setToast] = useState(null);
  const { logout } = useAuth();
  const unread = notifs.filter(n=>!n.read).length;
  const doLogout = ()=>{ setShowLogout(false); logout(); setToast("Logged out successfully"); };

  return (
    <>
      <header className="h-16 bg-white border-b border-[#E6EAFF] flex items-center px-6 gap-3 sticky top-0 z-40 flex-shrink-0">
        <button onClick={onToggle} className="text-gray-400 hover:text-[#00377F] transition-colors p-1 rounded-lg hover:bg-[#E6EAFF]">
          <Ico n="menu" size={20}/>
        </button>

        {/* Search — icon is inline inside the input wrapper */}
        <div className="flex items-center gap-2 bg-[#E6EAFF]/70 border border-[#E6EAFF] rounded-xl px-3 h-9 w-56 focus-within:border-[#2695EB] focus-within:bg-white transition-colors">
          <Ico n="search" size={15} cls="text-gray-400 flex-shrink-0"/>
          <input
            value={search}
            onChange={e=>{ setSearch(e.target.value); onSearch?.(e.target.value); }}
            placeholder="Search task"
            className="bg-transparent outline-none text-sm text-[#1C1C1C] placeholder-gray-400 w-full"
          />
          <kbd className="text-[10px] text-gray-400 bg-white border border-[#E6EAFF] px-1.5 py-0.5 rounded font-mono flex-shrink-0">⌘F</kbd>
        </div>

        <div className="flex-1"/>

        <button className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:bg-[#E6EAFF] hover:text-[#2695EB] transition-colors">
          <Ico n="mail" size={18}/>
        </button>

        {/* Bell */}
        <div className="relative">
          <button onClick={()=>{ setShowNotif(p=>!p); setShowProfile(false); }}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors relative ${showNotif?"bg-[#E6EAFF] text-[#2695EB]":"text-gray-400 hover:bg-[#E6EAFF] hover:text-[#2695EB]"}`}>
            <Ico n="bell" size={18}/>
            {unread>0&&<span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"/>}
          </button>
          {showNotif&&<NotifDropdown notifs={notifs} setNotifs={setNotifs} onClose={()=>setShowNotif(false)}/>}
        </div>

        {/* Profile */}
        <div className="relative">
          <button onClick={()=>{ setShowProfile(p=>!p); setShowNotif(false); }}
            className={`flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl transition-colors ${showProfile?"bg-[#E6EAFF]":"hover:bg-[#E6EAFF]"}`}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00377F] to-[#2695EB] flex items-center justify-center text-white text-xs font-bold">{user.fname.slice(0,2)}</div>
            <div className="text-left leading-tight">
              <p className="text-sm font-bold text-[#1C1C1C]">{user.fname}</p>
              <p className="text-[11px] text-gray-400">{user.email}</p>
            </div>
          </button>
          {showProfile&&<ProfileDropdown user={user} onLogout={()=>{ setShowProfile(false); setShowLogout(true); }} onClose={()=>setShowProfile(false)}/>}
        </div>
      </header>

      {showLogout&&<LogoutModal onConfirm={doLogout} onCancel={()=>setShowLogout(false)}/>}
      {toast&&<Toast msg={toast} onDone={()=>setToast(null)}/>}
    </>
  );
}

/* ─── Page config ────────────────────────────────────────────────────────── */
const PAGE_META = {
  dashboard:  {title:"Dashboard",       sub:"Plan, prioritize, and accomplish your tasks with ease."},
  usage:      {title:"Usage Analytics", sub:"Zone-by-zone water consumption breakdown."},
  activities: {title:"Activities",      sub:"Team actions and system events log."},
  reminders:  {title:"Reminders",       sub:"Stay ahead of maintenance and audits."},
  reports:    {title:"Reports",         sub:"Download and review historical data."},
};
const PAGE_COMPS = {dashboard:DashboardPage,usage:UsagePage,activities:ActivitiesPage,reminders:RemindersPage,reports:ReportsPage};

/* ─── App ────────────────────────────────────────────────────────────────── */
export default function App() {
  const { user } = useAuth();
  const { logout } = useAuth();
  const [active, setActive] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [notifs, setNotifs] = useState(NOTIFS_INIT);
  const [collapsed, setCollapsed] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);
  const [toast, setToast] = useState(null);

  const navigate = useCallback((page)=>{
    if(page===active) return;
    setLoading(true);
    setTimeout(()=>{ setActive(page); setLoading(false); },500);
  },[active]);

  const doLogout = ()=>{ setLogoutModal(false); logout(); setToast("Logged out successfully"); };

  const Comp = PAGE_COMPS[active];
  const {title,sub} = PAGE_META[active];

  return (
    <>
      <GlobalStyle/>
      <div className="flex h-screen overflow-hidden">
        <Sidebar active={active} onNav={navigate} onLogout={()=>setLogoutModal(true)} collapsed={collapsed}/>

        <div className="flex-1 flex flex-col overflow-hidden bg-[#E6EAFF]">
          <Navbar user={user} notifs={notifs} setNotifs={setNotifs} onToggle={()=>setCollapsed(p=>!p)} onSearch={q=>console.log(q)}/>

          <main className="flex-1 overflow-y-auto p-7">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-[22px] font-extrabold text-[#1C1C1C] tracking-tight">{title}</h1>
                <p className="text-sm text-gray-400 mt-0.5">{sub}</p>
              </div>
              {active==="dashboard"&&(
                <div className="flex gap-3">
                  <button className="flex items-center gap-2 text-sm font-semibold text-white bg-[#00377F] hover:bg-[#2695EB] transition-colors px-5 py-2.5 rounded-xl">
                    <Ico n="plus" size={15}/> Add Project
                  </button>
                  <button className="text-sm font-semibold text-[#1C1C1C] border border-gray-200 bg-white px-5 py-2.5 rounded-xl hover:border-[#2695EB] hover:text-[#2695EB] transition-colors">
                    Import Data
                  </button>
                </div>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-4 gap-4">{[1,2,3,4].map(i=><Skel key={i}/>)}</div>
            ) : (
              <div className="page-in"><Comp/></div>
            )}
          </main>
        </div>
      </div>

      {logoutModal&&<LogoutModal onConfirm={doLogout} onCancel={()=>setLogoutModal(false)}/>}
      {toast&&<Toast msg={toast} onDone={()=>setToast(null)}/>}
    </>
  );
}