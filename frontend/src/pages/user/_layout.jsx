import { useState, useCallback, useEffect } from "react";
import { useAuth } from '../../hooks/useAuth.js'
import { jwtDecode } from 'jwt-decode'
import { notificationAPI } from '../../services/api.js'

import Usage from './Usage.jsx'
import Activities from './Activities.jsx'
import Dashboard from './Dashboard.jsx'
import Reminders from './Reminders.jsx'
import Reports from './Reports.jsx'
import { Ico } from '../../components/Icons.jsx'

import Sidebar from '../../components/Sidebar.jsx'
import Navbar from '../../components/Navbar.jsx'
import Toast from '../../components/Toast.jsx'
import LogoutModal from '../../components/LogoutModal.jsx'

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

const PAGE_META = {
  dashboard:  {title:"Dashboard",       sub:"Plan, prioritize, and accomplish your tasks with ease."},
  usage:      {title:"Usage Analytics", sub:"Zone-by-zone water consumption breakdown."},
  activities: {title:"Activities",      sub:"Team actions and system events log."},
  reminders:  {title:"Reminders",       sub:"Stay ahead of maintenance and audits."},
  reports:    {title:"Reports",         sub:"Download and review historical data."},
};

const typeMap = {
  reminder: 'info',
  rain: 'alert',
  system: 'info',
  achievement: 'success',
  warning: 'alert',
  info: 'info',
};

const toRelativeTime = (value) => {
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return 'just now';
  const diffMs = Date.now() - time;
  const diffMin = Math.max(0, Math.floor(diffMs / 60000));
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} hr ago`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} day ago`;
};

const Skel = () => (
  <div className="rounded-2xl bg-white p-6 space-y-3">
    {[85,55,70].map((w,i)=>(
      <div key={i} className="rounded-lg shimmer-bg" style={{height:i===1?28:13,width:`${w}%`}}/>
    ))}
  </div>
);

const PAGE_COMPS = {dashboard:Dashboard,usage:Usage,activities:Activities,reminders:Reminders,reports:Reports};


export default function DashboardLayout({initial="dashboard"}) {
  const { user } = useAuth();
  const { logout } = useAuth();
  const [active, setActive] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [collapsed, setCollapsed] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);
  const [toast, setToast] = useState(null);

  const navigate = useCallback((page)=>{
    if(page===active) return;
    setLoading(true);
    setTimeout(()=>{ setActive(page); setLoading(false); },500);
  },[active]);

  const doLogout = ()=>{ setLogoutModal(false); logout(); setToast("Logged out successfully"); };

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const tokenUserId = (() => {
      if (!token) return null;
      try {
        return jwtDecode(token)?.id || null;
      } catch {
        return null;
      }
    })();

    const userId = user?._id || user?.id || tokenUserId;
    if (!userId) return;

    const loadNotifications = async () => {
      try {
        const res = await notificationAPI.getUserNotifications(userId);
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setNotifs(
          list.map((item) => ({
            id: item._id,
            title: item.title,
            msg: item.message,
            time: toRelativeTime(item.createdAt),
            read: !!item.isRead,
            type: typeMap[item.type] || 'info',
          }))
        );
      } catch {
        setNotifs([]);
      }
    };

    loadNotifications();
    const intervalId = setInterval(loadNotifications, 30000);
    return () => clearInterval(intervalId);
  }, [user]);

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