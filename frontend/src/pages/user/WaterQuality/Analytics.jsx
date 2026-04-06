import { useState, useEffect, useMemo, useCallback } from "react";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  PieChart, Pie, Cell, Tooltip, XAxis, YAxis,
  CartesianGrid, ResponsiveContainer, Legend
} from "recharts";
import { useAuth } from "../../../hooks/useAuth";
import { userAPI, qualityAPI } from "../../../services/api";
import { Ico } from '../../../components/Icons'

// STYLES
const PageStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    .anp * { font-family: 'Plus Jakarta Sans', sans-serif; box-sizing: border-box; }
    @keyframes fadeUp   { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
    @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
    @keyframes spin     { to{transform:rotate(360deg)} }
    @keyframes shimmer  { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
    @keyframes pulse    { 0%,100%{opacity:1} 50%{opacity:.4} }
    @keyframes glow     { 0%,100%{box-shadow:0 0 0 0 rgba(38,149,235,.3)} 50%{box-shadow:0 0 0 8px rgba(38,149,235,0)} }
    @keyframes countUp  { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
    .a-up   { animation: fadeUp  0.35s ease both; }
    .a-in   { animation: fadeIn  0.2s  ease both; }
    .shimmer{ background:linear-gradient(90deg,#E6EAFF 25%,#c7d2fe 50%,#E6EAFF 75%);background-size:1200px 100%;animation:shimmer 1.4s infinite; }
    .spinner{ animation: spin 0.72s linear infinite; }
    .pulse-d{ animation: pulse 1.8s ease-in-out infinite; }
    .cl     { transition: transform .2s, box-shadow .2s; }
    .cl:hover{ transform:translateY(-2px); box-shadow:0 8px 24px rgba(38,149,235,.13); }
    .chip   { transition: background .14s, color .14s, border-color .14s; }
    .chip:hover:not(.ca){ background:#E6EAFF; border-color:#2695EB; color:#2695EB; }
    .ca     { background:#00377F!important; color:#fff!important; border-color:#00377F!important; }
    .toggle-metric { transition: background .15s, color .15s, border-color .15s, opacity .15s; }
    .toggle-metric:hover { opacity:.85; }
    .buckbeak-card { background: linear-gradient(135deg,#00244f 0%,#00377F 55%,#1055a8 100%); }
    .quality-gauge-track { stroke: #E6EAFF; }
    .inf    { transition: border-color .15s, box-shadow .15s; }
    .inf:focus { border-color:#2695EB; box-shadow:0 0 0 3px rgba(38,149,235,.11); outline:none; }
    .count-anim { animation: countUp 0.5s ease both; }
    .status-good     { color:#16a34a; background:#dcfce7; }
    .status-moderate { color:#d97706; background:#fef3c7; }
    .status-poor     { color:#dc2626; background:#fee2e2; }
    ::-webkit-scrollbar{width:5px;}
    ::-webkit-scrollbar-thumb{background:#c7d2fe;border-radius:99px;}
  `}</style>
);

// HELPERS
const fmtDate = d => new Date(d).toLocaleDateString("en-US", { day: "2-digit", month: "short" });
const fmtFull = d => new Date(d).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
const fmtTime = d => new Date(d).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
const todayStr = () => new Date().toISOString().split("T")[0];

const statusMeta = {
  good:     { label: "Good",     cls: "status-good",     bar: "#16a34a", icon: "trendUp"   },
  moderate: { label: "Moderate", cls: "status-moderate", bar: "#d97706", icon: "activity"  },
  poor:     { label: "Poor",     cls: "status-poor",     bar: "#dc2626", icon: "trendDown" },
};

const CHART_METRICS = [
  { key: "total_water_used",      label: "Water Used",     unit: "L",   color: "#2695EB", icon: "droplet"  },
  { key: "reusable_water",        label: "Reusable",       unit: "L",   color: "#16a34a", icon: "recycle"  },
  { key: "non_reusable_water",    label: "Non-Reusable",   unit: "L",   color: "#f97316", icon: "alert"    },
  { key: "total_activity_impact", label: "Pollution",      unit: "",    color: "#dc2626", icon: "zap"      },
  { key: "household_water_quality",label:"Quality Score",  unit: "/10", color: "#00377F", icon: "star"     },
];

// DATE RANGE FILTER
const getRange = (key, customFrom, customTo) => {
  const now = new Date();
  const start = d => { const x = new Date(now); x.setDate(x.getDate() - d); x.setHours(0,0,0,0); return x; };
  const todayStart = () => { const x = new Date(now); x.setHours(0,0,0,0); return x; };
  const yesterdayStart = () => { const x = new Date(now); x.setDate(x.getDate()-1); x.setHours(0,0,0,0); return x; };
  const yesterdayEnd   = () => { const x = new Date(now); x.setHours(0,0,0,0); return x; };

  if (key === "today")     return { from: todayStart(), to: new Date() };
  if (key === "yesterday") return { from: yesterdayStart(), to: yesterdayEnd() };
  if (key === "week")      return { from: start(6), to: new Date() };
  if (key === "month")     return { from: start(29), to: new Date() };
  if (key === "custom" && customFrom && customTo) return { from: new Date(customFrom), to: new Date(customTo + "T23:59:59") };
  return { from: null, to: null }; // all time
};

// SKELETON
const Skel = ({ h = "h-32", cls = "" }) => <div className={`rounded-2xl shimmer ${h} ${cls}`} />;

// SUMMARY CARDS
function SummaryCards({ logs, loading }) {
  const agg = useMemo(() => {
    if (!logs.length) return null;
    const total_water_used      = logs.reduce((s, l) => s + l.total_water_used, 0);
    const reusable_water        = logs.reduce((s, l) => s + l.reusable_water, 0);
    const non_reusable_water    = logs.reduce((s, l) => s + l.non_reusable_water, 0);
    const total_activity_impact = parseFloat((logs.reduce((s, l) => s + l.total_activity_impact, 0) / logs.length).toFixed(1));
    const household_water_quality = parseFloat((logs.reduce((s, l) => s + l.household_water_quality, 0) / logs.length).toFixed(1));
    const latestStatus          = logs.sort((a, b) => new Date(b.date) - new Date(a.date))[0]?.status || "moderate";
    return { total_water_used, reusable_water, non_reusable_water, total_activity_impact, household_water_quality, latestStatus };
  }, [logs]);

  if (loading) return (
    <div className="grid grid-cols-5 gap-4 mb-5">
      {Array.from({length:5}).map((_,i)=><Skel key={i} h="h-28"/>)}
    </div>
  );

  if (!agg) return null;

  const sm = statusMeta[agg.latestStatus] || statusMeta.moderate;
  const cards = [
    { label: "Total Water Used",       value: `${agg.total_water_used.toLocaleString()}`, unit: "L",   icon: "droplet",  filled: true,    accent: null },
    { label: "Reusable Water",         value: `${agg.reusable_water.toLocaleString()}`,   unit: "L",   icon: "recycle",  filled: false,   accent: "#16a34a" },
    { label: "Non-Reusable Water",     value: `${agg.non_reusable_water.toLocaleString()}`,unit:"L",   icon: "alert",    filled: false,   accent: "#f97316" },
    { label: "Avg Pollution Impact",   value: `${agg.total_activity_impact}`,             unit: "",    icon: "zap",      filled: false,   accent: "#dc2626" },
    { label: "Avg Quality Score",      value: `${agg.household_water_quality}`,           unit: "/10", icon: "star",     filled: false,   accent: "#00377F" },
  ];

  return (
    <div className="grid grid-cols-5 gap-4 mb-5">
      {cards.map((c, i) => (
        <div key={i} className={`rounded-2xl p-5 cl a-up ${c.filled ? "text-white" : "bg-white"}`}
          style={{ animationDelay: `${i * 0.06}s`, ...(c.filled ? { background: "linear-gradient(135deg,#00377F 0%,#1055a8 100%)" } : {}) }}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-[11px] font-semibold tracking-wide leading-tight ${c.filled ? "text-blue-200" : "text-gray-400"}`}>{c.label}</span>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: c.filled ? "rgba(255,255,255,.15)" : `${c.accent}1a` }}>
              <Ico n={c.icon} size={14} />
            </div>
          </div>
          <p className={`text-3xl font-bold tracking-tight ${c.filled ? "text-white" : "text-[#1C1C1C]"} count-anim`}>
            {c.value}<span className={`text-sm font-semibold ml-0.5 ${c.filled ? "text-blue-200" : "text-gray-400"}`}>{c.unit}</span>
          </p>
          <p className={`text-xs mt-1 ${c.filled ? "text-blue-200" : "text-gray-400"}`}>
            {i === 4 ? <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${sm.cls}`}>{sm.label}</span> : `Across ${logs.length} day${logs.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      ))}
    </div>
  );
}

// DONUT CHART — Water Distribution
const CustomDonutTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#E6EAFF] rounded-xl px-3 py-2 shadow-xl text-xs font-semibold text-[#1C1C1C]">
      {payload[0].name}: <span style={{ color: payload[0].payload.fill }}>{payload[0].value.toLocaleString()} L</span>
    </div>
  );
};

// WaterDistributionDonut
function WaterDistributionDonut({ logs, loading }) {
  const data = useMemo(() => {
    if (!logs.length) return [];
    const reusable    = logs.reduce((s, l) => s + l.reusable_water, 0);
    const nonReusable = logs.reduce((s, l) => s + l.non_reusable_water, 0);
    const total = reusable + nonReusable;
    return [
      { name: "Reusable",     value: reusable,    pct: total ? Math.round(reusable / total * 100) : 0,    fill: "#2695EB" },
      { name: "Non-Reusable", value: nonReusable, pct: total ? Math.round(nonReusable / total * 100) : 0, fill: "#00377F" },
    ];
  }, [logs]);

  if (loading) return <Skel h="h-full" />;
  if (!data.length) return <EmptyState msg="No data for this period" />;

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex flex-col gap-3">
      {/* Donut */}
      <div className="relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie
              data={data}
              cx="50%" cy="50%"
              innerRadius={52} outerRadius={72}
              paddingAngle={3}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((d, i) => <Cell key={i} fill={d.fill} />)}
            </Pie>
            <Tooltip content={<CustomDonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Centre label */}
        <div className="absolute flex flex-col items-center justify-center pointer-events-none"
          style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
          <p className="text-xl font-bold text-[#1C1C1C] leading-none">{total.toLocaleString()}</p>
          <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Total L</p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col gap-2">
        {data.map((d, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.fill }} />
              <span className="text-xs font-medium text-gray-600">{d.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[#1C1C1C]">{d.value.toLocaleString()} L</span>
              <span className="text-[11px] text-gray-400 bg-[#E6EAFF] px-1.5 py-0.5 rounded-md font-semibold">{d.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// QUALITY GAUGE
function QualityGauge({ logs, loading }) {
  const avg = useMemo(() => {
    if (!logs.length) return null;
    const sorted = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
    return {
      score: sorted[0].household_water_quality,
      status: sorted[0].status,
      avg7: logs.slice(-7).reduce((s, l) => s + l.household_water_quality, 0) / Math.min(logs.length, 7),
    };
  }, [logs]);

  if (loading) return <Skel h="h-full" />;
  if (!avg) return <EmptyState msg="No data available" />;

  const sm = statusMeta[avg.status] || statusMeta.moderate;
  const scoreColors = { good: "#16a34a", moderate: "#d97706", poor: "#dc2626" };
  const scoreColor  = scoreColors[avg.status] || "#d97706";

  // Tighter SVG dimensions
  const r = 58, cx = 80, cy = 75;
  const circ = Math.PI * r;
  const dash  = circ * (avg.score / 10);

  return (
    <div className="flex flex-col gap-3">
      {/* Gauge SVG */}
      <div className="flex justify-center">
        <svg width="160" height="90" viewBox="0 0 160 90">
          {/* Track arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none" stroke="#E6EAFF" strokeWidth="14" strokeLinecap="round"
          />
          {/* Filled arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none" stroke={scoreColor} strokeWidth="14" strokeLinecap="round"
            strokeDasharray={`${dash} ${circ}`}
          />
          {/* Score text */}
          <text x={cx} y={cy - 10} textAnchor="middle" fontSize="26" fontWeight="800"
            fill="#1C1C1C" fontFamily="Plus Jakarta Sans">{avg.score}</text>
          <text x={cx} y={cy + 8} textAnchor="middle" fontSize="10"
            fill="#9CA3AF" fontFamily="Plus Jakarta Sans">out of 10</text>
        </svg>
      </div>

      {/* Status badge */}
      <div className="flex justify-center">
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${sm.cls}`}>
          {sm.label} Water Quality
        </span>
      </div>

      {/* Bottom stats */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-[#E6EAFF]/60 rounded-xl p-3 text-center">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight mb-1">
            Source Quality
          </p>
          <p className="text-lg font-bold text-[#00377F] leading-none">
            8.0<span className="text-xs font-semibold text-gray-400">/10</span>
          </p>
        </div>
        <div className="bg-[#E6EAFF]/60 rounded-xl p-3 text-center">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight mb-1">
            7-day Avg
          </p>
          <p className="text-lg font-bold text-[#00377F] leading-none">
            {avg.avg7.toFixed(1)}<span className="text-xs font-semibold text-gray-400">/10</span>
          </p>
        </div>
      </div>
    </div>
  );
}

// CUSTOM CHART TOOLTIP
const CustomTooltip = ({ active, payload, label, activeMetrics }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#E6EAFF] rounded-2xl px-4 py-3 shadow-2xl min-w-[160px]">
      <p className="text-xs font-bold text-gray-400 mb-2">{label}</p>
      {payload.map((p, i) => {
        const m = CHART_METRICS.find(x => x.key === p.dataKey);
        return (
          <div key={i} className="flex items-center justify-between gap-4 text-xs mb-1">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
              <span className="font-medium text-gray-600">{m?.label || p.name}</span>
            </div>
            <span className="font-bold text-[#1C1C1C]">{typeof p.value === "number" ? p.value.toFixed(1) : p.value}{m?.unit}</span>
          </div>
        );
      })}
    </div>
  );
};

// TREND CHART
function TrendChart({ logs, loading }) {
  const [activeMetrics, setActiveMetrics] = useState(["total_water_used", "household_water_quality"]);
  const [chartType, setChartType] = useState("area"); // area | bar | line

  const toggleMetric = key => {
    setActiveMetrics(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const chartData = useMemo(() =>
    [...logs]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(l => ({
        date: fmtDate(l.date),
        total_water_used: l.total_water_used,
        reusable_water: l.reusable_water,
        non_reusable_water: l.non_reusable_water,
        total_activity_impact: l.total_activity_impact,
        household_water_quality: l.household_water_quality,
      })),
    [logs]
  );

  if (loading) return <Skel h="h-80" />;
  if (!chartData.length) return <EmptyState msg="No trend data available" />;

  const sharedProps = {
    data: chartData,
    margin: { top: 10, right: 10, left: -10, bottom: 0 },
  };

  const renderChart = () => {
    const axes = (
      <>
        <CartesianGrid strokeDasharray="3 3" stroke="#E6EAFF" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9CA3AF", fontFamily: "Plus Jakarta Sans" }}
          tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 11, fill: "#9CA3AF", fontFamily: "Plus Jakarta Sans" }}
          tickLine={false} axisLine={false} width={36} />
        <Tooltip content={<CustomTooltip activeMetrics={activeMetrics} />} />
      </>
    );

    if (chartType === "bar") return (
      <BarChart {...sharedProps}>
        {axes}
        {activeMetrics.map(key => {
          const m = CHART_METRICS.find(x => x.key === key);
          return <Bar key={key} dataKey={key} fill={m?.color} radius={[4, 4, 0, 0]} maxBarSize={28} />;
        })}
      </BarChart>
    );

    if (chartType === "line") return (
      <LineChart {...sharedProps}>
        {axes}
        {activeMetrics.map(key => {
          const m = CHART_METRICS.find(x => x.key === key);
          return <Line key={key} type="monotone" dataKey={key} stroke={m?.color} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />;
        })}
      </LineChart>
    );

    return (
      <AreaChart {...sharedProps}>
        <defs>
          {activeMetrics.map(key => {
            const m = CHART_METRICS.find(x => x.key === key);
            return (
              <linearGradient key={key} id={`grad_${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={m?.color} stopOpacity={0.18} />
                <stop offset="95%" stopColor={m?.color} stopOpacity={0.01} />
              </linearGradient>
            );
          })}
        </defs>
        {axes}
        {activeMetrics.map(key => {
          const m = CHART_METRICS.find(x => x.key === key);
          return (
            <Area key={key} type="monotone" dataKey={key} stroke={m?.color} strokeWidth={2.5}
              fill={`url(#grad_${key})`} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
          );
        })}
      </AreaChart>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">

        {/* Metric toggles */}
        <div className="flex flex-wrap gap-2">
          {CHART_METRICS.map(m => {
            const on = activeMetrics.includes(m.key);
            return (
              <button key={m.key} onClick={() => toggleMetric(m.key)}
                className={`toggle-metric flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border ${on ? "text-white border-transparent" : "bg-white border-[#E6EAFF] text-gray-500"}`}
                style={on ? { background: m.color, borderColor: m.color } : {}}>
                <div className="w-2 h-2 rounded-full" style={{ background: on ? "rgba(255,255,255,.7)" : m.color }} />
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Chart type switcher */}
        <div className="flex items-center gap-1 bg-[#E6EAFF]/70 p-1 rounded-xl">
          {[["area", "Area"], ["line", "Line"], ["bar", "Bar"]].map(([t, l]) => (
            <button key={t} onClick={() => setChartType(t)}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${chartType === t ? "bg-white text-[#00377F] shadow-sm" : "text-gray-400 hover:text-[#2695EB]"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      {activeMetrics.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-gray-400 font-medium bg-[#E6EAFF]/30 rounded-2xl">
          Select at least one metric to display
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          {renderChart()}
        </ResponsiveContainer>
      )}
    </div>
  );
}

// STATUS HISTORY TABLE
function StatusHistory({ logs, loading }) {
  if (loading) return <Skel h="h-48" />;
  if (!logs.length) return <EmptyState msg="No history available" />;

  const sorted = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

  return (
    <div className="overflow-hidden rounded-xl">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b-2 border-[#E6EAFF]">
            {["Date", "Total Used", "Reusable", "Pollution", "Quality", "Status"].map(h => (
              <th key={h} className="text-left py-2 px-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((l, i) => {
            const sm = statusMeta[l.status] || statusMeta.moderate;
            return (
              <tr key={l._id || i} className="border-b border-[#E6EAFF] hover:bg-[#f0f4ff] transition-colors">
                <td className="py-3 px-3 font-semibold text-[#1C1C1C] whitespace-nowrap">{fmtFull(l.date)}</td>
                <td className="py-3 px-3 text-gray-600">{l.total_water_used.toLocaleString()} L</td>
                <td className="py-3 px-3 text-gray-600">{l.reusable_water.toLocaleString()} L</td>
                <td className="py-3 px-3 text-gray-600">{l.total_activity_impact.toFixed(1)}</td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-[#E6EAFF] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all"
                        style={{ width: `${l.household_water_quality * 10}%`, background: sm.bar }} />
                    </div>
                    <span className="font-bold text-[#1C1C1C] text-xs w-6 text-right">{l.household_water_quality}</span>
                  </div>
                </td>
                <td className="py-3 px-3">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${sm.cls}`}>{sm.label}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// BUCKBEAK AI CARD
function BuckbeakCard({ suggestion, loading }) {
  const [expanded, setExpanded] = useState(true);

  if (loading) return <Skel h="h-52" />;

  return (
    <div className="buckbeak-card rounded-2xl p-6 text-white overflow-hidden relative">
      {/* decorative circle */}
      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/5" />
      <div className="absolute -right-2 -bottom-6 w-20 h-20 rounded-full bg-white/5" />

      <div className="flex items-center justify-between mb-4 relative">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <Ico n="bird" size={20} cls="text-blue-200" />
          </div>
          <div>
            <p className="text-base font-bold text-white">Buckbeak</p>
            <p className="text-xs text-blue-300">Your AI Water Advisor</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {suggestion && (
            <span className="text-[10px] font-bold bg-white/15 text-blue-200 px-2.5 py-1 rounded-full">
              {fmtTime(suggestion.createdAt)}
            </span>
          )}
          <button onClick={() => setExpanded(p => !p)}
            className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <Ico n="chevDown" size={13} cls={`text-blue-200 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      {suggestion ? (
        expanded && (
          <div className="relative a-up">
            <div className="bg-white/10 rounded-xl p-4 border border-white/10">
              <p className="text-sm text-blue-50 leading-relaxed">{suggestion.ecoFriendly_alternative.suggestion}</p>
              {suggestion.activityId.name && (
                <p className="text-xs text-blue-300 mt-2.5 flex items-center gap-1">
                  <Ico n="activity" size={11} /> Based on: {suggestion.activityId.name}
                </p>
              )}
            </div>
            <p className="text-[10px] text-blue-400 mt-3 text-right">
              ✦ Chatbot integration coming soon
            </p>
          </div>
        )
      ) : (
        <div className="flex items-center gap-2.5 bg-white/10 rounded-xl p-4">
          <div className="w-2 h-2 rounded-full bg-blue-300 pulse-d" />
          <p className="text-sm text-blue-200">Generating your personalised suggestion…</p>
        </div>
      )}
    </div>
  );
}

// EMPTY STATE
function EmptyState({ msg }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 a-in">
      <div className="w-14 h-14 rounded-2xl bg-[#E6EAFF] flex items-center justify-center mb-3 text-2xl">💧</div>
      <p className="text-sm font-semibold text-gray-400">{msg}</p>
    </div>
  );
}

// DATE RANGE FILTER BAR
function FilterBar({ active, setActive, customFrom, setCustomFrom, customTo, setCustomTo, refreshing, onRefresh }) {
  const DATE_CHIPS = [
    { key: "all",       label: "All Time"  },
    { key: "today",     label: "Today"     },
    { key: "yesterday", label: "Yesterday" },
    { key: "week",      label: "Last 7 Days"},
    { key: "month",     label: "Last 30 Days"},
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E6EAFF] p-4 mb-5 a-up flex flex-wrap items-center gap-3"
      style={{ animationDelay: "0.07s" }}>
      <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
        <Ico n="calendar" size={12} /> Period
      </div>
      <div className="flex flex-wrap gap-1.5">
        {DATE_CHIPS.map(c => (
          <button key={c.key} onClick={() => setActive(c.key)}
            className={`chip text-xs font-semibold px-3 py-1.5 rounded-lg border ${active === c.key ? "ca" : "border-[#E6EAFF] text-gray-500 bg-white"}`}>
            {c.label}
          </button>
        ))}
        {/* Custom range */}
        <button onClick={() => setActive("custom")}
          className={`chip text-xs font-semibold px-3 py-1.5 rounded-lg border ${active === "custom" ? "ca" : "border-[#E6EAFF] text-gray-500 bg-white"}`}>
          Custom
        </button>
      </div>

      {active === "custom" && (
        <div className="flex items-center gap-2 a-up">
          <div className="relative">
            <Ico n="calendar" size={13} cls="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input type="date" max={todayStr()} value={customFrom}
              onChange={e => setCustomFrom(e.target.value)}
              className="inf pl-8 pr-2 py-1.5 text-xs font-semibold border border-[#E6EAFF] rounded-lg text-gray-600 w-34" />
          </div>
          <span className="text-xs text-gray-400 font-bold">to</span>
          <div className="relative">
            <Ico n="calendar" size={13} cls="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input type="date" max={todayStr()} value={customTo}
              onChange={e => setCustomTo(e.target.value)}
              className="inf pl-8 pr-2 py-1.5 text-xs font-semibold border border-[#E6EAFF] rounded-lg text-gray-600 w-34" />
          </div>
        </div>
      )}
      <button onClick={() => onRefresh(true)}
          disabled={refreshing}
          className="absolute right-5 flex items-center gap-1.5 text-xs font-semibold text-[#2695EB] bg-white border border-[#E6EAFF] px-3.5 py-2 rounded-xl hover:bg-[#E6EAFF] transition-colors disabled:opacity-50">
          <Ico n="refresh" size={13} cls={refreshing ? "spinner" : ""} /> Refresh
        </button>
    </div>
  );
}

// MAIN PAGE
export default function AnalyticsPage() {
  const { user } = useAuth();
  const [allLogs, setAllLogs]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [suggestion, setSuggestion] = useState(null);
  const [sugLoading, setSugLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [dateRange, setDateRange]   = useState("month");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo,   setCustomTo]   = useState("");

  const fetchLogs = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await qualityAPI.getAllLogs(user._id);
      setAllLogs(res.data);
    } catch (err) {
      console.error("Error fetching quality logs:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchSuggestion = useCallback(async () => {
    setSugLoading(true);
    try {
      const res = await userAPI.getUserActivities(user._id);
      setSuggestion(res.data[0]);
      console.log(res.data[0])
    } catch (err) {
      console.error("Error fetching suggestion:", err);
    } finally {
      setSugLoading(false);
    }
  }, []);

  useEffect(() => { fetchLogs(); fetchSuggestion(); }, []);

  // Apply date filter
  const filteredLogs = useMemo(() => {
    const { from, to } = getRange(dateRange, customFrom, customTo);
    if (!from) return allLogs;
    return allLogs.filter(l => {
      const d = new Date(l.date);
      return d >= from && d <= to;
    });
  }, [allLogs, dateRange, customFrom, customTo]);

  return (
    <div className="anp p-7">
      <PageStyle />

      <div className="flex items-start justify-between mb-8">
        <div>
        <h1 className="text-[22px] font-extrabold text-[#1C1C1C] tracking-tight">Analytics </h1>
        <p className="text-sm text-gray-400 mt-0.5">Monitor your water quality trends and conservation insights</p>
        </div>    
      </div> 

      {/* ── Date filter bar ── */}
      <FilterBar
        active={dateRange} setActive={setDateRange}
        customFrom={customFrom} setCustomFrom={setCustomFrom}
        customTo={customTo} setCustomTo={setCustomTo}
        refreshing={refreshing} onRefresh={fetchLogs}
      />

      {/* ── Summary cards ── */}
      <SummaryCards logs={filteredLogs} loading={loading} />

      <div className="grid grid-cols-12 gap-4 mb-5">

        {/* Donut — water distribution */}
        <div className="col-span-4 bg-white rounded-2xl p-6 border border-[#E6EAFF] cl a-up" style={{ animationDelay: "0.1s" }}>
          <div className="mb-4">
            <h3 className="text-sm font-bold text-[#1C1C1C]">Water Distribution</h3>
            <p className="text-xs text-gray-400 mt-0.5">Reusable vs Non-reusable</p>
          </div>
          <WaterDistributionDonut logs={filteredLogs} loading={loading} />
        </div>

        {/* Quality gauge */}
        <div className="col-span-4 bg-white rounded-2xl p-6 border border-[#E6EAFF] cl a-up" style={{ animationDelay: "0.15s" }}>
          <div className="mb-4">
            <h3 className="text-sm font-bold text-[#1C1C1C]">Household Water Quality</h3>
            <p className="text-xs text-gray-400 mt-0.5">Latest day score</p>
          </div>
          <QualityGauge logs={filteredLogs} loading={loading} />
        </div>

        {/* Buckbeak AI card */}
        <div className="col-span-4 a-up" style={{ animationDelay: "0.2s" }}>
          <BuckbeakCard suggestion={suggestion} loading={sugLoading} />
        </div>
      </div>

      {/* ── Trend Chart ── */}
      <div className="bg-white rounded-2xl p-6 border border-[#E6EAFF] mb-5 a-up" style={{ animationDelay: "0.22s" }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-sm font-bold text-[#1C1C1C]">Metrics Over Time</h3>
            <p className="text-xs text-gray-400 mt-0.5">Toggle metrics · Switch chart type</p>
          </div>
          <div className="flex items-center gap-2">
            <Ico n="trending" size={16} cls="text-[#2695EB]" />
            <span className="text-xs font-semibold text-[#2695EB]">{filteredLogs.length} data points</span>
          </div>
        </div>
        <TrendChart logs={filteredLogs} loading={loading} />
      </div>

      {/* ── Status history table ── */}
      <div className="bg-white rounded-2xl p-6 border border-[#E6EAFF] a-up" style={{ animationDelay: "0.28s" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-[#1C1C1C]">Daily Log History</h3>
            <p className="text-xs text-gray-400 mt-0.5">Most recent {Math.min(filteredLogs.length, 8)} records</p>
          </div>
          <span className="text-xs font-semibold text-[#2695EB] bg-[#E6EAFF] px-3 py-1.5 rounded-lg">
            {filteredLogs.length} total
          </span>
        </div>
        {loading
          ? <div className="space-y-2">{Array.from({length:5}).map((_,i)=><Skel key={i} h="h-10"/>)}</div>
          : filteredLogs.length === 0
            ? <EmptyState msg="No records in this period" />
            : <StatusHistory logs={filteredLogs} loading={false} />
        }
      </div>
    </div>
  );
}