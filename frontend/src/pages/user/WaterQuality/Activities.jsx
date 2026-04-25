import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { createPortal } from 'react-dom'
import { userAPI } from '../../../services/api'
import { useAuth } from '../../../hooks/useAuth'
import { Ico, IcoMaterial } from '../../../components/Icons'
import Toast from '../../../components/Toast'

const PageStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    .ap * { font-family:'Plus Jakarta Sans',sans-serif; box-sizing:border-box; }
    @keyframes fadeUp  {from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeIn  {from{opacity:0}to{opacity:1}}
    @keyframes spin    {to{transform:rotate(360deg)}}
    @keyframes shimmer {0%{background-position:-600px 0}100%{background-position:600px 0}}
    @keyframes pulse   {0%,100%{opacity:1}50%{opacity:.4}}
    @keyframes slideIn {from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    .a-fade  { animation:fadeUp  0.32s ease both; }
    .a-in    { animation:fadeIn  0.2s  ease both; }
    .a-slide { animation:slideIn 0.25s ease both; }
    .shimmer { background:linear-gradient(90deg,#E6EAFF 25%,#c7d2fe 50%,#E6EAFF 75%);background-size:1200px 100%;animation:shimmer 1.4s infinite; }
    .spin    { animation:spin 0.72s linear infinite; }
    .pulse-d { animation:pulse 1.8s ease-in-out infinite; }
    .cl      { transition:transform .2s,box-shadow .2s; }
    .cl:hover{ transform:translateY(-2px);box-shadow:0 8px 24px rgba(38,149,235,.13); }
    .rhl:hover { background:#f0f4ff; }
    .mo { animation:fadeIn  0.18s ease; }
    .mb { animation:fadeUp  0.22s ease; }
    .chip { transition:background .14s,color .14s,border-color .14s; }
    .chip:hover:not(.ca) { background:#E6EAFF;border-color:#2695EB;color:#2695EB; }
    .ca  { background:#00377F!important;color:#fff!important;border-color:#00377F!important; }
    .inf { transition:border-color .15s,box-shadow .15s; }
    .inf:focus { border-color:#2695EB;box-shadow:0 0 0 3px rgba(38,149,235,.11);outline:none; }
    .btn-p { transition:background .15s; }
    .btn-p:hover { background:#2695EB; }
    .pbn:hover:not(:disabled) { background:#E6EAFF;color:#2695EB; }
    .pbn:disabled { opacity:.38;cursor:not-allowed; }
    .ddi:hover { background:#E6EAFF; }
    select.inf { appearance:none; }
    .sthin::-webkit-scrollbar{width:4px;}
    .sthin::-webkit-scrollbar-thumb{background:#c7d2fe;border-radius:99px;}
  `}</style>
);

// HELPERS 
const fmtDate  = d => new Date(d).toLocaleDateString("en-US",{day:"2-digit",month:"short",year:"numeric"});
const fmtTime  = d => new Date(d).toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit",hour12:true});
const todayStr = () => new Date().toISOString().split("T")[0];

const pollColor = v => {
  if (v < 3)  return {t:"text-green-600",  b:"bg-green-50",  bar:"bg-green-400",  lbl:"Low"};
  if (v < 6)  return {t:"text-amber-600",  b:"bg-amber-50",  bar:"bg-amber-400",  lbl:"Medium"};
  if (v < 8.5)return {t:"text-orange-600", b:"bg-orange-50", bar:"bg-orange-400", lbl:"High"};
  return            {t:"text-red-600",    b:"bg-red-50",    bar:"bg-red-400",    lbl:"Critical"};
};

const catColor = {
  Vehicle:      "bg-blue-100 text-blue-700",
  Garden:       "bg-green-100 text-green-700",
  Household:    "bg-violet-100 text-violet-700",
  Personal:     "bg-sky-100 text-sky-700",
  Recreational: "bg-orange-100 text-orange-700",
};

// TOP SUMMARY CARDS
function SummaryCards({activities}){ 
  const totalW  = activities.reduce((s,a)=>s+(a.water_used||0),0);
  const avgPoll = activities.length?(activities.reduce((s,a)=>s+(a.pollution_impact||0),0)/activities.length).toFixed(1):0;
  const todayCt = activities.filter(a=>new Date(a.date).toDateString()===new Date().toDateString()).length;
  const aiReady = activities.filter(a=>a.ecoFriendly_alternative.suggestion).length;

  const cards = [
    {icon:"droplet",  label:"Total Water Used",     value:`${totalW.toLocaleString()} L`, sub:"Across filtered view",   filled:true},
    {icon:"activity", label:"Activities Logged",     value:activities.length,               sub:"In current view",        filled:false, accent:"#00377F"},
    {icon:"zap",      label:"Today's Activities",    value:todayCt,                          sub:"Logged today",           filled:false, accent:"#2695EB"},
    {icon:"spark",    label:"AI Insights Ready",     value:`${aiReady}/${activities.length}`,sub:"Generated suggestions",  filled:false, accent:"#00377F"},
  ];

  return (
    <div className="grid grid-cols-4 gap-4 mb-5">
      {cards.map((c,i)=>(
        <div key={i} className={`rounded-2xl p-5 cl a-fade ${c.filled?"text-white":"bg-white"}`}
          style={{animationDelay:`${i*0.06}s`, ...(c.filled?{background:"linear-gradient(135deg,#00377F 0%,#1055a8 100%)"}:{})}}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-semibold tracking-wide ${c.filled?"text-blue-200":"text-gray-400"}`}>{c.label}</span>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{background:c.filled?"rgba(255,255,255,.15)":`${c.accent}1a`}}>
              <Ico n={c.icon} size={15} cls={c.filled?"text-blue-100":""} />
            </div>
          </div>
          <p className={`text-3xl font-bold tracking-tight mb-1 ${c.filled?"text-white":"text-[#1C1C1C]"}`}>{c.value}</p>
          <p className={`text-xs ${c.filled?"text-blue-200":"text-gray-400"}`}>{c.sub}</p>
        </div>
      ))}
    </div>
  );
}

// USER ACTIVITY CARD
function ActivityCard({ua, onEdit, onDelete, idx, activities}){
  const [open, setOpen] = useState(false);
  const pc = pollColor(ua.pollution_impact);
  const cc = catColor[ua.activityId?.category] || "bg-gray-100 text-gray-600";
  const pct = Math.min(100, (ua.pollution_impact/10)*100);

  const ml = (ua) => {
    if (ua.is_custom) return "Custom";
    const cat = activities.find(a=>a._id===(ua.activityId?._id||ua.activityId));
    return cat?.methods.find(m=>m.method_code===ua.method_code)?.label || ua.method_code || "—";
  };

  return (
    <div className={`relative bg-white rounded-2xl border border-[#E6EAFF] cl a-fade overflow-visible flex flex-col`}
      style={{animationDelay:`${idx*0.05}s`}}>

      {/* Main Card Content */}
      <div className={`relative bg-white rounded-2xl transition-all duration-300 z-10 ${open ? 'transform -translate-y-2 shadow-lg' : ''}`}>
        {/* Header */}
        <div className="flex items-start justify-between p-5 pb-5">
          <div className="flex items-center gap-0 px-2">
            {/*<div className="w-11 h-11 rounded-xl bg-[#E6EAFF] flex items-center justify-center text-2xl flex-shrink-0 select-none">
              {ua.activityId?.emoji||<Ico n="droplet" size={13}/>}
            </div>*/}
            <div>
              <p className="text-sm font-bold text-[#1C1C1C] leading-snug">{ua.activityId?.name||"Activity"}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{fmtDate(ua.date)} · {fmtTime(ua.date)}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 opacity-90">
            <button onClick={()=>onEdit(ua)}
              className="w-8 h-8 rounded-lg bg-[#E6EAFF] flex items-center justify-center text-[#2695EB] hover:bg-[#2695EB] hover:text-white transition-colors">
              <IcoMaterial n="edit_square" size={16} />
            </button>
            <button onClick={()=>onDelete(ua)}
              className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-400 hover:bg-red-500 hover:text-white transition-colors">
              <IcoMaterial n="delete" size={18} />
            </button>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5 px-5 pb-3">
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${cc}`}>{ua.activityId?.category}</span>
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E6EAFF] text-[#2695EB]">{ml(ua)}</span>
          {ua.uses_detergent&&<span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-600">Detergent</span>}
          {ua.is_custom&&<span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-600">Custom</span>}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3 px-5 pb-4">
          <div className="bg-[#E6EAFF]/60 rounded-xl p-3">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Water Used</p>
            <p className="text-xl font-bold text-[#00377F]">{ua.water_used}<span className="text-xs font-semibold text-gray-400 ml-0.5">L</span></p>
          </div>
          <div className={`rounded-xl p-3 ${pc.b}`}>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Pollution</p>
            <p className={`text-xl font-bold ${pc.t}`}>{ua.pollution_impact?.toFixed(1)}<span className={`text-[11px] font-bold ml-1 ${pc.t}`}>{pc.lbl}</span></p>
          </div>
        </div>

        {/* Pollution bar */}
        <div className="px-5 pb-4">
          <div className="h-1.5 bg-[#E6EAFF] rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${pc.bar} transition-all duration-700`} style={{width:`${pct}%`}}/>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#E6EAFF] mx-5"/>

        {/* AI Suggestion Button */}
        <div className="p-5 pt-3 mt-auto">
          {ua.ecoFriendly_alternative?.suggestion !== "Generating..." ? (
            <button onClick={()=>setOpen(p=>!p)}
              className="flex items-center gap-2 text-xs font-semibold text-[#2695EB] hover:text-[#00377F] transition-colors w-full text-left group relative z-20">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#2695EB] to-[#00377F] flex items-center justify-center flex-shrink-0">
                <Ico n="spark" size={11} cls="text-white"/>
              </div>
              <span>AI Suggestion</span>
              <Ico n="chevUp" size={13} cls={`ml-auto transition-transform duration-200 ${open ? "rotate-180" : ""}`}/>
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                <div className="w-2 h-2 rounded-full bg-amber-400 pulse-d"/>
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-600">Generating AI suggestion…</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Usually ready in a few seconds</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Suggestion Popup */}
      {open && ua.ecoFriendly_alternative?.suggestion !== "Generating..." && (
        <>
          {/* Overlay to capture clicks outside */}
          <div 
            className="fixed inset-0 z-20" 
            onClick={() => setOpen(false)}
          />
          
          {/* Suggestion Popup */}
          <div className="absolute bottom-full left-0 right-0 mb-2 z-30 animate-slideUp">
            <div className="bg-gradient-to-br from-[#E6EAFF] to-white border-2 border-[#2695EB] rounded-xl shadow-xl overflow-hidden">
              {/* Header with close button */}
              <div className="flex items-center justify-between p-3 bg-[#2695EB]/10 border-b border-[#2695EB]/20">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-[#2695EB] to-[#00377F] flex items-center justify-center">
                    <Ico n="spark" size={10} cls="text-white"/>
                  </div>
                  <span className="text-xs font-bold text-[#00377F]">AI Eco-Friendly Alternative</span>
                </div>
                <button 
                  onClick={() => setOpen(false)}
                  className="w-6 h-6 rounded-lg hover:bg-white/50 flex items-center justify-center transition-colors"
                >
                  <Ico n="xmark" size={12} cls="text-gray-500"/>
                </button>
              </div>
              
              {/* Content */}
              <div className="p-4">
                <p className="text-sm text-[#1C1C1C] leading-relaxed">
                  {ua.ecoFriendly_alternative.suggestion}
                </p>
                <div className="mt-3 pt-2 border-t border-[#2695EB]/10 flex items-center justify-between">
                  <p className="text-[10px] text-gray-400">
                    ✦ Generated {fmtDate(ua.createdAt)}
                  </p>
                  <button 
                    onClick={() => setOpen(false)}
                    className="text-[10px] font-semibold text-[#2695EB] hover:text-[#00377F] transition-colors"
                  >
                    Got it
                  </button>
                </div>
              </div>
              
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-r-2 border-b-2 border-[#2695EB]/20"></div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// DELETE POPUP MODAL
function DeleteModal({ua, onConfirm, onCancel, loading}){
  
  return (
    <div className="absolute inset-0 bg-black/55 flex items-center justify-center z-20 transition-all duration-300">
      <div className="bg-white rounded-2xl p-8 w-80 shadow-2xl text-center mb">
        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4 text-red-500">
          <Ico n="trash" size={22}/>
        </div>
        <h3 className="text-base font-bold text-[#1C1C1C] mb-1">Delete Activity?</h3>
        <p className="text-sm text-gray-500 leading-relaxed mb-1">
          <span className="font-semibold text-[#1C1C1C]">{ua.activityId?.name}</span> · {fmtDate(ua.date)}
        </p>
        <p className="text-xs text-gray-400 mb-6">This record will be permanently removed and your water quality log will be updated.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={loading}
            className="flex-1 py-3 rounded-xl border border-[#E6EAFF] text-sm font-semibold text-gray-500 hover:bg-[#E6EAFF] transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={() => {onConfirm(ua._id)}} disabled={loading}
            className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {loading&&<div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent spin"/>}
            {loading?"Deleting…":"Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ADD / EDIT MODAL
function ActivityModal({mode, existing, onClose, onSave, refetch, activities}){
  const isEdit = mode==="edit";

  const getInitial = () => {
    if (!isEdit||!existing) return {activityId:"",method_code:"",water_input:"",is_custom:false,uses_detergent:false,date:todayStr()};
    return {
      activityId:    existing.activityId?._id||existing.activityId||"",
      userId:    existing.userId?._id||existing.userId||"",
      method_code:   existing.method_code||"",
      water_input:   existing.is_custom?String(existing.water_used):"",
      is_custom:     existing.is_custom||false,
      uses_detergent:existing.uses_detergent||false,
      date:          (existing.date||todayStr()).split("T")[0],
    };
  };

  const [form, setForm]     = useState(getInitial);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [catF, setCatF]     = useState(()=>{
    if (!isEdit||!existing) return "";
    return activities.find(a=>a._id===(existing.activityId?._id||existing.activityId))?.category||"";
  });

  const selAct    = activities.find(a=>a._id===form.activityId);
  const selMethod = selAct?.methods.find(m=>m.method_code===form.method_code);
  const cats      = [...new Set(activities.map(a=>a.category))];
  const filtActs  = catF ? activities.filter(a=>a.category===catF) : activities;

  const set=(k,v)=>{setForm(p=>({...p,[k]:v}));if(errors[k])setErrors(p=>({...p,[k]:""}));};

  const handleAct=id=>{set("activityId",id);set("method_code","");set("is_custom",false);set("water_input","");};
  const handleMethod=code=>{
    if(code==="__custom__"){set("method_code","");set("is_custom",true);set("water_input","");}
    else{set("method_code",code);set("is_custom",false);set("water_input","");}
  };

  const validate=()=>{
    const e={};
    if(!form.activityId) e.activityId="Please select an activity.";
    if(!form.is_custom&&!form.method_code) e.method_code="Please select a method or Custom.";
    if(form.is_custom&&(!form.water_input||isNaN(form.water_input)||Number(form.water_input)<=0))
      e.water_input="Enter a valid amount (L).";
    if(!form.date) e.date="Please pick a date.";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit=async()=>{
    if(!validate()) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  const waterDisplay = form.is_custom ? null : (selMethod?.water_quantity ?? null);

  return (
    <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4 mo">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col mb">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6EAFF]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00377F] flex items-center justify-center">
              <Ico n={isEdit?"edit":"plus"} size={17} cls="text-white"/>
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1C1C1C]">{isEdit?"Edit Activity":"Log New Activity"}</h2>
              <p className="text-xs text-gray-400">Track your water consumption</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-[#E6EAFF] flex items-center justify-center text-gray-400 hover:bg-gray-200 transition-colors">
            <Ico n="xmark" size={14}/>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 sthin">

          {/* Category filter */}
          <div>
            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Filter by Category</label>
            <div className="flex flex-wrap gap-1.5">
              <button onClick={()=>setCatF("")} className={`chip text-xs font-semibold px-3 py-1.5 rounded-lg border ${!catF?"ca":"border-[#E6EAFF] text-gray-500 bg-white"}`}>All</button>
              {cats.map(c=>(
                <button key={c} onClick={()=>setCatF(c)} className={`chip text-xs font-semibold px-3 py-1.5 rounded-lg border ${catF===c?"ca":"border-[#E6EAFF] text-gray-500 bg-white"}`}>{c}</button>
              ))}
            </div>
          </div>

          {/* Activity */}
          <div>
            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Activity <span className="text-red-400">*</span></label>
            <div className="relative">
              <select value={form.activityId} onChange={e=>handleAct(e.target.value)}
                className={`inf w-full h-11 pl-3 pr-9 rounded-xl border text-sm font-medium text-[#1C1C1C] bg-white ${errors.activityId?"border-red-300 bg-red-50":"border-[#E6EAFF]"}`}>
                <option value="">— Select activity —</option>
                {filtActs.map(a=><option key={a._id} value={a._id}>{a.emoji} {a.name}</option>)}
              </select>
              <Ico n="chevDown" size={14} cls="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
            </div>
            {errors.activityId&&<p className="text-xs text-red-500 mt-1">{errors.activityId}</p>}
          </div>

          {/* Methods */}
          {selAct&&(
            <div className="a-fade">
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Method <span className="text-red-400">*</span></label>
              <div className="grid grid-cols-2 gap-2">
                {selAct.methods.map(m=>(
                  <button key={m.method_code} onClick={()=>handleMethod(m.method_code)}
                    className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all ${form.method_code===m.method_code&&!form.is_custom?"border-[#2695EB] bg-[#E6EAFF] shadow-sm":"border-[#E6EAFF] bg-white hover:border-[#2695EB]/50"}`}>
                    <span className="text-xs font-bold text-[#1C1C1C]">{m.label}</span>
                    <span className="text-[11px] text-[#2695EB] font-bold mt-1">{m.water_quantity} L</span>
                  </button>
                ))}
                <button onClick={()=>handleMethod("__custom__")}
                  className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all ${form.is_custom?"border-[#2695EB] bg-[#E6EAFF] shadow-sm":"border-[#E6EAFF] bg-white hover:border-[#2695EB]/50"}`}>
                  <span className="text-xs font-bold text-[#1C1C1C]">Custom</span>
                  <span className="text-[11px] text-gray-400 font-semibold mt-1">Enter manually</span>
                </button>
              </div>
              {errors.method_code&&<p className="text-xs text-red-500 mt-1">{errors.method_code}</p>}
            </div>
          )}

          {/* Water amount */}
          {(waterDisplay!==null||form.is_custom)&&(
            <div className="a-fade">
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Water Amount (L) <span className="text-red-400">*</span></label>
              {form.is_custom?(
                <>
                  <input type="number" min="1" placeholder="e.g. 50" value={form.water_input}
                    onChange={e=>set("water_input",e.target.value)}
                    className={`inf w-full h-11 px-4 rounded-xl border text-sm font-medium text-[#1C1C1C] ${errors.water_input?"border-red-300 bg-red-50":"border-[#E6EAFF]"}`}/>
                  {errors.water_input&&<p className="text-xs text-red-500 mt-1">{errors.water_input}</p>}
                </>
              ):(
                <div className="flex items-center gap-3 h-11 px-4 rounded-xl bg-[#E6EAFF] border border-[#2695EB]/30">
                  <Ico n="droplet" size={16} cls="text-[#2695EB]"/>
                  <span className="text-sm font-bold text-[#00377F]">{waterDisplay} L</span>
                  <span className="text-xs text-gray-400">— fixed for this method</span>
                </div>
              )}
            </div>
          )}

          {/* Detergent toggle */}
          <div className="flex items-center gap-3">
            <button type="button" onClick={()=>set("uses_detergent",!form.uses_detergent)}
              className={`w-11 h-6 rounded-full transition-colors duration-200 relative flex-shrink-0 ${form.uses_detergent?"bg-[#00377F]":"bg-gray-200"}`}>
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-200 ${form.uses_detergent?"left-[22px]":"left-0.5"}`}/>
            </button>
            <div>
              <p className="text-sm font-semibold text-[#1C1C1C]">Uses Detergent</p>
              <p className="text-xs text-gray-400">Affects pollution impact calculation</p>
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Date <span className="text-red-400">*</span></label>
            <div className="relative">
              <Ico n="calendar" size={15} cls="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
              <input type="date" max={todayStr()} value={form.date} onChange={e=>set("date",e.target.value)}
                className={`inf w-full h-11 pl-10 pr-3 rounded-xl border text-sm font-medium text-[#1C1C1C] ${errors.date?"border-red-300 bg-red-50":"border-[#E6EAFF]"}`}/>
            </div>
            {errors.date&&<p className="text-xs text-red-500 mt-1">{errors.date}</p>}
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E6EAFF] flex gap-3">
          <button onClick={onClose} disabled={saving}
            className="flex-1 py-3 rounded-xl border border-[#E6EAFF] text-sm font-semibold text-gray-500 hover:bg-[#E6EAFF] transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={submit} disabled={saving}
            className="flex-1 py-3 rounded-xl bg-[#00377F] btn-p text-white text-sm font-bold disabled:opacity-60 flex items-center justify-center gap-2">
            {saving&&<div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent spin"/>}
            {saving?(isEdit?"Updating…":"Saving…"):(isEdit?"Update Activity":"Log Activity")}
          </button>
        </div>
      </div> 
    </div>
  );
}

// SKELETON
function Skel(){
  return (
    <div className="bg-white rounded-2xl border border-[#E6EAFF] p-5 space-y-3.5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl shimmer flex-shrink-0"/>
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-3/5 rounded-lg shimmer"/>
          <div className="h-3 w-2/5 rounded-lg shimmer"/>
        </div>
      </div>
      <div className="flex gap-1.5">
        <div className="h-5 w-16 rounded-full shimmer"/>
        <div className="h-5 w-20 rounded-full shimmer"/>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="h-16 rounded-xl shimmer"/>
        <div className="h-16 rounded-xl shimmer"/>
      </div>
      <div className="h-1.5 rounded-full shimmer"/>
      <div className="h-8 rounded-xl shimmer"/>
    </div>
  );
}

// PAGINATION
function Pagination({page, total, perPage, onChange}){
  const tp = Math.ceil(total/perPage);
  if(tp<=1) return null;

  const pages = useMemo(()=>{
    if(tp<=5) return Array.from({length:tp},(_,i)=>i+1);
    if(page<=3) return [1,2,3,4,5];
    if(page>=tp-2) return [tp-4,tp-3,tp-2,tp-1,tp];
    return [page-2,page-1,page,page+1,page+2];
  },[page,tp]);

  return (
    <div className="flex items-center justify-between mt-6">
      <p className="text-sm text-gray-400">
        Showing <span className="font-bold text-[#1C1C1C]">{Math.min((page-1)*perPage+1,total)}–{Math.min(page*perPage,total)}</span> of <span className="font-bold text-[#1C1C1C]">{total}</span> activities
      </p>
      <div className="flex items-center gap-1.5">
        <button onClick={()=>onChange(page-1)} disabled={page===1}
          className="pbn w-9 h-9 rounded-xl border border-[#E6EAFF] flex items-center justify-center text-gray-400 transition-colors">
          <Ico n="chevLeft" size={14}/>
        </button>
        {pages.map(p=>(
          <button key={p} onClick={()=>onChange(p)}
            className={`pbn w-9 h-9 rounded-xl border text-sm font-bold transition-colors ${p===page?"bg-[#00377F] border-[#00377F] text-white":"border-[#E6EAFF] text-gray-500"}`}>
            {p}
          </button>
        ))}
        <button onClick={()=>onChange(page+1)} disabled={page===tp}
          className="pbn w-9 h-9 rounded-xl border border-[#E6EAFF] flex items-center justify-center text-gray-400 transition-colors">
          <Ico n="chevRight" size={14}/>
        </button>
      </div>
    </div>
  );
}

// MAIN PAGE
const PER_PAGE = 6;

export default function ActivitiesPage({setModalOpen}){
  const [all, setAll]           = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [catF, setCatF]         = useState("");
  const [dateF, setDateF]       = useState("all");
  const [customD, setCustomD]   = useState("");
  const [page, setPage]         = useState(1);
  const [modal, setModal]       = useState(null);
  const [actLoad, setActLoad]   = useState(false);
  const [toast, setToast]       = useState(null);
  const { user } = useAuth();

  // Fetch all activities (catalogue)
  const fetchActivities = async () => {
    try{
      const response = await userAPI.getActivities();
      if(response.data.message === "Activity not found"){
        setActivities([]);
        return;
      }
      setActivities(response.data);
    } catch(err){
      console.error("Error fetching activities:", err);
      setActivities([]);
    }
  }

  // Fetch user's activities
  const fetchUserActivities = async () => {
    try{
      const response = await userAPI.getUserActivities(user._id);
      
      if(response.data.message === "No user activities found"){
        setAll([]);
        setLoading(false);
        return;
      }
      
      setAll(response.data);
      setLoading(false);
    } catch(err){
      console.error("Error fetching user activities:", err);
      setAll([]);
      setLoading(false);
    }
  }

  // Combined fetch function
  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([fetchActivities(), fetchUserActivities()]);
    setLoading(false);
  };

  // Handle Add
  const handleAdd = async (formData) => {
    setActLoad(true);
    try {
      const payload = { 
        ...formData, 
        userId: user._id
      };
      
      const res = await userAPI.addUserActivity(payload);

      if (res.data.message !== "User activity created successfully") {
        setToast("User activity creation failed!");
        return;
      }

      setToast("User activity created successfully");
      setModal(null);
      setModalOpen(false)
      
      // Refetch user activities after successful add
      await fetchUserActivities();
      
    } catch (err) {
      console.error("Error adding activity:", err);
      setToast("Something went wrong");
    } finally {
      setActLoad(false);
    }
  };

  // Handle Update
  const handleUpdate = async (formData) => {
    setActLoad(true);
    try {
      const payload = { 
        ...formData,
        date: new Date(formData.date).toISOString()
      };
      
      const res = await userAPI.updateUserActivity(modal.ua._id, payload);

      if(res.data.message !== "User activity updated successfully"){
        setToast("User activity update failed");
        return;
      }

      setToast("User activity updated successfully");
      setModal(null);
      setModalOpen(false)
      
      // Refetch user activities after successful update
      await fetchUserActivities();
      
      
    } catch(err){
      console.error("Error updating activity:", err);
      setToast("Something went wrong");
    } finally {
      setActLoad(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    setActLoad(true);
    try {
      const res = await userAPI.deleteUserActivity(id);
      console.log("res: " + res?.data)
      console.log("res message: " + res?.data?.message)

      if (res?.data?.message !== "User activity deleted successfully") {
        setToast("Failed to delete user activity");
        return;
      }

      setToast("User activity deleted successfully");
      setModal(null)
      
      // Refetch user activities after successful delete
      await fetchUserActivities();
      
    } catch (err) {
      console.error("Error deleting user activity:", err);
      setToast("Something went wrong while deleting");
    } finally {
      setActLoad(false);
    }
  };

  // Initial Fetch
  useEffect(() => {
    fetchAllData();
  }, []);

  // Filter logic remains the same
  const filtered = useMemo(() => {
    let list = [...all];

    if(search.trim()){
      const q = search.toLowerCase();
      list = list.filter(a => 
        a.activityId?.name?.toLowerCase().includes(q) || 
        a.activityId?.category?.toLowerCase().includes(q)
      );
    }
    if(catF) list = list.filter(a => a.activityId?.category === catF);
    
    const now = new Date();
    if(dateF === "today") {
      list = list.filter(a => new Date(a.date).toDateString() === now.toDateString());
    } else if(dateF === "week") {
      const w = new Date(now);
      w.setDate(w.getDate() - 7);
      list = list.filter(a => new Date(a.date) >= w);
    } else if(dateF === "month") {
      const m = new Date(now);
      m.setDate(m.getDate() - 30);
      list = list.filter(a => new Date(a.date) >= m);
    } else if(dateF === "custom" && customD) {
      list = list.filter(a => a.date.startsWith(customD));
    }
    
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [all, search, catF, dateF, customD]);

  const paginated = useMemo(() => filtered.slice((page-1)*PER_PAGE, page*PER_PAGE), [filtered, page]);
  const reset = useCallback(() => setPage(1), []);
  const cats = [...new Set(activities.map(a => a.category))];

  const hasFilters = catF || dateF !== "all" || search;

  return (
    <div className="ap p-7">
      <PageStyle/>

      <div className="flex items-start justify-between mb-8">
        <div>
        <h1 className="text-[22px] font-extrabold text-[#1C1C1C] tracking-tight"> Activities </h1>
        <p className="text-sm text-gray-400 mt-0.5">Track and manage your daily water consumption activities</p>
        </div>    
      </div> 

      {/* ── Top bar ── */}
      <div className="flex items-center gap-3 mb-5 a-fade">
        <div className="flex items-center gap-2 bg-white border border-[#E6EAFF] rounded-xl px-3.5 h-10 w-72 focus-within:border-[#2695EB] focus-within:shadow-[0_0_0_3px_rgba(38,149,235,.10)] transition-all">
          <Ico n="search" size={15} cls="text-gray-400"/>
          <input value={search} onChange={e=>{setSearch(e.target.value);reset();}}
            placeholder="Search activities…"
            className="bg-transparent outline-none text-sm text-[#1C1C1C] placeholder-gray-400 w-full"/>
          {search&&(
            <button onClick={()=>{setSearch("");reset();}} className="text-gray-300 hover:text-gray-500 transition-colors">
              <Ico n="xmark" size={13}/>
            </button>
          )}
        </div>
        <div className="flex-1"/>
        <button onClick={() => setModal({type:"add"})}
          className="btn-p flex items-center gap-2 text-sm font-bold text-white bg-[#00377F] px-5 py-2.5 rounded-xl">
          <Ico n="plus" size={15} cls="text-white"/> Log Activity
        </button>
      </div>

      {/* ── Summary cards ── */}
      <SummaryCards activities={filtered}/>

      {/* ── Filters ── */}
      <div className="bg-white rounded-2xl border border-[#E6EAFF] p-4 mb-5 a-fade flex flex-wrap items-center gap-3" style={{animationDelay:"0.08s"}}>
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
          <Ico n="filter" size={12}/> Filters
        </div>

        {/* Date range */}
        <div className="flex gap-1.5 flex-wrap">
          {[["all","All Time"],["today","Today"],["week","This Week"],["month","Month"]].map(([v,l])=>(
            <button key={v} onClick={()=>{setDateF(v);setCustomD("");reset();}}
              className={`chip text-xs font-semibold px-3 py-1.5 rounded-lg border ${dateF===v?"ca":"border-[#E6EAFF] text-gray-500 bg-white"}`}>
              {l}
            </button>
          ))}
          <div className="relative flex items-center">
            <Ico n="calendar" size={13} cls="absolute left-2.5 text-gray-400 pointer-events-none"/>
            <input type="date" max={todayStr()} value={customD}
              onChange={e=>{setCustomD(e.target.value);setDateF("custom");reset();}}
              className={`inf pl-8 pr-2.5 py-1.5 rounded-lg border text-xs font-semibold w-36 ${dateF==="custom"&&customD?"border-[#00377F] bg-[#E6EAFF] text-[#00377F]":"border-[#E6EAFF] text-gray-500"}`}/>
          </div>
        </div>

        <div className="w-px h-5 bg-[#E6EAFF]"/>

        {/* Category */}
        <div className="flex gap-1.5 flex-wrap">
          <button onClick={()=>{setCatF("");reset();}}
            className={`chip text-xs font-semibold px-3 py-1.5 rounded-lg border ${!catF?"ca":"border-[#E6EAFF] text-gray-500 bg-white"}`}>
            All
          </button>
          {cats.map(c=>(
            <button key={c} onClick={()=>{setCatF(c);reset();}}
              className={`chip text-xs font-semibold px-3 py-1.5 rounded-lg border ${catF===c?"ca":"border-[#E6EAFF] text-gray-500 bg-white"}`}>
              {c}
            </button>
          ))}
        </div>

        {hasFilters&&(
          <button onClick={()=>{setCatF("");setDateF("all");setSearch("");setCustomD("");reset();}}
            className="ml-auto flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-600 transition-colors">
            <Ico n="xmark" size={12}/> Clear filters
          </button>
        )}
      </div>

      {/* ── Results count ── */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-gray-400">
          {loading?"Loading activities...":`${filtered.length} ${filtered.length===1?"activity":"activities"} found`}
        </p>
      </div>

      {/* ── Grid ── */}
      {loading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({length:6}).map((_,i)=><Skel key={i}/>)}
        </div>
      ) : filtered.length===0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-[#E6EAFF] a-in">
          <div className="w-16 h-16 rounded-2xl bg-[#E6EAFF] flex items-center justify-center mb-4 text-3xl select-none">💧</div>
          <p className="text-base font-bold text-[#1C1C1C] mb-1">No activities found</p>
          <p className="text-sm text-gray-400 mb-6">Adjust your filters or log your first activity.</p>
          <button onClick={()=>setModal({type:"add"})}
            className="btn-p flex items-center gap-2 text-sm font-bold text-white bg-[#00377F] px-5 py-2.5 rounded-xl">
            <Ico n="plus" size={15} cls="text-white"/> Log Activity
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4">
            {paginated.map((ua,i)=>(
              <ActivityCard key={ua._id} ua={ua} idx={i} activities={activities}
                onEdit={u=>{setModal({type:"edit",ua:u}); /*setModalOpen(true)*/ }}
                onDelete={u=>{setModal({type:"delete",ua:u}); /*setModalOpen(true)*/ }}/>
            ))}
          </div>
          <Pagination page={page} total={filtered.length} perPage={PER_PAGE} onChange={setPage}/>
        </>
      )}

      {/* ── Modals ── */}
      {modal?.type === "add" && createPortal(
        <ActivityModal 
          mode="add" 
          onClose={() => setModal(null)} 
          onSave={handleAdd} 
          activities={activities}
        />, document.body
      )}
      
      {modal?.type === "edit" && createPortal(
        <ActivityModal 
          mode="edit" 
          existing={modal.ua} 
          onClose={() => setModal(null)} 
          onSave={handleUpdate} 
          activities={activities}
        />,
        document.body
      )}
      
      {modal?.type === "delete" && createPortal(
        <DeleteModal 
          ua={modal.ua} 
          loading={actLoad}
          onConfirm={handleDelete} 
          onCancel={() => setModal(null)} 
        />,
        document.body
      )} 
      
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />} 
    </div>
  );
}
