import { useState, useEffect, useRef } from "react";
import {
  FaChartLine,
  FaMoneyBillWave,
  FaMagnifyingGlassChart,
  FaTrophy,
  FaBell,
} from "react-icons/fa6";
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

function FontLoader() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500;600&display=swap";
    document.head.appendChild(link);

    const style = document.createElement("style");
    style.textContent = `
      @keyframes floatDrop {
        0%, 100% { transform: translateY(0px); }
        50%       { transform: translateY(-14px); }
      }
      @keyframes floatPill {
        0%, 100% { transform: translateY(0px); }
        50%       { transform: translateY(-8px); }
      }
      @keyframes fadeSlideUp {
        from { opacity: 0; transform: translateY(20px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .font-display { font-family: 'Cormorant Garamond', serif; }
      .font-body    { font-family: 'DM Sans', sans-serif; }
      .anim-drop    { animation: floatDrop 5s ease-in-out infinite; }
      .anim-pill1   { animation: floatPill 6s ease-in-out infinite; }
      .anim-pill2   { animation: floatPill 6s ease-in-out 2s infinite; }
      .anim-hero    { animation: fadeSlideUp 0.7s ease both; }
      .bar-fill     { width: 62%; }

      /* card top-line reveal */
      .feat-card::before {
        content: '';
        position: absolute; top: 0; left: 0; right: 0; height: 3px;
        background: linear-gradient(90deg, #7DC4E0, #4A9DBD);
        transform: scaleX(0); transform-origin: left;
        transition: transform 0.3s;
        border-radius: 18px 18px 0 0;
      }
      .feat-card:hover::before { transform: scaleX(1); }
    `;
    document.head.appendChild(style);
  }, []);
  return null;
}

const Counter = ({ value }) => {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.floor(latest));

  useEffect(() => {
    const controls = animate(count, value, { duration: 1 });
    return controls.stop;
  }, [value]);

  return <motion.span>{rounded}</motion.span>;
};

function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.unobserve(el);
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

function Reveal({ children, delay = 0, className = "" }) {
  const [ref, visible] = useReveal();

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
      }}
    >
      {typeof children === "function" ? children(visible) : children}
    </div>
  );
}

/* ─── FEATURES DATA ─── */
const features = [
  {
    icon: <FaChartLine />,
    name: "Usage Monitoring",
    desc: "Track daily, weekly, and monthly water consumption with real-time sensor data.",
  },
  {
    icon: <FaMoneyBillWave />,
    name: "Bill Calculator",
    desc: "Instantly estimate your water bill based on usage. No more billing surprises at month end.",
  },
  {
    icon: <FaMagnifyingGlassChart />,
    name: "Quality Analysis",
    desc: "Monitor pH levels, turbidity, and contaminants to ensure your water is always safe and healthy.",
  },
  {
    icon: <FaTrophy />,
    name: "Points & Rewards",
    desc: "Earn points for every litre saved. Redeem rewards and climb the conservation leaderboard.",
  },
  {
    icon: <FaBell />,
    name: "Smart Alerts",
    desc: "Receive instant notifications for leaks, quality drops, unusual spikes, and daily summaries.",
  },
];

const steps = [
  {
    num: "1",
    title: "Connect Your Meter",
    text: "Link your household or building water meter to AquaGuard in minutes with our easy setup wizard.",
  },
  {
    num: "2",
    title: "Monitor in Real Time",
    text: "View live usage data, quality readings, and consumption trends from any device, anywhere.",
  },
  {
    num: "3",
    title: "Get Insights & Alerts",
    text: "Receive personalised recommendations and instant alerts when usage spikes or quality drops.",
  },
  {
    num: "4",
    title: "Save Water. Earn Points.",
    text: "Every litre conserved earns you reward points redeemable for discounts and eco-prizes.",
  },
];

const metrics = [
  { num: "2.4M", label: "Litres Saved" },
  { num: "18K+", label: "Active Users" },
  { num: "94%", label: "Quality Score Avg" },
  { num: "31%", label: "Avg Bill Reduction" },
];

