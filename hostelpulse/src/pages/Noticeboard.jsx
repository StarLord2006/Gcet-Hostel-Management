import React, { useState } from "react";
import { useData } from "../context/DataContext";
import { uploadPhoto } from "../lib/uploadPhoto";

export default function Noticeboard({ showToast, search = "" }) {
  const { notices, addNotice } = useData();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("Secret Inspection");
  const [photo, setPhoto] = useState(null);

  const q = search.trim().toLowerCase();
  const filtered = notices.filter(n => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q) || n.tag.toLowerCase().includes(q));

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setPhoto(await uploadPhoto(file, "notices")); }
    catch (error) { showToast(error.message); }
  };

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    addNotice({
      title: title.trim() || tag,
      body: body.trim(),
      tag,
      photo,
    });
    setTitle("");
    setBody("");
    setPhoto(null);
    showToast("Posted to Noticeboard!");
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "1.5rem", alignItems: "start" }}>
      {/* Left: Noticeboard Feed */}
      <div>
        <div className="card" style={{ marginBottom: "1rem", background: "rgba(37,99,235,0.06)", borderColor: "var(--primary-light)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ width: 40, height: 40, borderRadius: "0.75rem", background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span className="material-symbols-outlined" style={{ color: "var(--primary-dark)" }}>campaign</span>
            </span>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700 }}>Noticeboard</h1>
              <p style={{ fontSize: 13, color: "var(--on-surface-variant)", marginTop: 2 }}>
                Whenever there is an inspection, or updates like whether the gym is open or closed, please inform everyone here.
              </p>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--on-surface-variant)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 40, color: "var(--outline)", marginBottom: 8 }}>notifications_none</span>
            <p style={{ fontSize: 15, fontWeight: 600 }}>No notices posted yet</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>Anyone can post secret inspection alerts or important hostel updates here.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {filtered.map(n => (
              <div key={n.id} className="card" style={{ padding: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span className={`badge ${n.tag === "Secret Inspection" ? "badge-error" : "badge-primary"}`}>{n.tag}</span>
                  <span style={{ fontSize: 12, color: "var(--on-surface-variant)" }}>{n.time}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{n.title}</h3>
                {n.body && <p style={{ fontSize: 14, color: "var(--on-surface-variant)", lineHeight: 1.5 }}>{n.body}</p>}
                {n.photo && (
                  <img src={n.photo} alt="Notice attachment" style={{ maxWidth: "100%", maxHeight: 260, borderRadius: "0.5rem", marginTop: 8 }} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Post a Notice */}
      <div className="card">
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Post on Noticeboard</h2>
        <p style={{ fontSize: 12, color: "var(--on-surface-variant)", marginBottom: "1rem" }}>
          Open for all hostelites — share secret inspection info or important alerts.
        </p>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <select value={tag} onChange={e => setTag(e.target.value)}
            style={{ padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }}>
            <option value="Secret Inspection">Secret Inspection</option>
            <option value="Gym Open / Closed">Gym Open / Closed</option>
            <option value="Important">Important</option>
            <option value="Water / Power">Water / Power</option>
            <option value="General">General</option>
          </select>
          <input
            type="text"
            placeholder="Title (e.g. Inspection on 3rd floor, Gym closed today)"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            style={{ padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }}
          />
          <textarea
            placeholder="Details..."
            value={body}
            onChange={e => setBody(e.target.value)}
            rows={3}
            style={{ padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14, resize: "none" }}
          />
          {photo && (
            <div style={{ position: "relative", width: "fit-content" }}>
              <img src={photo} alt="Preview" style={{ maxHeight: 140, borderRadius: "0.5rem" }} />
              <button type="button" onClick={() => setPhoto(null)} style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,0.6)", color: "white", border: "none", borderRadius: "50%", width: 22, height: 22, cursor: "pointer" }}>✕</button>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
            <label className="btn btn-secondary" style={{ fontSize: 12, cursor: "pointer" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add_a_photo</span>
              Attach Photo
              <input type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
            </label>
            <button type="submit" className="btn btn-primary">Post Notice</button>
          </div>
        </form>
      </div>
    </div>
  );
}
