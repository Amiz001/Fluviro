import { useState, useEffect } from "react";
import axios from "axios";
 
function getInitials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}
 
const Icon = ({ name, size = 16, style = {} }) => {
  const icons = {
    droplet: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
      </svg>
    ),
    users: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    award: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
        <circle cx="12" cy="8" r="6"/>
        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
      </svg>
    ),
    trendUp: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
        <polyline points="17 6 23 6 23 12"/>
      </svg>
    ),
    zap: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
  };
  return icons[name] ?? null;
};
 
const MEDAL = { 1: "\uD83E\uDD47", 2: "\uD83E\uDD48", 3: "\uD83E\uDD49" };
const medalChar = (rank) => MEDAL[rank] ?? null;
 
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
 
  .lb-root {
    font-family: 'Plus Jakarta Sans', sans-serif;
    background: #E6EAFF;
    min-height: 100vh;
    padding: 2rem;
    color: #1C1C1C;
    box-sizing: border-box;
  }
  .lb-root * { box-sizing: border-box; }
 
  /* ── page header ── */
  .lb-header { margin-bottom: 1.5rem; }
  .lb-page-title {
    font-size: 1.4rem;
    font-weight: 800;
    color: #1C1C1C;
    line-height: 1.1;
    margin: 0 0 0.2rem;
    letter-spacing: -0.01em;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .lb-title-dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    background: #2695EB;
    flex-shrink: 0;
  }
  .lb-page-sub {
    font-size: 0.78rem;
    color: #9a9a9a;
    margin: 0;
    padding-left: 15px;
  }
 
  /* ── 4-card grid ── */
  .lb-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;
    margin-bottom: 1.2rem;
  }
 
  .lb-card {
    border-radius: 20px;
    padding: 1.5rem;
    background: #FFFFFF;
    position: relative;
    overflow: hidden;
    transition: transform 0.18s ease, box-shadow 0.18s ease;
    cursor: default;
  }
  .lb-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(38,149,235,0.12);
  }
  .lb-card.filled {
    background: #00377F;
  }
 
  .lb-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
  }
  .lb-card-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #6b7280;
  }
  .lb-card.filled .lb-card-label { color: rgba(255,255,255,0.55); }
 
  .lb-card-arrow {
    width: 30px; height: 30px;
    border-radius: 50%;
    border: 1px solid #e5e7eb;
    display: flex; align-items: center; justify-content: center;
    color: #9ca3af;
    flex-shrink: 0;
    transition: border-color 0.15s, color 0.15s;
    cursor: pointer;
  }
  .lb-card-arrow:hover { border-color: #2695EB; color: #2695EB; }
  .lb-card.filled .lb-card-arrow {
    border-color: rgba(255,255,255,0.25);
    color: rgba(255,255,255,0.5);
  }
  .lb-card.filled .lb-card-arrow:hover {
    border-color: rgba(255,255,255,0.6);
    color: #fff;
  }
 
  .lb-card-value {
    font-size: 2.8rem;
    font-weight: 800;
    color: #1C1C1C;
    line-height: 1;
    letter-spacing: -0.02em;
    margin-bottom: 0.9rem;
  }
  .lb-card.filled .lb-card-value { color: #fff; }
 
  .lb-card-footer { display: flex; align-items: center; gap: 6px; }
  .lb-card-badge {
    display: inline-flex; align-items: center; gap: 3px;
    font-size: 0.68rem; font-weight: 700;
    padding: 3px 8px; border-radius: 20px;
    background: #E6EAFF; color: #2695EB;
  }
  .lb-card.filled .lb-card-badge {
    background: rgba(255,255,255,0.15);
    color: rgba(255,255,255,0.8);
  }
  .lb-card-sub {
    font-size: 0.72rem; color: #9ca3af; font-weight: 400;
  }
  .lb-card.filled .lb-card-sub { color: rgba(255,255,255,0.38); }
 
  /* ── main layout — equal height columns ── */
  .lb-main {
    display: grid;
    grid-template-columns: 260px 1fr;
    gap: 1rem;
    align-items: stretch;
  }
 
  /* ── podium — navy gradient matching dashboard ── */
  .lb-podium {
    background: #FFFFFF; /* ✅ CHANGED FROM GRADIENT TO WHITE */
    border-radius: 20px;
    padding: 1.6rem 1.4rem;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  
  .lb-podium-eyebrow {
    font-size: 0.7rem; font-weight: 700;
    letter-spacing: 0.06em;
    color: #1C1C1C;
    margin: 0 0 1.4rem;
  }
 
  /* podium stage — flex-grow so it fills space and both cards match height */
  .lb-podium-stage-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
  }
  .lb-podium-stage {
    display: flex; align-items: flex-end;
    justify-content: center; gap: 10px;
    margin-bottom: 1rem;
  }
  .lb-podium-col { display: flex; flex-direction: column; align-items: center; gap: 7px; }
 
  .lb-av {
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-weight: 700; flex-shrink: 0;
    font-size: 0.68rem;
  }
  .lb-av.p1 {
    width: 40px; height: 40px;
    background: #2695EB; color: #fff;
    box-shadow: 0 0 0 3px rgba(38,149,235,0.25);
    font-size: 0.72rem;
  }
  .lb-av.p2 {
  background: #E6EAFF;
  color: #00377F;
  border: 1px solid #c7d2fe;
}
.lb-av.p3 {
  background: #f0f4ff;
  color: #2695EB;
  border: 1px solid #dbeafe;
}
 
  .lb-pbar {
    border-radius: 6px 6px 0 0;
    width: 44px;
    display: flex; align-items: flex-end; justify-content: center;
    padding-bottom: 5px; font-size: 0.9rem;
  }
  .lb-pbar.p1 { height: 80px; background: linear-gradient(180deg, #2695EB, #1a78c2); }
  .lb-pbar.p2 {
  height: 54px;
  background: linear-gradient(180deg, #94a3ff, #6b85ff);
}

.lb-pbar.p3 {
  height: 36px;
  background: linear-gradient(180deg, #c7d2fe, #9fb3ff);
}
  .lb-podium-names { display: flex; justify-content: center; gap: 10px; }
  .lb-podium-nc { text-align: center; width: 44px; }
  .lb-podium-n {
    font-size: 0.65rem; font-weight: 700;
    color: #1C1C1C;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .lb-podium-l { font-size: 0.6rem; color: #2695EB; margin-top: 2px; font-weight: 600; }
 
  .lb-divider { border-top: 1px solid #E6EAFF;}
 
  .lb-mini { display: flex; flex-direction: column; gap: 0.5rem; }
  .lb-mini-row { display: flex; justify-content: space-between; align-items: center; }
  .lb-mini-label { font-size: 0.68rem; color: #9ca3af; font-weight: 500; }
  .lb-mini-val { font-size: 0.72rem; font-weight: 700; color: #1C1C1C; }
 
  /* ── table card ── */
  .lb-table-card {
    background: #fff;
    border-radius: 20px;
    padding: 1.6rem;
    display: flex;
    flex-direction: column;
  }
  .lb-table-head {
    display: flex; align-items: flex-start;
    justify-content: space-between; margin-bottom: 1.2rem;
    flex-shrink: 0;
  }
  .lb-table-title {
    font-size: 1rem; font-weight: 800;
    color: #1C1C1C; margin: 0 0 2px;
  }
  .lb-table-desc { font-size: 0.72rem; color: #aaa; margin: 0; font-weight: 400; }
  .lb-time-pill {
    font-size: 0.68rem; font-weight: 700;
    color: #2695EB; background: #E6EAFF;
    padding: 4px 12px; border-radius: 20px; white-space: nowrap;
  }
 
  .lb-col-heads {
    display: grid; grid-template-columns: 44px 1fr 150px 88px;
    font-size: 0.65rem; font-weight: 700;
    letter-spacing: 0.08em; text-transform: uppercase; color: #c4c4c4;
    padding: 0 10px 8px;
    border-bottom: 2px solid #E6EAFF;
    margin-bottom: 4px;
    flex-shrink: 0;
  }
  .lb-col-heads .right { text-align: right; }
 
  .lb-rows { display: flex; flex-direction: column; gap: 3px; flex: 1; }
 
  .lb-row {
    display: grid; grid-template-columns: 44px 1fr 150px 88px;
    align-items: center; padding: 10px 10px; border-radius: 12px;
    transition: background 0.13s;
  }
  .lb-row:not(.r1):not(.r2):not(.r3):hover { background: #f0f4ff; }
  .lb-row.r1 { background: #00377F; }
  .lb-row.r1:hover { background: #00408f; }
  .lb-row.r2 { background: #E6EAFF; }
  .lb-row.r2:hover { background: #dde2ff; }
  .lb-row.r3 { background: #f0f4ff; }
  .lb-row.r3:hover { background: #e8eeff; }
 
  .lb-rank { text-align: center; font-size: 0.8rem; font-weight: 700; color: #c4c4c4; }
  .lb-row.r1 .lb-rank,
  .lb-row.r2 .lb-rank,
  .lb-row.r3 .lb-rank { font-size: 1rem; }
 
  .lb-member { display: flex; align-items: center; gap: 9px; }
  .lb-avatar {
    width: 32px; height: 32px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 0.62rem; font-weight: 800; flex-shrink: 0;
    background: #f3f4f6; color: #9ca3af;
  }
  .lb-row.r1 .lb-avatar { background: rgba(255,255,255,0.15); color: #fff; }
  .lb-row.r2 .lb-avatar { background: rgba(0,55,127,0.12); color: #00377F; }
  .lb-row.r3 .lb-avatar { background: rgba(38,149,235,0.1); color: #2695EB; }
 
  .lb-name {
    font-size: 0.8rem; font-weight: 600; color: #1C1C1C;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .lb-name-sub { font-size: 0.63rem; color: #c4c4c4; margin-top: 1px; font-weight: 400; }
  .lb-row.r1 .lb-name { color: #fff; font-weight: 700; }
  .lb-row.r1 .lb-name-sub { color: rgba(255,255,255,0.38); }
  .lb-row.r2 .lb-name-sub { color: #8b92b0; }
 
  .lb-progress { padding-right: 20px; }
  .lb-track { height: 4px; border-radius: 99px; background: #e8e9f2; overflow: hidden; }
  .lb-row.r1 .lb-track { background: rgba(255,255,255,0.13); }
  .lb-row.r2 .lb-track { background: rgba(0,55,127,0.1); }
  .lb-fill { height: 4px; border-radius: 99px; background: #2695EB; }
  .lb-row.r1 .lb-fill { background: rgba(255,255,255,0.55); }
  .lb-row.r2 .lb-fill { background: #00377F; }
  .lb-pct { font-size: 0.6rem; color: #c4c4c4; margin-top: 3px; font-weight: 500; }
  .lb-row.r1 .lb-pct { color: rgba(255,255,255,0.3); }
  .lb-row.r2 .lb-pct { color: #8b92b0; }
 
  .lb-savings { text-align: right; font-size: 0.8rem; font-weight: 700; color: #2695EB; }
  .lb-row.r1 .lb-savings { color: rgba(255,255,255,0.88); }
  .lb-row.r2 .lb-savings { color: #00377F; }
 
  /* ── states ── */
  .lb-state {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    min-height: 220px; gap: 10px;
  }
  .lb-spinner {
    width: 28px; height: 28px;
    border: 3px solid #E6EAFF;
    border-top-color: #2695EB;
    border-radius: 50%;
    animation: lb-spin 0.75s linear infinite;
  }
  @keyframes lb-spin { to { transform: rotate(360deg); } }
  .lb-state-text { font-size: 0.74rem; color: #aaa; font-weight: 600; }
  .lb-error-text { font-size: 0.74rem; color: #e05c5c; font-weight: 600; }
`;
 
const rowClass = (rank) =>
  rank === 1 ? "lb-row r1" : rank === 2 ? "lb-row r2" : rank === 3 ? "lb-row r3" : "lb-row";
 
const ArrowIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17L17 7M7 7h10v10"/>
  </svg>
);
 
export default function Leaderboard() {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
 
  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/users/leaderboard");
        const rankedData = res.data.map((user, index) => ({
          ...user,
          rank: index + 1,
        }));
        setLeaderboardData(rankedData);
      } catch (err) {
        console.error(err);
        setError("Failed to load leaderboard");
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);
 
  if (loading) {
    return (
      <div className="lb-root">
        <style>{styles}</style>
        <div className="lb-state">
          <div className="lb-spinner" />
          <p className="lb-state-text">Loading leaderboard...</p>
        </div>
      </div>
    );
  }
 
  if (error) {
    return (
      <div className="lb-root">
        <style>{styles}</style>
        <div className="lb-state">
          <Icon name="droplet" size={26} style={{ color: "#e05c5c" }} />
          <p className="lb-error-text">{error}</p>
        </div>
      </div>
    );
  }
 
  const maxSavings = Math.max(...leaderboardData.map((u) => u.savings || 0), 1);
  const totalSaved = leaderboardData.reduce((sum, u) => sum + (u.savings || 0), 0);
  const top3 = leaderboardData.slice(0, 3);
  const topSaver = leaderboardData[0];
 
  const cards = [
    { label: "Total Participants", value: leaderboardData.length,                   sub: "All time",             icon: "users",   filled: true  },
    { label: "Total Water Saved",  value: `${totalSaved.toLocaleString()} L`,        sub: "Combined",             icon: "droplet", filled: false },
    { label: "Top Saver",          value: topSaver?.name?.split(" ")[0] ?? "\u2014", sub: "Current leader",       icon: "award",   filled: false },
    { label: "Top Saving",         value: `${(topSaver?.savings||0).toLocaleString()} L`, sub: "Best individual record", icon: "zap", filled: false },
  ];
 
  return (
    <div className="lb-root">
      <style>{styles}</style>
 
      {/* Page header */}
      <div className="lb-header">
        <h1 className="lb-page-title">
          <span className="lb-title-dot" />
          Community Leaderboard
        </h1>
        <p className="lb-page-sub">Water conservation rankings, all time</p>
      </div>
 
      {/* 4 stat cards */}
      <div className="lb-cards">
        {cards.map((c, i) => (
          <div key={i} className={`lb-card${c.filled ? " filled" : ""}`}>
            <div className="lb-card-top">
              <span className="lb-card-label">{c.label}</span>
              <button className="lb-card-arrow"><ArrowIcon /></button>
            </div>
            <div className="lb-card-value">{c.value}</div>
            <div className="lb-card-footer">
              <span className="lb-card-badge">
                <Icon name="trendUp" size={8} />
                {"\u2191"}
              </span>
              <span className="lb-card-sub">{c.sub}</span>
            </div>
          </div>
        ))}
      </div>
 
      {/* Podium + Table — equal height via align-items: stretch */}
      <div className="lb-main">
 
        {/* Podium */}
        <div className="lb-podium">
          <p className="lb-podium-eyebrow">Top Performers</p>
 
          <div className="lb-podium-stage-wrap">
            <div className="lb-podium-stage">
              {top3[1] && (
                <div className="lb-podium-col">
                  <div className="lb-av p2">{getInitials(top3[1].name)}</div>
                  <div className="lb-pbar p2">{medalChar(2)}</div>
                </div>
              )}
              {top3[0] && (
                <div className="lb-podium-col">
                  <div className="lb-av p1">{getInitials(top3[0].name)}</div>
                  <div className="lb-pbar p1">{medalChar(1)}</div>
                </div>
              )}
              {top3[2] && (
                <div className="lb-podium-col">
                  <div className="lb-av p3">{getInitials(top3[2].name)}</div>
                  <div className="lb-pbar p3">{medalChar(3)}</div>
                </div>
              )}
            </div>
 
            <div className="lb-podium-names">
              {[top3[1], top3[0], top3[2]].map((u, i) =>
                u ? (
                  <div key={u.userId} className="lb-podium-nc">
                    <p className="lb-podium-n">{u.name.split(" ")[0]}</p>
                    <p className="lb-podium-l">{u.savings} L</p>
                  </div>
                ) : <div key={i} style={{ width: 44 }} />
              )}
            </div>
          </div>
 
          <hr className="lb-divider" />
 
          <div className="lb-mini">
            {top3.map((u) => (
              <div key={u.userId} className="lb-mini-row">
                <span className="lb-mini-label">{medalChar(u.rank)} {u.name.split(" ")[0]}</span>
                <span className="lb-mini-val">{(u.savings || 0).toLocaleString()} L</span>
              </div>
            ))}
          </div>
        </div>
 
        {/* Table */}
        <div className="lb-table-card">
          <div className="lb-table-head">
            <div>
              <h3 className="lb-table-title">Water Conservation Leaderboard</h3>
              <p className="lb-table-desc">Ranked by total water saved (liters)</p>
            </div>
            <span className="lb-time-pill">All Time</span>
          </div>
 
          <div className="lb-col-heads">
            <span style={{ textAlign: "center" }}>Rank</span>
            <span>Member</span>
            <span>Progress</span>
            <span className="right">Saved</span>
          </div>
 
          <div className="lb-rows">
            {leaderboardData.length === 0 ? (
              <p style={{ textAlign: "center", padding: "2rem 0", color: "#aaa", fontSize: "0.8rem" }}>
                No data available
              </p>
            ) : (
              leaderboardData.map((user) => {
                const pct = Math.round(((user.savings || 0) / maxSavings) * 100);
                return (
                  <div key={user.userId} className={rowClass(user.rank)}>
                    <div className="lb-rank">{medalChar(user.rank) ?? user.rank}</div>
                    <div className="lb-member">
                      <div className="lb-avatar">{getInitials(user.name)}</div>
                      <div>
                        <p className="lb-name">{user.name}</p>
                        <p className="lb-name-sub">Rank #{user.rank}</p>
                      </div>
                    </div>
                    <div className="lb-progress">
                      <div className="lb-track">
                        <div className="lb-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="lb-pct">{pct}% of top</p>
                    </div>
                    <div className="lb-savings">{(user.savings || 0).toLocaleString()} L</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
 