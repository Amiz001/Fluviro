import { useState, useEffect, useRef } from 'react'
import { Ico } from './Icons.jsx'

const Spinner = () => (
  <div className="flex items-center justify-center py-14">
    <div className="w-8 h-8 rounded-full border-4 border-[#E6EAFF] border-t-[#2695EB]" style={{animation:"spin 0.7s linear infinite"}}/>
  </div>
);

export default function NotifDropdown({ notifs, setNotifs, onClose }) {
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