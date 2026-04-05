import { useState, useEffect } from "react";
import { Ico } from '../../components/Icons.jsx'

const WEEK = [
  {d:"S",v:55},{d:"M",v:80},{d:"T",v:91,hi:true},{d:"W",v:70},{d:"T",v:62},{d:"F",v:48},{d:"S",v:40},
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

const statusBadge  = {Completed:"bg-blue-100 text-blue-700","In Progress":"bg-sky-100 text-sky-700",Pending:"bg-amber-100 text-amber-600"};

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

export default function Dashboard() {
  const max = Math.max(...WEEK.map(d=>d.v));
  return (
    <div className="flex flex-col gap-5 p-7">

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



