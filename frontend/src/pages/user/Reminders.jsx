import { useState } from 'react'
import { Ico } from '../../components/Icons.jsx'


const REMINDERS = [
  {id:1,title:"Zone Audit",        desc:"Submit to municipal authority",    date:"Mar 25",priority:"high"},
  {id:2,title:"Filter Replace",    desc:"Zone 5 & 7 filters needed",        date:"Mar 28",priority:"medium"},
  {id:3,title:"Team Briefing",     desc:"Monthly stand-up meeting",         date:"Apr 1", priority:"low"},
  {id:4,title:"Calibration",       desc:"Sensor calibration all districts", date:"Apr 5", priority:"high"},
];

const priorityBadge= {high:"bg-red-100 text-red-600",medium:"bg-amber-100 text-amber-600",low:"bg-green-100 text-green-600"};

export default function Reminders() {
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