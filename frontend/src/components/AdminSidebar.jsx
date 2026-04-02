import { useState } from "react";
import { Ico } from "./Icons.jsx";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  {
    id: "users",
    label: "Users",
    icon: "droplet",
    children: [{ id: "all-users", label: "User info" }],
  },
  {
    id: "Water Usage",
    label: "Water Meter",
    icon: "usage",
    children: [
      { id: "usage-overview", label: "Meter Management" },
      { id: "meter-readings", label: "Meter Readings" },
      { id: "rate-management", label: "Tariff Management" },
    ],
  },
  {
    id: "activities",
    label: "Activities",
    icon: "droplet",
    children: [
      { id: "quality-overview", label: "Overview" },
      { id: "quality-activities", label: "Activities" },
    ],
  },
];

export default function Sidebar({ active, onNav, onLogout, collapsed }) {
  const [open, setOpen] = useState({});
  const toggleOpen = (id) => setOpen((p) => ({ ...p, [id]: !p[id] }));

  return (
    <aside
      className={`${collapsed ? "w-[70px]" : "w-[230px]"} bg-white h-screen flex flex-col flex-shrink-0 border-r border-[#E6EAFF] transition-all duration-300`}
    >
      {/* Logo */}
      <div
        className={`flex items-center ${collapsed ? "justify-center py-7" : "gap-2.5 px-5 py-7"}`}
      >
        <div className="w-9 h-9 rounded-xl bg-[#00377F] flex items-center justify-center flex-shrink-0">
          <Ico n="droplet" size={17} cls="text-white" />
        </div>
        {!collapsed && (
          <span className="text-lg font-extrabold text-[#00377F] tracking-tight">
            Aqua
          </span>
        )}
      </div>

      {!collapsed && (
        <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase px-5 mb-2">
          Menu
        </p>
      )}

      <nav
        className={`flex-1 flex flex-col gap-0.5 ${collapsed ? "px-2" : "px-3"} overflow-y-auto`}
      >
        {NAV.map((item) => {
          const isActive = active === item.id;
          const isParentOf = item.children?.some((c) => c.id === active);
          const highlighted = isActive || isParentOf;
          const isExpanded = open[item.id];

          return (
            <div key={item.id}>
              {/* Main nav button */}
              <div className="relative">
                {/* Left active bar */}
                {highlighted && !collapsed && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[6px] h-8 rounded-r-full bg-[#2695EB]" />
                )}

                <button
                  onClick={() => {
                    if (item.children && !collapsed) {
                      toggleOpen(item.id);
                    } else {
                      onNav(item.id);
                    }
                  }}
                  className={`nav-btn ${isActive ? "text-[#2695EB] font-extrabold" : ""} flex items-center ${collapsed ? "justify-center px-0" : "gap-3 px-3"} w-full py-2.5 rounded-xl text-sm font-semibold transition-colors`}
                  style={{
                    color: isActive
                      ? undefined
                      : isParentOf
                        ? "#2695EB"
                        : "#6B7A99",
                  }}
                >
                  <Ico n={item.icon} size={18} />

                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left">{item.label}</span>

                      {item.id === "reminders" && (
                        <span className="text-[10px] font-bold bg-[#2695EB] text-white rounded-full px-1.5 py-0.5">
                          12+
                        </span>
                      )}

                      {item.children && (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                          style={{
                            transition: "transform 0.2s",
                            transform: isExpanded
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                            color: isParentOf ? "#2695EB" : "#6B7A99",
                          }}
                        >
                          <path
                            d="M2 4l4 4 4-4"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </>
                  )}
                </button>
              </div>

              {/* Sub-items */}
              {item.children && !collapsed && (
                <div
                  style={{
                    maxHeight: isExpanded
                      ? `${item.children.length * 44}px`
                      : "0px",
                    overflow: "hidden",
                    transition: "max-height 0.25s ease",
                  }}
                >
                  <div className="ml-4 pl-3 border-l border-[#E6EAFF] mt-0.5 mb-1 flex flex-col gap-0.5">
                    {item.children.map((child) => {
                      const childActive = active === child.id;
                      return (
                        <div key={child.id} className="relative">
                          {/*{childActive && (
                            <span className="absolute left-[-13px] top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[#2695EB]" />
                          )} */}
                          <button
                            onClick={() => onNav(child.id)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                              childActive
                                ? "bg-[#E6EAFF] text-[#2695EB]"
                                : "text-[#6B7A99] hover:bg-gray-50 hover:text-[#2695EB]"
                            }`}
                          >
                            {child.label}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!collapsed && (
        <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase px-5 mt-5 mb-2">
          General
        </p>
      )}

      <div
        className={`flex flex-col gap-0.5 ${collapsed ? "px-2" : "px-3"} mb-4`}
      >
        {[
          ["Settings", "settings"],
          ["Help", "mail"],
          ["Logout", "logout"],
        ].map(([l, ic]) => (
          <button
            key={l}
            onClick={l === "Logout" ? onLogout : undefined}
            className={`nav-btn flex items-center ${collapsed ? "justify-center px-0" : "gap-3 px-3"} w-full py-2.5 rounded-xl text-sm font-semibold`}
            style={{ color: l === "Logout" ? "#ef4444" : "#6B7A99" }}
          >
            <Ico n={ic} size={18} />
            {!collapsed && l}
          </button>
        ))}
      </div>
    </aside>
  );
}
