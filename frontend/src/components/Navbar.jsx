import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'

import ProfileDropdown from './ProfileDropdown.jsx'
import NotifDropdown from './NotifDropdown.jsx'
import Toast from './Toast.jsx'
import { Ico } from './Icons.jsx'
import LogoutModal from '../components/LogoutModal.jsx'

export default function Navbar({ user, notifs, setNotifs, onToggle, onSearch }) {
  const [search, setSearch] = useState("");
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [toast, setToast] = useState(null);
  const { logout } = useAuth();
  const unread = notifs.filter(n=>!n.read).length;
  const doLogout = ()=>{ setShowLogout(false); logout(); setToast("Logged out successfully"); };
  const profileImageSrc = user?.profilePhoto;

  return (
    <>
      <header className="h-16 bg-white border-b border-[#E6EAFF] flex items-center px-6 gap-3 sticky top-0 z-40 flex-shrink-0">
        <button onClick={onToggle} className="text-gray-400 hover:text-[#00377F] transition-colors p-1 rounded-lg hover:bg-[#E6EAFF]">
          <Ico n="menu" size={20}/>
        </button>

        {/* Search */}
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
            <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-[#00377F] to-[#2695EB] flex items-center justify-center text-white text-xs font-bold">
              {profileImageSrc ? (
                <img
                  src={profileImageSrc}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                user?.fname?.slice(0, 2)?.toUpperCase() || "U"
              )}
            </div>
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