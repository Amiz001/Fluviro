import { useState, useCallback, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useNavigate, useLocation } from "react-router-dom";
import { notificationAPI } from "../../services/api.js";
import { jwtDecode } from "jwt-decode";

import Activities from "./WaterQuality/Activities.jsx";
import Analytics from "./WaterQuality/Analytics.jsx";
import Dashboard from "./Dashboard.jsx";
import Reminders from "./Reminder/Reminders.jsx";
import Reports from "./Reports.jsx";

import UsageScreen from "./WaterUsage/UsageScreen.jsx";
import UsagePatternScreen from "./WaterUsage/UsagePatternScreen.jsx";
import BillCalculationScreen from "./WaterUsage/BillCalculationScreen.jsx";
import AllReadingsScreen from "./WaterUsage/AllReadingsScreen.jsx";

import { Ico } from "../../components/Icons.jsx";
import Sidebar from "../../components/Sidebar.jsx";
import Navbar from "../../components/Navbar.jsx";
import Toast from "../../components/Toast.jsx";
import LogoutModal from "../../components/LogoutModal.jsx";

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

const PAGE_COMPS = {
  dashboard: Dashboard,
  usage: UsageScreen,
  "all-readings": AllReadingsScreen,
  "usage-pattern": UsagePatternScreen,
  "bill-calculation": BillCalculationScreen,
   activities: Activities,
  "quality-analytics": Analytics,
  "quality-activities": Activities,
  reminders: Reminders,
  reports: Reports,
};

const NOTIFS_INIT = [
  {
    id: 1,
    title: "High Usage Alert",
    msg: "Zone 3 exceeded daily limit by 23%",
    time: "2 min ago",
    read: false,
    type: "alert",
  },
  {
    id: 2,
    title: "Maintenance Due",
    msg: "Filter replacement needed in Sector B",
    time: "1 hr ago",
    read: false,
    type: "info",
  },
  {
    id: 3,
    title: "Report Ready",
    msg: "Weekly conservation report generated",
    time: "3 hrs ago",
    read: true,
    type: "success",
  },
  {
    id: 4,
    title: "Leak Detected",
    msg: "Pressure anomaly in District 7 line",
    time: "5 hrs ago",
    read: false,
    type: "alert",
  },
];

const typeMap = {
  reminder: "info",
  rain: "alert",
  system: "info",
  achievement: "success",
  warning: "alert",
  info: "info",
};

const toRelativeTime = (value) => {
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return "just now";
  const diffMs = Date.now() - time;
  const diffMin = Math.max(0, Math.floor(diffMs / 60000));
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} hr ago`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} day ago`;
};

const Skel = () => (
  <div className="rounded-2xl bg-white p-6 space-y-3">
    {[85, 55, 70].map((w, i) => (
      <div
        key={i}
        className="rounded-lg shimmer-bg"
        style={{ height: i === 1 ? 28 : 13, width: `${w}%` }}
      />
    ))}
  </div>
);

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [collapsed, setCollapsed] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [modalOpen, setModalOpen] = useState(false)

  const active = location.pathname.split("/")[2] ?? "dashboard";

  const Comp = PAGE_COMPS[active] ?? Dashboard;

  const onNav = (id) => navigate(`/user/${id}`);
  const doLogout = () => {
    setLogoutModal(false);
    logout();
    setToast("Logged out successfully");
  };

  // Notification fetching
  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const res = await notificationAPI.getUserNotifications(user._id);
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
    const intervalId = setInterval(loadNotifications, 10000);
    return () => clearInterval(intervalId);
  }, [user]);

  return (
    <>
      <GlobalStyle />
      <div className={`bg-black/40 w-screen h-screen fixed z-10 ${modalOpen ? "visible" : "hidden"}`}></div>
      <div className="flex h-screen overflow-hidden">
        <Sidebar
          active={active}
          onNav={onNav}
          onLogout={() => setLogoutModal(true)}
          collapsed={collapsed}
        />

        <div className="flex-1 flex flex-col overflow-hidden bg-[#F1F2FC]">
          <Navbar
            user={user}
            notifs={notifs}
            setNotifs={setNotifs}
            onToggle={() => setCollapsed((p) => !p)}
            onSearch={(q) => console.log(q)}
          />

          <main className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="grid grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skel key={i} />
                ))}
              </div>
            ) : (
              <div className="page-in">
                <Comp />
              </div>
            )}
          </main>
        </div>
      </div>

      {logoutModal && (
        <LogoutModal
          onConfirm={doLogout}
          onCancel={() => setLogoutModal(false)}
        />
      )}
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </>
  );
}




