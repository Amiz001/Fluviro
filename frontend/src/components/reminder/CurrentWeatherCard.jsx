// Small keyframe animations used in the weather card.
const styles = `
  @keyframes livePulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(1.35); }
  }
  @keyframes cloudDrift {
    0%, 100% { transform: translateX(0px); }
    50% { transform: translateX(3px); }
  }
`;

// Header icon for weather context.
function SunIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="#2695eb" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="8" cy="8" r="3" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.2 3.2l1.4 1.4M11.4 11.4l1.4 1.4M3.2 12.8l1.4-1.4M11.4 4.6l1.4-1.4" />
    </svg>
  );
}

// Location pin icon used near city text.
function PinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 1a5 5 0 015 5c0 4-5 9-5 9S3 10 3 6a5 5 0 015-5z" />
      <circle cx="8" cy="6" r="1.6" fill="#ef4444" stroke="none" />
    </svg>
  );
}

// Decorative illustration shown on the right side.
function WeatherIllustration() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ position: "relative", width: 64, height: 64 }}>
        <div
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            width: 38,
            height: 38,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
            boxShadow: "0 0 18px rgba(251,191,36,0.5)"
          }}
        />
        <svg
          style={{ position: "absolute", top: 0, left: 0, animation: "cloudDrift 4s ease-in-out infinite" }}
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
        >
          <ellipse cx="40" cy="42" rx="16" ry="9" fill="#dde6f0" />
          <ellipse cx="30" cy="45" rx="12" ry="8" fill="#dde6f0" />
          <ellipse cx="36" cy="37" rx="10" ry="8" fill="#ecf2f9" />
          <ellipse cx="45" cy="38" rx="8" ry="7" fill="#ecf2f9" />
        </svg>
      </div>
      <span style={{ fontSize: 11, color: "#94a3b8" }}>Partly cloudy</span>
    </div>
  );
}

// Card component that shows location and current weather values.
export default function CurrentWeatherCard(props) {
  const city = props.city;
  const country = props.country;
  const tempC = props.tempC;
  const condition = props.condition;
  const feelsLike = props.feelsLike;
  const isLive = props.isLive || false;

  // Weather is considered available only with temperature and condition.
  const hasWeather = typeof tempC === "number" && condition;

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", borderRadius: 14, overflow: "hidden", border: "0.5px solid #e2e8f0", maxWidth: 460 }}>
      <style>{styles}</style>

      {/* Top gradient header with title and live/offline badge */}
      <div style={{ background: "linear-gradient(135deg, #00377f 0%, #0052b3 60%, #2695eb 100%)", padding: "13px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -24, top: -24, width: 90, height: 90, borderRadius: "50%", background: "rgba(255,255,255,0.07)" }} />
        <div style={{ position: "absolute", right: 50, bottom: -28, width: 60, height: 60, borderRadius: "50%", background: "rgba(38,149,235,0.18)" }} />

        <div style={{ display: "flex", alignItems: "center", gap: 9, zIndex: 1 }}>
          <SunIcon />
          <span style={{ fontSize: 15, fontWeight: 500, color: "#e6faff" }}>Current Weather & Location</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 20, padding: "4px 11px", zIndex: 1 }}>
          <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="#e6faff" strokeWidth="2" strokeLinecap="round">
            <polyline points="1 8 5 4 9 10 12 7 15 10" />
          </svg>
          <span style={{ fontSize: 12, color: "#e6faff", fontWeight: 500 }}>{isLive ? "Live" : "Offline"}</span>
        </div>
      </div>

      {/* Main body with location, temperature, and illustration */}
      <div style={{ background: "linear-gradient(180deg, #eef5ff 0%, #ffffff 100%)", padding: "18px 20px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16 }}>
          <PinIcon />
          <span style={{ fontSize: 15, fontWeight: 700, color: "#1c1c1c" }}>
            {city ? city : "Location unavailable"}
          </span>
          {country ? <span style={{ fontSize: 13, color: "#64748b" }}>· {country}</span> : null}
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: isLive ? "#22c55e" : "#94a3b8",
              marginLeft: "auto",
              animation: isLive ? "livePulse 2s ease-in-out infinite" : "none"
            }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 56, fontWeight: 300, color: "#00377f", lineHeight: 1, letterSpacing: -2 }}>
              {hasWeather ? tempC : "--"}
              <sup style={{ fontSize: 22, fontWeight: 400, verticalAlign: "super" }}>
                {hasWeather ? "°C" : ""}
              </sup>
            </div>

            <div style={{ fontSize: 14, color: "#64748b", marginTop: 6 }}>
              {condition ? condition : "Weather unavailable"}
            </div>

            {typeof feelsLike === "number" ? (
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
                Feels like {feelsLike}°C
              </div>
            ) : null}
          </div>

          <WeatherIllustration />
        </div>
      </div>
    </div>
  );
}