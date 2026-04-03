import { useState } from 'react'
import { Ico } from './Icons.jsx'

const NAV = [
  {id:"dashboard", label:"Dashboard", icon:"dashboard"},
  {
    id:"usage",
    label:"Usage",
    icon:"usage",
    children:[
      { id:"all-readings", label:"All Readings" },
      { id:"usage-pattern", label:"Usage Pattern" },
      { id:"bill-calculation", label:"Bill Calculation" },
    ],
  },
  {id:"activities",label:"Activities",icon:"activities"},
  {id:"reminders", label:"Reminders", icon:"reminders"},
  {id:"reports",   label:"Reports",   icon:"reports"},
];

export default function Sidebar({ active, onNav, onLogout, collapsed }) {
  const [open, setOpen] = useState({ usage: true });

  const isParentActive = (item) => item.children?.some((child) => child.id === active);

  return (
    <aside className={`${collapsed?"w-[70px]":"w-[230px]"} bg-white h-screen flex flex-col flex-shrink-0 border-r border-[#E6EAFF] transition-all duration-300`}>
      {/* Logo */}
      <div className={`flex items-center ${collapsed?"justify-center py-7":"gap-2.5 px-5 py-7"}`}>
        <div className="w-9 h-9 rounded-xl bg-[#00377F] flex items-center justify-center flex-shrink-0">
          <Ico n="droplet" size={17} cls="text-white"/>
        </div>
        {!collapsed&&<span className="text-lg font-extrabold text-[#00377F] tracking-tight">Aqua</span>}
      </div>

      {!collapsed&&<p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase px-5 mb-2">Menu</p>}

      <nav className={`flex-1 flex flex-col gap-0.5 ${collapsed?"px-2":"px-3"}`}>
        {NAV.map(item=>{
          const isActive=active===item.id;
          const parentActive = isParentActive(item);
          const showExpanded = !collapsed && !!open[item.id];
          return (
            <div key={item.id}>
              <button
                onClick={() => {
                  onNav(item.id);
                  if (item.children && !collapsed) {
                    setOpen((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                  }
                }}
                className={`nav-btn ${(isActive || parentActive)?"nav-active":""} flex items-center ${collapsed?"justify-center px-0":"gap-3 px-3"} w-full py-2.5 rounded-xl text-sm font-semibold`}
                style={{color:(isActive || parentActive)?undefined:"#6B7A99"}}
              >
                <Ico n={item.icon} size={18}/>
                {!collapsed&&<>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.id==="reminders"&&<span className="ml-auto text-[10px] font-bold bg-[#2695EB] text-white rounded-full px-1.5 py-0.5">12+</span>}
                  {item.children && (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      style={{ transform: showExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}
                    >
                      <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </>}
              </button>

              {item.children && showExpanded && (
                <div className="ml-4 pl-3 border-l border-[#E6EAFF] mt-1 mb-1 flex flex-col gap-0.5">
                  {item.children.map((child) => {
                    const childActive = active === child.id;
                    return (
                      <button
                        key={child.id}
                        onClick={() => onNav(child.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${childActive ? "bg-[#E6EAFF] text-[#2695EB]" : "text-[#6B7A99] hover:bg-gray-50 hover:text-[#2695EB]"}`}
                      >
                        {child.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!collapsed&&<p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase px-5 mt-5 mb-2">General</p>}

      <div className={`flex flex-col gap-0.5 ${collapsed?"px-2":"px-3"} mb-4`}>
        {[["Settings","settings"],["Help","mail"],["Logout","logout"]].map(([l,ic])=>(
          <button key={l} onClick={l==="Logout"?onLogout:undefined}
            className={`nav-btn flex items-center ${collapsed?"justify-center px-0":"gap-3 px-3"} w-full py-2.5 rounded-xl text-sm font-semibold`}
            style={{color:l==="Logout"?"#ef4444":"#6B7A99"}}>
            <Ico n={ic} size={18}/>
            {!collapsed&&l}
          </button>
        ))}
      </div>

      {!collapsed&&(
        <div className="mx-3 mb-4 rounded-2xl p-4 text-white" style={{background:"linear-gradient(135deg,#001a40,#003d8f)"}}>
          <p className="text-xs font-bold leading-snug">Download our<br/>Mobile App</p>
          <p className="text-[10px] text-blue-300 mt-0.5 mb-3">Get easy in another way</p>
          <button className="w-full py-2 rounded-xl bg-[#2695EB] hover:bg-blue-400 transition-colors text-xs font-bold">Download</button>
        </div>
      )}
    </aside>
  );
}
