import React, { useState } from "react";

const DEFAULT_ACCESS_CODE = "hostel2024";

export default function AccessGate({ onAccess }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const activeCode = (localStorage.getItem("hp_v2_access_code") || DEFAULT_ACCESS_CODE).toLowerCase().trim();
    if (code.toLowerCase().trim() === activeCode) { onAccess(); }
    else { setError(true); setTimeout(() => setError(false), 2000); }
  };

  return (
    <div className="access-gate">
      <div className="gate-card">
        <span className="material-symbols-outlined" style={{ fontSize: 48, color: "#60a5fa" }}>apartment</span>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginTop: "1rem", fontFamily: "Plus Jakarta Sans" }}>Boys Hostel 1</h1>
        <p style={{ color: "rgba(255,255,255,0.6)", marginTop: "0.5rem", fontSize: 14 }}>Enter your hostel access code to continue</p>
        <form onSubmit={submit}>
          <input className="gate-input" type="text" placeholder="Access Code" value={code} onChange={e => setCode(e.target.value)} autoFocus style={error ? { borderColor: "#ef4444" } : {}} />
          <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: "0.75rem", fontSize: 16, borderRadius: "0.5rem" }}>
            <span className="material-symbols-outlined">lock_open</span> Enter Boys Hostel 1
          </button>
        </form>
        {error && <p style={{ color: "#fca5a5", marginTop: "0.75rem", fontSize: 13 }}>Invalid code. Ask your hostel rep!</p>}
        <p style={{ color: "rgba(255,255,255,0.35)", marginTop: "1.5rem", fontSize: 11 }}>Demo code: hostel2024</p>
      </div>
    </div>
  );
}

