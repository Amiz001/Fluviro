import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useNavigate, useLocation } from "react-router-dom";

import Usage from "./Usage.jsx";
import Activities from "./Activities.jsx";
import Analytics from "./Analytics.jsx";
import Dashboard from "./Dashboard.jsx";
import Reminders from "./Reminders.jsx";
import Reports from "./Reports.jsx";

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
    @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
    @keyframes shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
    .page-in    { animation: fadeUp 0.3s ease both; }
    .shimmer-bg { background: linear-gradient(90deg,#E6EAFF 25%,#c7d2fe 50%,#E6EAFF 75%); background-size:1200px 100%; animation: shimmer 1.4s infinite; }
    .card-lift  { transition: transform 0.2s ease, box-shadow 0.2s ease; }
    .card-lift:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(38,149,235,0.14); }
    .row-hl:hover  { background: #f0f4ff; }
    .nav-btn       { transition: background 0.15s, color 0.15s; }
    .nav-btn:hover:not(.nav-active) { background: rgba(38,149,235,0.08); color: #2695EB; }
    .nav-active    { background: #2695EB !important; color: #fff !important; }
    .dd-item:hover { background: #E6EAFF; }
  `}</style>
);

const PAGE_META = {
  dashboard: {
    title: "Dashboard",
    sub: "Plan, prioritize, and accomplish your tasks with ease.",
  },
  usage: {
    title: "Usage Analytics",
    sub: "Zone-by-zone water consumption breakdown.",
  },
  "usage-daily": {
    title: "Daily Usage",
    sub: "Day-by-day water consumption details.",
  },
  "quality-analytics": {
    title: "Overview",
    sub: "Team actions and system events log.",
  },
  "quality-activities": {
    title: "Activities",
    sub: "Team actions and system events log.",
  },
  reminders: {
    title: "Reminders",
    sub: "Stay ahead of maintenance and audits.",
  },
  reports: { title: "Reports", sub: "Download and review historical data." },
};

const PAGE_COMPS = {
  dashboard: Dashboard,
  usage: Usage,
  "usage-overview": Usage,
  "usage-daily": Usage,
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

// Skeleton loader 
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

  const [notifs, setNotifs] = useState(NOTIFS_INIT);
  const [collapsed, setCollapsed] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [modalOpen, setModalOpen] = useState(false)

  const active = location.pathname.split("/")[2] ?? "dashboard";

  const Comp = PAGE_COMPS[active] ?? Dashboard;
  const pageMeta = PAGE_META[active] ?? PAGE_META.dashboard;

  const onNav = (id) => navigate(`/user/${id}`);
  const doLogout = () => {
    setLogoutModal(false);
    logout();
    setToast("Logged out successfully");
  };

  const handleModalOpen = (status) => {
    setModalOpen(status);
  }

  return (
    <>
      <GlobalStyle /> 

      {/* --- background shadow for modals*/}
      <div className={`bg-black/40 w-screen h-screen fixed z-10 ${modalOpen ? "visible" : "hidden"}`}></div>

      <div className="flex h-screen overflow-hidden">
        <Sidebar
          active={active}
          onNav={onNav}
          onLogout={() => setLogoutModal(true)}
          collapsed={collapsed}
        />

        <div className="flex-1 flex flex-col overflow-hidden bg-[#E6EAFF]">
          <Navbar
            user={user}
            active={active}
            notifs={notifs}
            setNotifs={setNotifs}
            onToggle={() => setCollapsed((p) => !p)}
            onSearch={(q) => console.log(q)}
          />

          <main className="flex-1 overflow-y-auto">
            {/* Page content */}
            <div className="page-in w-full relative z-0">
              <Comp setModalOpen={handleModalOpen} />
            </div>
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
