import React from "react";
import { getCurrentMealKey, getTodayKey, DAY_LABELS } from "../data/menuData";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

const FEATURES = [
  { id: "mess", icon: "restaurant", emoji: "🍛", title: "Live Mess Menu", desc: "Auto-updates by time & day, rate dishes & crown the Wall of Fame", color: "#f97316" },
  { id: "ngl", icon: "forum", emoji: "🎭", title: "NGL Anonymous Chat", desc: "Speak freely, share photos, buy/sell items & drop referral links", color: "#ec4899" },
  { id: "notices", icon: "campaign", emoji: "📢", title: "Noticeboard", desc: "Secret inspection alerts, gym open/closed status & hostel updates", color: "#3b82f6" },
  { id: "lostfound", icon: "inventory_2", emoji: "🔍", title: "Lost & Found", desc: "Post lost or found items with photos and claim them fast", color: "#10b981" },
];

export default function WelcomePage({ onEnter }) {
  const today = DAY_LABELS[getTodayKey()];
  const meal = getCurrentMealKey();
  const mealLabel = meal === "snacks" ? "Evening Snacks" : meal.charAt(0).toUpperCase() + meal.slice(1);

  return (
    <div className="welcome-page">
      {/* Animated Background Orbs & Moving Grid */}
      <div className="welcome-bg-grid"></div>
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      <div className="orb orb-3"></div>

      <div className="welcome-container fade-in">
        {/* Top Hero Split: Text + Animated Hostel Vector Graphic */}
        <div className="welcome-hero">
          <div className="welcome-hero-text">
            <div className="welcome-pill">
              <span className="pulse-dot"></span>
              {getGreeting()}, Hosteler! • {today} ({mealLabel} Live)
            </div>

            <h1 className="welcome-title">
              Welcome to <span>Boys Hostel 1</span>
            </h1>

            <p className="welcome-subtitle">
              Your campus hub — 100% anonymous, zero login. Rate today&apos;s mess food, chat on NGL, catch inspection alerts, and trade with hostelites.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.5rem" }}>
              <button
                type="button"
                className="btn-welcome-cta"
                onClick={() => onEnter("mess")}
              >
                <span>Enter Boys Hostel 1</span>
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
              <button
                type="button"
                className="btn-welcome-ghost"
                onClick={() => onEnter("ngl")}
              >
                <span>Open NGL Chat</span>
                <span>🎭</span>
              </button>
            </div>
          </div>

          {/* Animated SVG Hostel Scene */}
          <div className="welcome-graphic-wrap">
            <div className="floating-badge fb-1">🍛 {mealLabel}</div>
            <div className="floating-badge fb-2">🎭 100% Anon</div>
            <div className="floating-badge fb-3">📢 Live Alerts</div>

            <svg className="hostel-svg" viewBox="0 0 420 340" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <defs>
                <linearGradient id="skySun" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
                <linearGradient id="bldgMain" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#fed7aa" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="bldgSide" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffedd5" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#fdba74" stopOpacity="0.85" />
                </linearGradient>
              </defs>

              {/* Glowing Sun */}
              <circle className="svg-sun" cx="320" cy="74" r="36" fill="url(#skySun)" opacity="0.9" />
              <circle className="svg-sun-ring" cx="320" cy="74" r="50" stroke="#fdba74" strokeWidth="2" strokeDasharray="6 6" opacity="0.55" />

              {/* Drifting Clouds */}
              <g className="svg-cloud-1" opacity="0.85">
                <rect x="40" y="54" width="68" height="20" rx="10" fill="rgba(255,255,255,0.28)" />
                <circle cx="62" cy="54" r="14" fill="rgba(255,255,255,0.28)" />
                <circle cx="84" cy="56" r="11" fill="rgba(255,255,255,0.28)" />
              </g>
              <g className="svg-cloud-2" opacity="0.7">
                <rect x="210" y="34" width="54" height="16" rx="8" fill="rgba(255,255,255,0.22)" />
                <circle cx="230" cy="34" r="11" fill="rgba(255,255,255,0.22)" />
              </g>

              {/* Ground Shadow */}
              <ellipse cx="210" cy="306" rx="158" ry="18" fill="rgba(0,0,0,0.28)" />

              {/* Left Wing */}
              <rect x="66" y="136" width="84" height="164" rx="10" fill="url(#bldgSide)" />
              {/* Right Wing */}
              <rect x="270" y="136" width="84" height="164" rx="10" fill="url(#bldgSide)" />
              {/* Center Main Hostel Tower */}
              <rect x="132" y="92" width="156" height="208" rx="14" fill="url(#bldgMain)" />

              {/* Rooftop Signboard */}
              <rect x="158" y="68" width="104" height="28" rx="8" fill="#ea580c" />
              <text x="210" y="86" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">BOYS HOSTEL 1</text>

              {/* Glowing Animated Windows - Center */}
              <rect className="win-glow-1" x="152" y="114" width="24" height="22" rx="4" fill="#fb923c" />
              <rect className="win-glow-2" x="198" y="114" width="24" height="22" rx="4" fill="#fde047" />
              <rect className="win-glow-3" x="244" y="114" width="24" height="22" rx="4" fill="#fb923c" />

              <rect className="win-glow-2" x="152" y="152" width="24" height="22" rx="4" fill="#fde047" />
              <rect className="win-glow-3" x="198" y="152" width="24" height="22" rx="4" fill="#fb923c" />
              <rect className="win-glow-1" x="244" y="152" width="24" height="22" rx="4" fill="#fde047" />

              <rect className="win-glow-3" x="152" y="190" width="24" height="22" rx="4" fill="#fb923c" />
              <rect className="win-glow-1" x="198" y="190" width="24" height="22" rx="4" fill="#fde047" />
              <rect className="win-glow-2" x="244" y="190" width="24" height="22" rx="4" fill="#fb923c" />

              {/* Side Wing Windows */}
              <rect className="win-glow-1" x="82" y="156" width="22" height="20" rx="4" fill="#fde047" />
              <rect className="win-glow-2" x="82" y="192" width="22" height="20" rx="4" fill="#fb923c" />
              <rect className="win-glow-3" x="82" y="228" width="22" height="20" rx="4" fill="#fde047" />

              <rect className="win-glow-2" x="316" y="156" width="22" height="20" rx="4" fill="#fb923c" />
              <rect className="win-glow-3" x="316" y="192" width="22" height="20" rx="4" fill="#fde047" />
              <rect className="win-glow-1" x="316" y="228" width="22" height="20" rx="4" fill="#fb923c" />

              {/* Main Entrance Arch */}
              <rect x="184" y="238" width="52" height="62" rx="26" fill="#9a3412" />
              <rect x="192" y="246" width="36" height="54" rx="18" fill="#fef3c7" opacity="0.85" />

              {/* Swaying Trees */}
              <g className="svg-tree">
                <rect x="38" y="256" width="8" height="44" rx="4" fill="#7c2d12" />
                <circle cx="42" cy="244" r="22" fill="#10b981" />
                <circle cx="30" cy="252" r="14" fill="#34d399" />
              </g>
              <g className="svg-tree" style={{ animationDelay: "-2s" }}>
                <rect x="372" y="256" width="8" height="44" rx="4" fill="#7c2d12" />
                <circle cx="376" cy="244" r="22" fill="#10b981" />
                <circle cx="388" cy="252" r="14" fill="#34d399" />
              </g>
            </svg>
          </div>
        </div>

        {/* Interactive Feature Quick-Jump Cards */}
        <div className="welcome-features">
          {FEATURES.map((f, idx) => (
            <button
              key={f.id}
              type="button"
              className="welcome-feature-card"
              style={{ animationDelay: `${idx * 0.08}s` }}
              onClick={() => onEnter(f.id)}
            >
              <div className="wf-icon" style={{ background: f.color }}>
                <span>{f.emoji}</span>
              </div>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "white" }}>{f.title}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.72)", marginTop: 3, lineHeight: 1.4 }}>{f.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