export default function Landing() {

  const [scrolled, setScrolled] = useState(false);
  const [profOpen, setProfOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const profRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    const h = (e) => { if (profRef.current && !profRef.current.contains(e.target)) setProfOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
  const handleScroll = () => {
    const sections = ["home", "features", "monitor"];

    let current = "home";

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        const offsetTop = el.offsetTop - 100;
        if (window.scrollY >= offsetTop) {
          current = id;
        }
      }
    });

    setActiveSection(current);
  };

  window.addEventListener("scroll", handleScroll);
  return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="font-body bg-[#F5F9FC] text-[#0A1E2D] overflow-x-hidden">
      <FontLoader />

      {/* ── NAV ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-10 py-4 transition-all ${scrolled ? "bg-[rgba(245,249,252,0.85)] backdrop-blur-md shadow-lg shadow-black/5 py-4" : "bg-transparent"}`}>
        {/* Logo */}
        <a href="#home" className="">
          <h1 className="text-2xl capitalize font-black">Fluviro</h1>
        </a>

        {/* Center links */}
        <ul className={`absolute left-1/2 -translate-x-1/2 flex gap-10 list-none m-0 px-10 py-4 rounded-full ${ scrolled ? "bg-transparent" : "bg-[rgba(245,249,252,0.85)] backdrop-blur-md border-1 border-[rgba(74,157,189,0.18)] shadow-lg shadow-black/5"}`}>
          {["Home", "Features", "Monitor"].map((l) => (
            <li key={l}>
              <a
                href={`#${l.toLowerCase()}`}
                className={`relative inline-block text-[13px] uppercase tracking-wide text-[#2E5470]
                                     no-underline hover:text-[#0D2D44] transition-colors ${activeSection === l.toLowerCase() ? "font-bold text-[#0D2D44]" : "font-normal hover:after:scale-x-100 after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:right-0 after:h-0.5 after:bg-[#4A9DBD] after:scale-x-0 after:origin-center after:transition-transform after:duration-200"}`}
              >
                {l}
              </a>
            </li>
          ))}
        </ul>

        {/* Actions */}
        {user === null ? (<div className="flex items-center gap-2.5">
          <a
            onClick={() => { navigate('/register')}}
            className="px-5 py-2.5 w-30 rounded-lg border-[1.5px] border-[#1A4A6B] text-[#0D2D44]
                        text-[13.5px] font-medium no-underline hover:bg-[#1A4A6B10]
                        transition-all"
          >
            Get Started
          </a>
          <a
            onClick={() => { navigate('/login')}}
            className="flex items-center justify-center w-30 gap-2 px-5 py-2.5 rounded-lg border-[1.5px] bg-[#0D2D44] text-white
                        text-[13.5px] font-medium no-underline
                        hover:shadow-lg transition-all"
          >
            Sign In
          </a>
        </div>) : (<div ref={profRef} className="relative">
              <button onClick={() => setProfOpen(p => !p)}
                style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", padding: "6px 14px 6px 6px", borderRadius: 99, transition: "background 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#E6EAFF"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#00377F,#2695EB)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 700 }}>
                  {user.name?.[0]?.toUpperCase() || "U"}
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#1C1C1C" }}>{user.name?.split(" ")[0]}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {profOpen && (
                <div className="prof-dd" style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, width: 200, background: "#fff", borderRadius: 16, boxShadow: "0 12px 40px rgba(0,55,127,0.16)", border: "1px solid #E6EAFF", overflow: "hidden", zIndex: 100 }}>
                  <div style={{ padding: "14px 16px", borderBottom: "1px solid #E6EAFF" }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "#1C1C1C" }}>{user.name}</p>
                    <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>{user.email}</p>
                  </div>
                  <button onClick={() => { setProfOpen(false); navigate(`/${user.role}/dashboard`); }}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "none", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500, color: "#374151", textAlign: "left" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#E6EAFF"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    Dashboard
                  </button>
                  <button onClick={logout}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "none", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#ef4444", textAlign: "left" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#FEE2E2"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    Sign Out
                  </button>
                </div>
              )}
            </div>) 
        }
      </nav>

      {/* ── HERO ── */}
      <section id="home" className="min-h-screen grid grid-cols-2 pt-20 inset-0 bg-gradient-to-br from-[#DAEEF8]/60 via-[#EDF6FB] to-[#C8E8F5]/40">
        {/* LEFT — 3D waterfall image panel */}
        <div className="relative overflow-hidden">
          {/* Soft ambient gradient washes */}
          <div className="absolute pointer-events-none" />
          <div
            className="absolute -top-24 -left-16 w-[420px] h-[420px] rounded-full
                          bg-[radial-gradient(circle,rgba(184,221,237,0.45)_0%,transparent_70%)]
                          blur-[80px] pointer-events-none"
          />
          <div
            className="absolute bottom-0 right-0 w-72 h-72 rounded-full
                          bg-[radial-gradient(circle,rgba(74,157,189,0.2)_0%,transparent_70%)]
                          blur-[60px] pointer-events-none"
          />

          {/* 3D waterfall image — centred, floats gently */}
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <img
              src="/waterfall_image.png"
              alt="3D floating waterfall island"
              className="w-[100%] max-w-[1500px] object-contain drop-shadow-2xl anim-drop
                         select-none pointer-events-none"
              style={{ filter: "drop-shadow(0 32px 48px rgba(13,45,68,0.18))" }}
            />
          </div>

          {/* Stat badges */}
          <div
            className="absolute top-[22%] left-[6%] z-20
                          bg-white/90 backdrop-blur-md rounded-2xl border border-white/90
                          shadow-[0_4px_24px_rgba(13,45,68,0.10)] p-4
                          anim-hero"
            style={{ animationDelay: "0.4s" }}
          >
            <p className="text-[10.5px] uppercase tracking-[0.8px] text-[#6B98B8] mb-1">
              Today's Usage
            </p>
            <p className="text-[22px] font-semibold text-[#0D2D44]">142 L</p>
            <p className="text-[11px] text-[#2E5470] mt-0.5">
              ↓ 18% below average
            </p>
          </div>

          <div
            className="absolute bottom-[20%] right-[5%] z-20
                          bg-white/90 backdrop-blur-md rounded-2xl border border-white/90
                          shadow-[0_4px_24px_rgba(13,45,68,0.10)] p-4
                          anim-hero"
            style={{ animationDelay: "0.6s" }}
          >
            <p className="text-[10.5px] uppercase tracking-[0.8px] text-[#6B98B8] mb-1">
              Quality Index
            </p>
            <p className="text-[22px] font-semibold text-[#0D2D44]">9.4 / 10</p>
            <p className="text-[11px] text-[#2E5470] mt-0.5">
              Excellent — Safe to use
            </p>
          </div>

          {/* Floating pills */}
          <div
            className="absolute top-[14%] right-[8%] z-20 flex items-center gap-1.5
                          bg-[#0D2D44] text-white rounded-full px-3.5 py-2 text-xs font-medium
                          shadow-[0_4px_16px_rgba(13,45,68,0.3)] anim-pill1"
          >
            <span className="w-2 h-2 rounded-full bg-[#4AE09D]" />
            Live Monitoring
          </div>
          <div
            className="absolute bottom-[30%] left-[5%] z-20 flex items-center gap-1.5
                          bg-[#0D2D44] text-white rounded-full px-3.5 py-2 text-xs font-medium
                          shadow-[0_4px_16px_rgba(13,45,68,0.3)] anim-pill2"
          >
            <span className="w-2 h-2 rounded-full bg-[#4AE09D]" />
            240 Points Earned
          </div>
        </div>

        {/* RIGHT — content */}
        <div className="relative flex flex-col justify-center px-16 py-10">
          {/* Ambient blob */}
          <div
            className="absolute bottom-20 left-[35%] w-64 h-64 rounded-full pointer-events-none
                          bg-[radial-gradient(circle,rgba(125,196,224,0.3)_0%,transparent_70%)]
                          blur-[60px]"
          />

          {/* Eyebrow */}
          <div
            className="flex items-center gap-2 mb-7 anim-hero"
            style={{ animationDelay: "0.1s" }}
          >
            <span className="w-7 h-[1.5px] bg-[#4A9DBD]" />
            <span className="text-[11.5px] font-medium uppercase tracking-[1px] text-[#4A9DBD]">
              Smart Water Management
            </span>
          </div>

          {/*Main Title */}
          <p
            className="text-8xl gloock font-light leading-[1.05] tracking-[-1px] text-[#0A1E2D] mb-7
                         anim-hero "
            style={{ animationDelay: "0.2s" }}
          >
            Water,
            <br />
            <em className="not-italic text-[#4A9DBD]">Conserved</em>
            <br />
            in Time.
          </p>

          {/* Description */}
          <p
            className="text-base font-light leading-[1.75] text-[#2E5470] max-w-[420px] mb-11
                        anim-hero"
            style={{ animationDelay: "0.3s" }}
          >
            Monitor your water usage in real time, track your bills, analyze
            water quality, and earn rewards — all in one intelligent platform.
          </p>

          {/* CTA row */}
          <div
            className="flex items-center gap-4 anim-hero"
            style={{ animationDelay: "0.4s" }}
          >
            <a
              onClick = {() => {navigate("/register")}}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl
                          bg-[#0D2D44] text-white text-[15px] font-medium no-underline
                          shadow-[0_8px_28px_rgba(13,45,68,0.25)]
                          hover:bg-[#1A4A6B] hover:-translate-y-0.5
                          hover:shadow-[0_14px_36px_rgba(13,45,68,0.3)] transition-all"
            >
              Get Started
            </a>
            <a
              href="#monitor"
              className="flex items-center gap-1.5 text-sm font-medium text-[#2E5470]
                          no-underline group hover:text-[#0D2D44] transition-colors"
            >
              See how it works
              <span className="text-lg group-hover:translate-x-1 transition-transform">
                →
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="bg-white border-t border-[rgba(74,157,189,0.18)] px-14 py-20">
        <Reveal className="text-center mb-14">
          <p className="text-[11px] uppercase tracking-[1.5px] text-[#4A9DBD] font-medium mb-4">
            Everything You Need
          </p>
          <h2 className="gloock font-light text-[clamp(36px,4vw,54px)] tracking-[-0.5px] text-[#0A1E2D] leading-[1.1]">
            Five tools. One{" "}
            <em className="not-italic text-[#4A9DBD]">mission.</em>
          </h2>
        </Reveal>

        <div className="grid grid-cols-5 gap-5">
          {features.map((f, i) => (
            <Reveal key={f.name} delay={i * 80}>
              <div
                className="feat-card relative bg-[#F5F9FC] rounded-[18px] p-7
                              border border-[rgba(74,157,189,0.18)] overflow-hidden
                              hover:-translate-y-1 hover:shadow-[0_4px_24px_rgba(13,45,68,0.10)]
                              hover:border-[#7DC4E0] transition-all duration-300 cursor-default"
              >
                <div
                  className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#B8DDED] to-[#7DC4E0]
                                flex items-center justify-center text-[22px] mb-4"
                >
                  {f.icon}
                </div>
                <p className="text-lg font-semibold text-[#0D2D44] mb-2">
                  {f.name}
                </p>
                <p className="text-sm leading-relaxed text-[#2E5470] font-light">
                  {f.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── METRICS ── */}
      <section className="bg-[#0D2D44] grid grid-cols-4">
        {metrics.map((m, i) => (
          <Reveal
            key={m.label}
            delay={i * 80}
            className={`px-10 py-14 text-center
              ${i < metrics.length - 1 ? "border-r border-white/10" : ""}`}
          >
            {(visible) => (
              <>
                <p className="gloock font-light text-[52px] text-[#B8DDED] leading-none tracking-[-1px] mb-2">
                  {visible && <Counter value={parseInt(m.num)} />}
                </p>

                <p className="text-xs uppercase tracking-[0.8px] text-white/55">
                  {m.label}
                </p>
              </>
            )}
          </Reveal>
        ))}
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="monitor" className="bg-[#F5F9FC] px-14 py-24 relative overflow-hidden">
        {/* ambient blob */}
        <div
          className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none
                        bg-[radial-gradient(circle,rgba(184,221,237,0.35)_0%,transparent_70%)]
                        blur-[70px]"
        />

        <div className="grid grid-cols-2 gap-24 items-center">
          {/* Left — steps */}
          <div>
            <Reveal>
              <p className="text-[11px] uppercase tracking-[1.5px] text-[#4A9DBD] font-medium mb-6">
                How It Works
              </p>
            </Reveal>
            <Reveal delay={80}>
              <h2
                className="gloock font-light text-[clamp(36px,4vw,54px)] tracking-[-0.5px]
                             text-[#0A1E2D] leading-[1.1] mb-12"
              >
                Simple steps,
                <br />
                <em className="not-italic text-[#4A9DBD]">big impact.</em>
              </h2>
            </Reveal>

            <div className="flex flex-col">
              {steps.map((s, i) => (
                <Reveal key={s.num} delay={i * 80}>
                  <div
                    className={`flex gap-6 py-7 items-start group
                                  ${i < steps.length - 1 ? "border-b border-[rgba(74,157,189,0.18)]" : ""}`}
                  >
                    <div
                      className="w-11 h-11 flex-shrink-0 rounded-xl border-[1.5px] border-[#0D2D44]
                                    text-[#0D2D44] gloock text-xl font-semibold
                                    flex items-center justify-center
                                    group-hover:bg-[#0D2D44] group-hover:text-white transition-all"
                    >
                      {s.num}
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-[#0D2D44] mb-1.5">
                        {s.title}
                      </p>
                      <p className="text-base text-[#2E5470] leading-relaxed font-light">
                        {s.text}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={160}>
            <div className="relative z-10">
              {/* ambient glow */}
              <div
                className="absolute -inset-10 rounded-3xl pointer-events-none
                              bg-[radial-gradient(circle,rgba(125,196,224,0.3)_0%,transparent_70%)]
                              blur-[60px]"
              />

              {/* Dashboard card */}
              <div
                className="relative bg-white rounded-2xl shadow-[0_32px_80px_rgba(13,45,68,0.18)]
                              border border-[rgba(74,157,189,0.15)] overflow-hidden"
              >
                {/* ── Top browser bar ── */}
                <div className="bg-[#0D2D44] px-5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                    </div>
                    <span className="text-white/40 text-[11px] tracking-wide">
                      aquaguard.app/dashboard
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="flex items-center gap-1.5 bg-[#4AE09D]/20 text-[#4AE09D]
                                     text-[10px] font-medium px-2.5 py-1 rounded-full"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4AE09D] animate-pulse" />
                      Live
                    </span>
                    <span className="text-white/30 text-[11px]">
                      Apr 04, 2026
                    </span>
                  </div>
                </div>

                {/* ── Dashboard body ── */}
                <div className="bg-[#F0F7FB] p-4 flex flex-col gap-3">
                  {/* Row 1 — KPI cards */}
                  <div className="grid grid-cols-4 gap-2.5">
                    {[
                      {
                        label: "Today's Usage",
                        value: "142 L",
                        delta: "↓ 18%",
                        good: true,
                        icon: "💧",
                      },
                      {
                        label: "Est. Bill",
                        value: "Rs 480",
                        delta: "↓ Rs 90",
                        good: true,
                        icon: "🧾",
                      },
                      {
                        label: "Quality Score",
                        value: "9.4/10",
                        delta: "↑ 0.2",
                        good: true,
                        icon: "🧪",
                      },
                      {
                        label: "Points Earned",
                        value: "240 pts",
                        delta: "+40 today",
                        good: true,
                        icon: "🏆",
                      },
                    ].map((k) => (
                      <div
                        key={k.label}
                        className="bg-white rounded-xl p-3 border border-[rgba(74,157,189,0.12)]
                                      shadow-[0_2px_8px_rgba(13,45,68,0.05)]"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[16px]">{k.icon}</span>
                          <span
                            className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full
                                           ${k.good ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}
                          >
                            {k.delta}
                          </span>
                        </div>
                        <p className="text-[14px] font-bold text-[#0D2D44] leading-none">
                          {k.value}
                        </p>
                        <p className="text-[9px] text-[#6B98B8] mt-1 uppercase tracking-wide">
                          {k.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Row 2 — Chart + Quality */}
                  <div className="grid grid-cols-5 gap-2.5">
                    {/* Usage bar chart */}
                    <div
                      className="col-span-3 bg-white rounded-xl p-3.5
                                    border border-[rgba(74,157,189,0.12)]
                                    shadow-[0_2px_8px_rgba(13,45,68,0.05)]"
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <div>
                          <p className="text-[11px] font-semibold text-[#0D2D44]">
                            Weekly Usage
                          </p>
                          <p className="text-[9px] text-[#6B98B8]">
                            Litres per day
                          </p>
                        </div>
                        <div className="flex gap-1">
                          {["W", "M", "Y"].map((t) => (
                            <span
                              key={t}
                              className={`text-[9px] px-2 py-0.5 rounded cursor-pointer font-medium
                                              ${
                                                t === "W"
                                                  ? "bg-[#0D2D44] text-white"
                                                  : "text-[#6B98B8] hover:bg-[#EDF6FB]"
                                              }`}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <svg
                        viewBox="0 0 260 80"
                        className="w-full"
                        style={{ height: 80 }}
                      >
                        {[0, 26, 53, 80].map((y) => (
                          <line
                            key={y}
                            x1="0"
                            y1={y}
                            x2="260"
                            y2={y}
                            stroke="#E8F4FA"
                            strokeWidth="1"
                          />
                        ))}
                        {[
                          { x: 8, h: 48, day: "Mon", active: false },
                          { x: 46, h: 62, day: "Tue", active: false },
                          { x: 84, h: 38, day: "Wed", active: false },
                          { x: 122, h: 72, day: "Thu", active: false },
                          { x: 160, h: 32, day: "Fri", active: false },
                          { x: 198, h: 55, day: "Sat", active: false },
                          { x: 236, h: 44, day: "Sun", active: true },
                        ].map((b) => (
                          <g key={b.day}>
                            <rect
                              x={b.x}
                              y={80 - b.h}
                              width="18"
                              height={b.h}
                              rx="3"
                              fill={b.active ? "#0D2D44" : "#B8DDED"}
                              opacity={b.active ? 1 : 0.85}
                            />
                            <text
                              x={b.x + 9}
                              y="92"
                              textAnchor="middle"
                              fontSize="6.5"
                              fill="#6B98B8"
                            >
                              {b.day}
                            </text>
                          </g>
                        ))}
                        <polyline
                          points="17,32 55,18 93,42 131,8 169,48 207,25 245,36"
                          fill="none"
                          stroke="#4A9DBD"
                          strokeWidth="1.5"
                          strokeDasharray="3 2"
                          opacity="0.6"
                        />
                      </svg>
                    </div>

                    {/* Water Quality */}
                    <div
                      className="col-span-2 bg-white rounded-xl p-3.5
                                    border border-[rgba(74,157,189,0.12)]
                                    shadow-[0_2px_8px_rgba(13,45,68,0.05)]
                                    flex flex-col gap-2.5"
                    >
                      <div>
                        <p className="text-[11px] font-semibold text-[#0D2D44]">
                          Water Quality
                        </p>
                        <p className="text-[9px] text-[#6B98B8]">
                          Live readings
                        </p>
                      </div>
                      {[
                        {
                          label: "pH Level",
                          value: "7.2",
                          fill: 52,
                          color: "#7DC4E0",
                        },
                        {
                          label: "Turbidity",
                          value: "0.4 NTU",
                          fill: 8,
                          color: "#4AE09D",
                        },
                        {
                          label: "Chlorine",
                          value: "0.6 mg/L",
                          fill: 30,
                          color: "#4A9DBD",
                        },
                        {
                          label: "Hardness",
                          value: "120 mg/L",
                          fill: 40,
                          color: "#B8DDED",
                        },
                      ].map((q) => (
                        <div key={q.label}>
                          <div className="flex justify-between mb-1">
                            <span className="text-[9.5px] text-[#2E5470] font-medium">
                              {q.label}
                            </span>
                            <span className="text-[9.5px] font-semibold text-[#0D2D44]">
                              {q.value}
                            </span>
                          </div>
                          <div className="h-1.5 bg-[#EDF6FB] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${q.fill}%`,
                                background: q.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Row 3 — Bill + Alerts + Points */}
                  <div className="grid grid-cols-3 gap-2.5">
                    {/* Bill breakdown */}
                    <div
                      className="bg-white rounded-xl p-3.5 border border-[rgba(74,157,189,0.12)]
                                    shadow-[0_2px_8px_rgba(13,45,68,0.05)]"
                    >
                      <p className="text-[11px] font-semibold text-[#0D2D44] mb-0.5">
                        Bill Estimate
                      </p>
                      <p className="text-[9px] text-[#6B98B8] mb-2.5">
                        April 2026
                      </p>
                      <div className="flex flex-col gap-2">
                        {[
                          { label: "Base Charge", amt: "Rs 200", w: "42%" },
                          { label: "Usage (142L)", amt: "Rs 213", w: "44%" },
                          { label: "Tax (4%)", amt: "Rs  67", w: "14%" },
                        ].map((b) => (
                          <div key={b.label}>
                            <div className="flex justify-between mb-0.5">
                              <span className="text-[9px] text-[#6B98B8]">
                                {b.label}
                              </span>
                              <span className="text-[9px] font-medium text-[#0D2D44]">
                                {b.amt}
                              </span>
                            </div>
                            <div className="h-1 bg-[#EDF6FB] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#7DC4E0] rounded-full"
                                style={{ width: b.w }}
                              />
                            </div>
                          </div>
                        ))}
                        <div className="flex justify-between pt-2 border-t border-[#EDF6FB]">
                          <span className="text-[10px] font-semibold text-[#0D2D44]">
                            Total
                          </span>
                          <span className="text-[10px] font-bold text-[#0D2D44]">
                            Rs 480
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Alerts */}
                    <div
                      className="bg-white rounded-xl p-3.5 border border-[rgba(74,157,189,0.12)]
                                    shadow-[0_2px_8px_rgba(13,45,68,0.05)]"
                    >
                      <p className="text-[11px] font-semibold text-[#0D2D44] mb-2.5">
                        Recent Alerts
                      </p>
                      <div className="flex flex-col gap-2.5">
                        {[
                          {
                            dot: "#4AE09D",
                            title: "Quality Normal",
                            time: "2 min ago",
                            desc: "All parameters within range",
                          },
                          {
                            dot: "#FEBC2E",
                            title: "Usage Spike Detected",
                            time: "1 hr ago",
                            desc: "Kitchen tap — 22L in 10 min",
                          },
                          {
                            dot: "#4AE09D",
                            title: "Daily Goal Met",
                            time: "Yesterday",
                            desc: "Saved 38L vs target",
                          },
                        ].map((a) => (
                          <div key={a.title} className="flex gap-2 items-start">
                            <span
                              className="mt-1 w-2 h-2 rounded-full flex-shrink-0"
                              style={{ background: a.dot }}
                            />
                            <div>
                              <p className="text-[10px] font-semibold text-[#0D2D44] leading-tight">
                                {a.title}
                              </p>
                              <p className="text-[9px] text-[#6B98B8]">
                                {a.time} · {a.desc}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Points & Rewards */}
                    <div
                      className="bg-gradient-to-br from-[#0D2D44] to-[#1A4A6B]
                                    rounded-xl p-3.5"
                    >
                      <p className="text-[11px] font-semibold text-white mb-0.5">
                        Rewards
                      </p>
                      <p className="text-[9px] text-white/50 mb-2.5">
                        Conservation points
                      </p>
                      <div className="text-center mb-2.5">
                        <p className="font-display font-light text-[34px] text-[#B8DDED] leading-none">
                          240
                        </p>
                        <p className="text-[8.5px] text-white/50 uppercase tracking-wide mt-1">
                          Total Points
                        </p>
                      </div>
                      <div className="bg-white/10 rounded-lg h-1.5 mb-1">
                        <div
                          className="h-full bg-[#7DC4E0] rounded-lg"
                          style={{ width: "48%" }}
                        />
                      </div>
                      <p className="text-[8.5px] text-white/40 text-center mb-2.5">
                        260 pts to next reward tier
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { emoji: "🛒", label: "10% Off Bill" },
                          { emoji: "🌿", label: "Plant a Tree" },
                        ].map((r) => (
                          <div
                            key={r.label}
                            className="bg-white/10 rounded-lg px-2 py-1.5 text-center"
                          >
                            <p className="text-[13px]">{r.emoji}</p>
                            <p className="text-[8px] text-white/60 mt-0.5">
                              {r.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CTA BAND ── */}
      <section id="cta" className="bg-white px-14 py-24">
        <Reveal>
          <div
            className="relative bg-gradient-to-br from-[#0D2D44] to-[#1A4A6B]
                          rounded-[28px] px-20 py-20 text-center overflow-hidden"
          >
            {/* decorative glow */}
            <div
              className="absolute -top-40 -left-20 w-[500px] h-[500px] rounded-full pointer-events-none
                            bg-[radial-gradient(circle,rgba(184,221,237,0.12)_0%,transparent_70%)]"
            />
            <p className="text-[11px] uppercase tracking-[1.5px] text-[#7DC4E0] font-medium mb-5">
              Start Today — It's Free
            </p>
            <h2
              className="gloock font-light leading-[1.1] tracking-[-0.5px] text-white mb-5
                           text-[clamp(40px,5vw,64px)]"
            >
              Every drop counts.
              <br />
              <em className="not-italic text-[#B8DDED]">Make yours matter.</em>
            </h2>
            <p className="text-base text-white/55 font-light max-w-md mx-auto mb-11">
              Join thousands of households already conserving water, saving
              money, and building a sustainable future.
            </p>
            <div className="flex justify-center gap-3.5">
              <a
                onClick={() => { navigate('/register')}}
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl
                            bg-[#7DC4E0] text-[#0D2D44] text-[15px] font-semibold no-underline
                            hover:bg-[#B8DDED] hover:-translate-y-0.5 transition-all
                            shadow-[0_8px_28px_rgba(125,196,224,0.3)]"
              >
                Get Started →
              </a>
              <a
                onClick={() => { navigate('/register')}}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl
                            border border-white/30 text-white text-[15px] font-light no-underline
                            hover:border-white/70 hover:bg-white/6 transition-all"
              >
                Sign Up Free
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── FOOTER ── */}
      <footer
        className="bg-[#F5F9FC] border-t border-[rgba(74,157,189,0.18)]
                         px-14 py-10 flex items-center justify-between"
      >
        <a href="#home" className="">
          <h1 className="text-2xl capitalize font-black">Fluviro</h1>
        </a>
        <div className="flex gap-7">
          {["Privacy", "Terms", "Contact", "Blog"].map((l) => (
            <a
              key={l}
              href="#"
              className="text-[12.5px] text-[#6B98B8] no-underline hover:text-[#0D2D44] transition-colors"
            >
              {l}
            </a>
          ))}
        </div>
        <p className="text-[12.5px] text-[#6B98B8]">
          © 2026 Fluvio All rights reserved.
        </p>
      </footer>
    </div>
  );
}
