// Bell icon for the card header.
const BellIcon = () => {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="#2695eb" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 1.5a5 5 0 015 5c0 3.5 1.5 4.5 1.5 5.5H1.5C1.5 11 3 10 3 6.5a5 5 0 015-5zM6.5 12h3a1.5 1.5 0 01-3 0z" />
    </svg>
  );
};

// Success icon for normal (non-rain) steps.
const CheckIcon = () => {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="2 8 6 12 14 4" />
    </svg>
  );
};

// Rain icon for rain-triggered steps.
const RainIcon = () => {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="#dc2626" strokeWidth="1.8" strokeLinecap="round">
      <path d="M3 7h10a3 3 0 000-6 3 3 0 00-5.8-1A3 3 0 003 7z" />
      <line x1="5" y1="11" x2="5.01" y2="11" strokeWidth="2.5" />
      <line x1="8" y1="13" x2="8.01" y2="13" strokeWidth="2.5" />
      <line x1="11" y1="11" x2="11.01" y2="11" strokeWidth="2.5" />
    </svg>
  );
};

// Shared base style for step status circles.
const circleBase = {
  width: 36,
  height: 36,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  zIndex: 1,
  position: "relative"
};

// Render different circle styles based on step status.
const StepCircle = ({ status }) => {
  if (status === "rain") {
    return <div style={{ ...circleBase, background: "#fef2f2", border: "1.5px solid #fca5a5" }}><RainIcon /></div>;
  } else {
    return <div style={{ ...circleBase, background: "#f0fdf4", border: "1.5px solid #86efac" }}><CheckIcon /></div>;
  }
};

// Single timeline row with connector and step details.
const Step = ({ step, isLast }) => {
  return (
    <div style={{ display: "flex", gap: 16, position: "relative" }}>
      {!isLast && <div style={{ position: "absolute", left: 17, top: 38, width: 2, height: "calc(100% - 4px)", background: "#e2e8f0", zIndex: 0 }} />}
      <StepCircle status={step.status} />
      <div style={{ paddingTop: 6, paddingBottom: isLast ? 0 : 24 }}>
        <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#1c1c1c", lineHeight: 1.3 }}>{step.name}</p>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b", lineHeight: 1.4 }}>{step.desc}</p>
        <p style={{ margin: "3px 0 0", fontSize: 12, color: "#94a3b8" }}>{step.time}</p>
      </div>
    </div>
  );
};

// Main rain-trigger panel for recent due reminders.
export default function RainTriggerSteps(props) {
  const steps = props.steps || [];

  // Mark engine as triggered if at least one step has rain status.
  let triggered = false;
  for (let i = 0; i < steps.length; i++) {
    if (steps[i].status === "rain") {
      triggered = true;
      break;
    }
  }

  return (
    <div style={{ background: "#fff", borderRadius: 14, border: "0.5px solid #fca5a5", overflow: "hidden", fontFamily: "'Segoe UI', system-ui, sans-serif", maxWidth: 600 }}>
      <style>{`@keyframes engPulse { 0%,100% { opacity:1; } 50% { opacity:0.3; } }`}</style>

      <div style={{ padding: "14px 20px", background: "#00377f", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <BellIcon />
          <span style={{ fontSize: 16, fontWeight: 500, color: "#e6faff" }}>Rain trigger engine</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(239,68,68,0.22)", border: "1px solid rgba(252,165,165,0.4)", borderRadius: 20, padding: "4px 12px" }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: triggered ? "#fca5a5" : "#93c5fd", animation: triggered ? "engPulse 1.2s ease-in-out infinite" : "none" }} />
          <span style={{ fontSize: 12, color: triggered ? "#fca5a5" : "#bfdbfe", fontWeight: 500 }}>{triggered ? "Triggered" : "Idle"}</span>
        </div>
      </div>

      <div style={{ padding: "20px 20px 24px" }}>
        {steps.length > 0 ? steps.map((s, i) => <Step key={i} step={s} isLast={i === steps.length - 1} />) : <p style={{ margin: 0, fontSize: 13, color: "#94a3b8" }}>No due reminders yet for rain check.</p>}
      </div>
    </div>
  );
}