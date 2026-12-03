import React from "react";

const items = [
  { id: "mess", icon: "restaurant", label: "Mess & Ratings", short: "Mess" },
  { id: "ngl", icon: "forum", label: "NGL Chat", short: "NGL", badge: "Main" },
  { id: "complaints", icon: "report", label: "Complaints", short: "Issues" },
  { id: "notices", icon: "campaign", label: "Noticeboard", short: "Notices" },
  { id: "lostfound", icon: "inventory_2", label: "Lost & Found", short: "Lost" },
  { id: "feedback", icon: "rate_review", label: "App Feedback", short: "Review" },
  { id: "admin", icon: "admin_panel_settings", label: "Admin Panel", short: "Admin" },
];

export default function Sidebar({ activePage, setPage }) {
  return (
    <>
      <aside className="sidebar">
        <div style={{ padding: "0 1.5rem", marginBottom: "2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span className="material-symbols-outlined" style={{ color: "var(--primary)", fontSize: 28 }}>apartment</span>
          <span style={{ fontFamily: "Plus Jakarta Sans", fontSize: 18, fontWeight: 600 }}>Boys Hostel 1</span>
        </div>
        <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.125rem" }}>
          {items.map(i => (
            <button key={i.id} className={`nav-link ${activePage === i.id ? "active" : ""}`} onClick={() => setPage(i.id)}>
              <span className="material-symbols-outlined">{i.icon}</span>
              <span style={{ flex: 1 }}>{i.label}</span>
              {i.badge && <span className="badge badge-secondary" style={{ fontSize: 10 }}>{i.badge}</span>}
            </button>
          ))}
        </nav>
        <div style={{ padding: "0 1.5rem", fontSize: 11, color: "var(--on-surface-variant)" }}>
          <p>100% Student-Led Platform</p>
          <p style={{ marginTop: 4 }}>Anonymous • No Login Required</p>
        </div>
      </aside>
      <nav className="mobile-nav">
        {items.map(i => (
          <button key={i.id} className={activePage === i.id ? "active" : ""} onClick={() => setPage(i.id)}>
            <span className="material-symbols-outlined">{i.icon}</span>
            <span>{i.short}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
