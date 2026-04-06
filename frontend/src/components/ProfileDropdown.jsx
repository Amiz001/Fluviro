import { useNavigate } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { Ico } from './Icons.jsx'

export default function ProfileDropdown({ user, onLogout, onClose }) {
  const ref = useRef(null);
  const navigate = useNavigate();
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
      {["View Profile"].map(l=>(
        <button key={l} className="dd-item flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors">
          <Ico n={l==="View Profile"?"user":"settings"} size={15}/> {l}
        </button>
      ))}
        <button onClick={() => {navigate('/user/profile')}} className="dd-item flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors">
          <Ico n="user" size={15}/> View Profile
        </button>
      <button onClick={onLogout} className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors">
        <Ico n="logout" size={15}/> Logout
      </button>
    </div>
  );
}