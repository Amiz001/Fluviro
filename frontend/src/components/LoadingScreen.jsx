export default function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 bg-[#f1f2fc]"
    >

      {/* Spinner */}
      <div className="relative flex items-center justify-center">
        {/* Outer dashed slow ring */}
        <svg
          className="absolute"
          style={{ width: 96, height: 96, animation: "spin-slow 3s linear infinite" }}
          viewBox="0 0 96 96" fill="none"
        >
          <circle cx="48" cy="48" r="44"
            stroke="rgba(38,149,235,0.2)" strokeWidth="1.5" strokeDasharray="6 6"
          />
        </svg>

        {/* Main spinning arc */}
        <svg
          className="absolute"
          style={{ width: 100, height: 100, animation: "spin-main 1.2s cubic-bezier(0.4,0,0.2,1) infinite" }}
          viewBox="0 0 80 80" fill="none"
        >
          <circle cx="40" cy="40" r="34"
            stroke="url(#g1)" strokeWidth="3"
            strokeLinecap="round" strokeDasharray="70 144"
          />
          <defs>
            <linearGradient id="g1" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2695EB" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#60c2ff" stopOpacity="1" />
            </linearGradient>
          </defs>
        </svg>

        {/* Counter-rotating inner arc */}
        <svg
          className="absolute"
          style={{ width: 56, height: 56, animation: "spin-main 1.8s cubic-bezier(0.4,0,0.2,1) infinite reverse" }}
          viewBox="0 0 56 56" fill="none"
        >
          <circle cx="28" cy="28" r="22"
            stroke="url(#g2)" strokeWidth="2"
            strokeLinecap="round" strokeDasharray="36 102"
          />
        </svg>

        {/* Center glowing dot */}
        <div
          className="w-3 h-3 rounded-full bg-white"
          style={{
            animation: "pulse-dot 1.2s ease-in-out infinite",
            boxShadow: "0 0 12px rgba(38,149,235,0.9)",
          }}
        />
      </div>

      <style>{`
        @keyframes spin-main { to { transform: rotate(360deg); } }
        @keyframes spin-slow  { to { transform: rotate(360deg); } }
        @keyframes pulse-dot  {
          0%,100% { transform: scale(1);   opacity: 1;   }
          50%      { transform: scale(1.5); opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}