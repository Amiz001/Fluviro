import { useState, useCallback } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useNavigate, useLocation } from "react-router-dom";

import Activities from "./Activities.jsx";
import Dashboard from "./Dashboard.jsx";
import Reminders from "./Reminders.jsx";
import Reports from "./Reports.jsx";

//Water usage imports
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

const PAGE_META = {
  dashboard: {
    title: "Dashboard",
    sub: "Plan, prioritize, and accomplish your tasks with ease.",
  },
  usage: {
    title: "Usage Analytics",
    sub: "Zone-by-zone water consumption breakdown.",
  },
  "all-readings": {
    title: "All Readings",
    sub: "View and manage recorded water meter readings.",
  },
  "usage-pattern": {
    title: "Usage Pattern",
    sub: "Analyze hourly and daily usage trends.",
  },
  "bill-calculation": {
    title: "Bill Calculation",
    sub: "Calculate monthly water bills using configured rates.",
  },
  activities: {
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
  usage: UsageScreen,
  "all-readings": AllReadingsScreen,
  "usage-pattern": UsagePatternScreen,
  "bill-calculation": BillCalculationScreen,
  activities: Activities,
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
  const [loading, setLoading] = useState(false);
  const [notifs, setNotifs] = useState(NOTIFS_INIT);
  const [collapsed, setCollapsed] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);
  const [toast, setToast] = useState(null);

  const active = location.pathname.split("/")[2] ?? "dashboard";

  const Comp = PAGE_COMPS[active] ?? Dashboard;
  const pageMeta = PAGE_META[active] ?? PAGE_META.dashboard;
  const { title, sub } = PAGE_META[active];

  const onNav = (id) => navigate(`/user/${id}`);
  const doLogout = () => {
    setLogoutModal(false);
    logout();
    setToast("Logged out successfully");
  };

  return (
    <>
      <GlobalStyle />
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
            <div className="flex items-start justify-between">
              {!(
                active === "all-readings" ||
                active === "usage" ||
                active === "usage-pattern" ||
                active === "bill-calculation"
              ) && (
                <div>
                  <h1 className="text-[22px] font-extrabold text-[#1C1C1C] tracking-tight">
                    {title}
                  </h1>
                  <p className="text-sm text-gray-400 mt-0.5">{sub}</p>
                </div>
              )}
              {active === "dashboard" && (
                <div className="flex gap-3">
                  <button className="flex items-center gap-2 text-sm font-semibold text-white bg-[#00377F] hover:bg-[#2695EB] transition-colors px-5 py-2.5 rounded-xl">
                    <Ico n="plus" size={15} /> Add Project
                  </button>
                  <button className="text-sm font-semibold text-[#1C1C1C] border border-gray-200 bg-white px-5 py-2.5 rounded-xl hover:border-[#2695EB] hover:text-[#2695EB] transition-colors">
                    Import Data
                  </button>
                </div>
              )}
            </div>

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
