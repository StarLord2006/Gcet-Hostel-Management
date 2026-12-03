import React, { useState, useRef, useEffect } from "react";
import { useData } from "../context/DataContext";
import { uploadPhoto } from "../lib/uploadPhoto";

const ALIASES = ["NeonFalcon", "GhostWriter", "QuietCoder", "HostelNinja", "MidnightSnacker", "CyberNomad"];
const QUICK_EMOJIS = ["🔥", "💀", "😭", "❤️", "👍"];

export default function NGLChat({ showToast, search = "" }) {
  const { nglMessages, addNglMessage, reactNgl } = useData();
  const [aliasIdx, setAliasIdx] = useState(0);
  const [customAlias, setCustomAlias] = useState("");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState(null);
  const bottomRef = useRef(null);

  const activeAlias = customAlias.trim() || ALIASES[aliasIdx];
  const q = search.trim().toLowerCase();

  // Chronological order: oldest at top -> newest at bottom
  const ordered = [...nglMessages]
    .reverse()
    .filter(m => !q || m.text.toLowerCase().includes(q) || m.alias.toLowerCase().includes(q));

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ordered.length]);

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setPhoto(await uploadPhoto(file, "ngl"));
    } catch (error) {
      showToast(error.message);
    }
  };

  const send = (e) => {
    e.preventDefault();
    if (!text.trim() && !photo) return;
    addNglMessage({
      alias: activeAlias,
      text: text.trim(),
      photo,
    });
    setText("");
    setPhoto(null);
    showToast("Sent anonymously!");
  };

  return (
    <div style={{ width: "100%", height: "calc(100vh - 112px)", display: "flex", flexDirection: "column" }}>
      <div className="card" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.875rem", minHeight: 0, padding: "1.25rem" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", paddingBottom: "0.75rem", borderBottom: "1px solid var(--outline-variant)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ width: 42, height: 42, borderRadius: "0.75rem", background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 22, color: "var(--primary-dark)" }}>forum</span>
            </span>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <h1 style={{ fontSize: 20, fontWeight: 700 }}>NGL Anonymous Chat</h1>
                <span className="badge badge-secondary">Main Feature</span>
              </div>
              <p style={{ fontSize: 12, color: "var(--on-surface-variant)" }}>100% Anonymous • Pick any name or shuffle an alias & share thoughts or photos</p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            <input
              type="text"
              value={customAlias}
              onChange={e => setCustomAlias(e.target.value)}
              placeholder="Custom name (optional)"
              style={{ padding: "0.375rem 0.625rem", borderRadius: 999, border: "1px solid var(--outline-variant)", background: "var(--surface-low)", color: "var(--on-surface)", fontSize: 12, width: 150 }}
            />
            <button
              type="button"
              onClick={() => { setCustomAlias(""); setAliasIdx((aliasIdx + 1) % ALIASES.length); }}
              style={{ display: "flex", alignItems: "center", gap: 4, padding: "0.375rem 0.75rem", borderRadius: 999, background: "var(--surface-low)", border: "1px solid var(--outline-variant)", cursor: "pointer", fontSize: 12, fontWeight: 600, color: "var(--on-surface)" }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--primary)" }}>masks</span>
              As: <strong style={{ color: "var(--primary)" }}>{activeAlias}</strong>
              <span className="material-symbols-outlined" style={{ fontSize: 14, color: "var(--on-surface-variant)" }}>shuffle</span>
            </button>
          </div>
        </div>

        {/* Buy/Sell & Referral Info Banner */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", padding: "0.5rem 0.875rem", borderRadius: "0.625rem", background: "rgba(37,99,235,0.08)", border: "1px solid var(--primary-light)", fontSize: 12.5, color: "var(--on-surface-variant)" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: "var(--primary)" }}>shopping_bag</span>
          <span>
            <strong style={{ color: "var(--on-surface)" }}>Hostel Marketplace & Referrals:</strong> Looking to buy or sell textbooks, cycles, electronics, or share app referral links? Post them right here with photos!
          </span>
        </div>

        {/* Chat Feed (Top to Bottom: oldest at top, newest at bottom) */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.75rem", overflowY: "auto", paddingRight: 6, minHeight: 0 }}>
          {ordered.length === 0 ? (
            <div style={{ textAlign: "center", margin: "auto", padding: "3rem 1rem", color: "var(--on-surface-variant)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 40, color: "var(--outline)", marginBottom: 8 }}>chat_bubble_outline</span>
              <p style={{ fontSize: 15, fontWeight: 600 }}>No messages yet</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Start the conversation anonymously below — text or share a photo!</p>
            </div>
          ) : (
            ordered.map(m => (
              <div key={m.id} style={{ padding: "0.875rem", borderRadius: "0.75rem", background: "var(--surface-low)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ width: 26, height: 26, borderRadius: "50%", background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>🎭</span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{m.alias}</span>
                  </div>
                  <span style={{ fontSize: 11, color: "var(--on-surface-variant)" }}>{m.time}</span>
                </div>
                {m.text && <p style={{ fontSize: 14, lineHeight: 1.5, marginBottom: 8 }}>{m.text}</p>}
                {m.photo && (
                  <img src={m.photo} alt="Shared" style={{ maxWidth: "100%", maxHeight: 320, borderRadius: "0.5rem", marginBottom: 8, display: "block" }} />
                )}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
                  {QUICK_EMOJIS.map(emoji => {
                    const count = m.reactions?.[emoji] || 0;
                    return (
                      <button
                        key={emoji}
                        onClick={() => reactNgl(m.id, emoji)}
                        style={{
                          display: "flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 999,
                          background: count > 0 ? "var(--card)" : "transparent", color: "var(--on-surface)",
                          border: "1px solid var(--outline-variant)", cursor: "pointer", fontSize: 12
                        }}
                      >
                        <span>{emoji}</span>
                        {count > 0 && <span className="tabular-nums" style={{ fontWeight: 600 }}>{count}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* Composer (Pinned at Bottom) */}
        <form onSubmit={send} style={{ display: "flex", flexDirection: "column", gap: "0.5rem", paddingTop: "0.5rem", borderTop: "1px solid var(--outline-variant)" }}>
          {photo && (
            <div style={{ position: "relative", width: "fit-content" }}>
              <img src={photo} alt="Upload preview" style={{ maxHeight: 140, borderRadius: "0.75rem", border: "1px solid var(--outline-variant)" }} />
              <button type="button" onClick={() => setPhoto(null)}
                style={{ position: "absolute", top: 6, right: 6, width: 24, height: 24, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.6)", color: "white", cursor: "pointer" }}>
                ✕
              </button>
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem", borderRadius: "0.75rem", background: "var(--surface-low)", border: "1px solid var(--outline-variant)" }}>
            <label style={{ padding: 6, borderRadius: "0.5rem", cursor: "pointer", color: "var(--on-surface-variant)", display: "flex" }} title="Attach Photo">
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>add_photo_alternate</span>
              <input type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
            </label>
            <input
              type="text"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder={`Message as ${activeAlias}...`}
              style={{ flex: 1, background: "transparent", border: "none", padding: "0.375rem", fontSize: 14, outline: "none", color: "var(--on-surface)" }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: "0.5rem 1rem" }}>
              Send <span className="material-symbols-outlined" style={{ fontSize: 16 }}>send</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
