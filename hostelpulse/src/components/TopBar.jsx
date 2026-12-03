import React, { useState } from "react";

export default function TopBar({ search, setSearch, onClearSearch }) {
  const [showNotifs, setShowNotifs] = useState(false);

  return (
    <header className="top-bar">
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <span style={{ fontFamily: "Plus Jakarta Sans", fontSize: 16, fontWeight: 600 }}>Boys Hostel 1</span>
        <span className="badge badge-secondary">
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--secondary)", display: "inline-block" }}></span>
          Active
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", background: "var(--surface-low)", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", padding: "0.25rem 0.625rem" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: "var(--on-surface-variant)", marginRight: 6 }}>search</span>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search..."
            style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, width: 160 }}
          />
          {search && (
            <button onClick={onClearSearch} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "var(--on-surface-variant)" }}>✕</button>
          )}
        </div>
        <div style={{ position: "relative" }}>
          <button onClick={() => setShowNotifs(!showNotifs)} style={{ background: "none", border: "none", cursor: "pointer", padding: "0.5rem", borderRadius: "50%", color: "var(--on-surface-variant)" }}>
            <span className="material-symbols-outlined">notifications</span>
          </button>
          {showNotifs && (
            <div className="card" style={{ position: "absolute", right: 0, top: 44, width: 280, padding: "1rem", zIndex: 60, boxShadow: "0 12px 30px rgba(0,0,0,0.12)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <strong style={{ fontSize: 13 }}>Noticeboard Reminder</strong>
                <button onClick={() => setShowNotifs(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12 }}>✕</button>
              </div>
              <p style={{ fontSize: 12, color: "var(--on-surface-variant)" }}>
                Whenever there is an inspection, please inform everyone on the Noticeboard.
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
