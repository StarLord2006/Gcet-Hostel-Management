import React, { useState } from "react";

const DEFAULT_ACCESS_CODE = "hostel2024";

export default function AccessGate({ onAccess }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const submit = (e) => {
    e.preventDefault();
    const activeCode = (localStorage.getItem("hp_v2_access_code") || DEFAULT_ACCESS_CODE).toLowerCase().trim();
    if (code.toLowerCase().trim() === activeCode) {
      onAccess();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setTilt({ x, y });
  };

  return (
    <div className="access-gate">
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      <div className="orb orb-3"></div>

      <div
        className="gate-card fade-in"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        style={{ transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)` }}
      >
        <div className="gate-logo-3d">
          <span className="material-symbols-outlined" style={{ fontSize: 38, color: "white" }}>apartment</span>
        </div>

        <h1 style={{ fontSize: 32, fontWeight: 700, marginTop: "1.1rem", fontFamily: "Plus Jakarta Sans", background: "linear-gradient(90deg, #fff, #93c5fd, #f9a8d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Boys Hostel 1
        </h1>
        <p style={{ color: "rgba(255,255,255,0.78)", marginTop: "0.4rem", fontSize: 14 }}>
          Your Hostel • Your Voice • 100% Anonymous
        </p>

        <div className="gate-pills">
          <span className="gate-pill">🍛 Live Mess Ratings</span>
          <span className="gate-pill">🎭 NGL Chat & Deals</span>
          <span className="gate-pill">📢 Inspection Alerts</span>
          <span className="gate-pill">🔍 Lost & Found</span>
        </div>

        <form onSubmit={submit}>
          <input
            className="gate-input"
            type="text"
            placeholder="Enter Hostel Code"
            value={code}
            onChange={e => setCode(e.target.value)}
            autoFocus
            style={error ? { borderColor: "#ef4444" } : {}}
          />
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", padding: "0.85rem", fontSize: 16, borderRadius: "0.75rem", justifyContent: "center", background: "linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899)" }}
          >
            <span className="material-symbols-outlined">rocket_launch</span>
            Enter Boys Hostel 1
          </button>
        </form>

        {error && <p style={{ color: "#fca5a5", marginTop: "0.75rem", fontSize: 13 }}>Invalid code. Ask your hostel rep!</p>}
        <p style={{ color: "rgba(255,255,255,0.45)", marginTop: "1.25rem", fontSize: 11 }}>Demo code: hostel2024</p>
      </div>
    </div>
  );
}
