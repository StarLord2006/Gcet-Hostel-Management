import React, { useState, useEffect } from "react";
import { useData } from "../context/DataContext";

const THEMES = [
  { id: "light", label: "☀️ Cobalt Light" },
  { id: "dark", label: "🌙 Midnight Dark" },
  { id: "emerald", label: "🌿 Hostel Green" },
  { id: "sunset", label: "🌅 Sunset Amber" },
  { id: "cyber", label: "⚡ Cyber Neon" },
];

export default function TopBar({ search, setSearch, onClearSearch }) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("hp_theme") || "light");
  const { isCloudEnabled } = useData();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("hp_theme", theme);
  }, [theme]);

  return (
    <header className="top-bar" style={{ background: "var(--card)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <span style={{ fontFamily: "Plus Jakarta Sans", fontSize: 16, fontWeight: 600 }}>Boys Hostel 1</span>
        <span className={`badge ${isCloudEnabled ? "badge-secondary" : "badge-tertiary"}`} title={isCloudEnabled ? "Synced with Supabase Cloud" : "Local-only mode: add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY"}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: isCloudEnabled ? "var(--secondary)" : "var(--tertiary)", display: "inline-block" }}></span>
          {isCloudEnabled ? "Cloud Live" : "Local Only"}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", position: "relative", flexWrap: "wrap", maxWidth: "100%" }}>
        <select
          aria-label="Select Theme"
          value={theme}
          onChange={e => setTheme(e.target.value)}
          style={{
            padding: "0.3rem 0.45rem", borderRadius: "0.5rem",
            border: "1px solid var(--outline-variant)", background: "var(--surface-low)",
            color: "var(--on-surface)", fontSize: 12, fontWeight: 600, cursor: "pointer",
            maxWidth: 135,
          }}
        >
          {THEMES.map(t => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
        <div style={{ display: "flex", alignItems: "center", background: "var(--surface-low)", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", padding: "0.25rem 0.5rem", flex: "1 1 110px", minWidth: 90, maxWidth: 170 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: "var(--on-surface-variant)", marginRight: 4 }}>search</span>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search..."
            style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, width: "100%", minWidth: 0, color: "var(--on-surface)" }}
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
