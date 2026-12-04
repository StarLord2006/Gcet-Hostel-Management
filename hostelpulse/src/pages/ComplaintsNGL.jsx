import React, { useState, useMemo } from "react";
import { useData } from "../context/DataContext";
import { uploadPhoto } from "../lib/uploadPhoto";

const CATEGORIES = ["all", "mess", "cleanliness", "maintenance", "hostel-staff", "safety", "suggestions"];
const CAT_LABELS = { all: "All", mess: "Mess", cleanliness: "Cleanliness", maintenance: "Maintenance", "hostel-staff": "Hostel Staff", safety: "Safety", suggestions: "Suggestions" };

export default function ComplaintsNGL({ showToast, search = "" }) {
  const { complaints, voteComplaint, addComplaint, myVotes } = useData();
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("upvoted");
  const [formCat, setFormCat] = useState("mess");
  const [formTitle, setFormTitle] = useState("");
  const [formBody, setFormBody] = useState("");
  const [formLoc, setFormLoc] = useState("");
  const [formPhoto, setFormPhoto] = useState(null);

  const q = search.trim().toLowerCase();

  const filtered = complaints
    .filter(c => (filter === "all" || c.category === filter) && (!q || c.title.toLowerCase().includes(q) || c.body.toLowerCase().includes(q) || (c.location || "").toLowerCase().includes(q)))
    .sort((a, b) => (sort === "upvoted" ? b.votes - a.votes : 0));

  const topCategories = useMemo(() => {
    const counts = {};
    complaints.forEach(c => { counts[c.category] = (counts[c.category] || 0) + 1; });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [complaints]);

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setFormPhoto(await uploadPhoto(file, "complaints")); }
    catch (error) { showToast(error.message); }
  };

  const submitComplaint = (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    addComplaint({
      category: formCat,
      title: formTitle.trim(),
      body: formBody.trim(),
      location: formLoc.trim() || "Hostel",
      photo: formPhoto,
    });
    setFormTitle("");
    setFormBody("");
    setFormLoc("");
    setFormPhoto(null);
    showToast("Complaint posted anonymously! ✓");
  };

  const focusForm = () => {
    const el = document.getElementById("complaint-title-input");
    if (el) { el.focus(); el.scrollIntoView({ behavior: "smooth", block: "center" }); }
  };

  return (
    <div>
      {/* Filter bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "0.75rem" }}>
        <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)}
              style={{
                padding: "0.375rem 0.75rem", borderRadius: 999, border: "none", cursor: "pointer",
                background: filter === cat ? "var(--primary)" : "var(--card)", color: filter === cat ? "white" : "var(--on-surface-variant)",
                fontWeight: 600, fontSize: 13, transition: "all 0.15s", boxShadow: filter === cat ? "0 2px 8px rgba(37,99,235,0.3)" : "none"
              }}>
              {CAT_LABELS[cat]}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <select value={sort} onChange={e => setSort(e.target.value)}
            style={{ padding: "0.375rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--card)", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            <option value="upvoted">Most Upvoted</option>
            <option value="newest">Newest</option>
          </select>
          <button className="btn btn-primary" onClick={focusForm}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
            Report Issue
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "1.5rem", alignItems: "start" }}>
        {/* Feed */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {filtered.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--on-surface-variant)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 40, color: "var(--outline)", marginBottom: 8 }}>inbox</span>
              <p style={{ fontSize: 15, fontWeight: 600 }}>No complaints yet</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Report an issue or post a suggestion anonymously using the form.</p>
            </div>
          ) : (
            filtered.map(c => (
              <div key={c.id} className="card" style={{ display: "flex", gap: "0.75rem", padding: "1.25rem" }}>
                <div className="vote-col">
                  <button className={myVotes[c.id] === 1 ? "voted" : ""} onClick={() => { voteComplaint(c.id, 1); showToast("Upvoted!"); }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>keyboard_arrow_up</span>
                  </button>
                  <span className="count tabular-nums">{c.votes}</span>
                  <button className={myVotes[c.id] === -1 ? "voted" : ""} onClick={() => { voteComplaint(c.id, -1); showToast("Downvoted"); }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>keyboard_arrow_down</span>
                  </button>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.375rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <span className={`badge badge-${c.category === "mess" ? "tertiary" : "primary"}`}>
                        {CAT_LABELS[c.category] || c.category}
                      </span>
                      <span style={{ fontSize: 12, color: "var(--on-surface-variant)" }}>{c.location}</span>
                    </div>
                    <span style={{ fontSize: 12, color: "var(--on-surface-variant)" }}>{c.time}</span>
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 4 }}>{c.title}</h3>
                  {c.body && <p style={{ fontSize: 14, color: "var(--on-surface-variant)", lineHeight: 1.5 }}>{c.body}</p>}
                  {c.photo && (
                    <img src={c.photo} alt="Issue proof" style={{ maxWidth: "100%", maxHeight: 240, borderRadius: "0.5rem", marginTop: 8 }} />
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Most Reported Categories (only from real complaints) */}
          <div className="card">
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--on-surface-variant)", textTransform: "uppercase", letterSpacing: "0.03em" }}>Live Summary</span>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: "0.75rem" }}>Most Reported Categories</h3>
            {topCategories.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--on-surface-variant)" }}>No reports yet.</p>
            ) : (
              topCategories.map(([cat, count], i) => (
                <div key={cat} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{i + 1}. {CAT_LABELS[cat] || cat}</span>
                  <span className="tabular-nums badge badge-primary">{count}</span>
                </div>
              ))
            )}
          </div>

          {/* Submit Complaint */}
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <span style={{ padding: 8, borderRadius: "0.5rem", background: "var(--primary-light)" }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20, color: "var(--primary-dark)" }}>visibility_off</span>
              </span>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 600 }}>Report Issue Anonymously</h3>
                <p style={{ fontSize: 12, color: "var(--on-surface-variant)" }}>100% identity-masked</p>
              </div>
            </div>
            <form onSubmit={submitComplaint} style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <select value={formCat} onChange={e => setFormCat(e.target.value)}
                style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }}>
                {CATEGORIES.filter(c => c !== "all").map(c => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
              </select>
              <input id="complaint-title-input" type="text" placeholder="Issue title..." value={formTitle} onChange={e => setFormTitle(e.target.value)} required
                style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }} />
              <input type="text" placeholder="Room / Floor (e.g. Room 204)" value={formLoc} onChange={e => setFormLoc(e.target.value)}
                style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }} />
              <textarea placeholder="Describe the issue or suggestion..." value={formBody} onChange={e => setFormBody(e.target.value)} rows={3}
                style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14, resize: "none" }} />
              {formPhoto && (
                <div style={{ position: "relative", width: "fit-content" }}>
                  <img src={formPhoto} alt="Preview" style={{ maxHeight: 120, borderRadius: "0.5rem" }} />
                  <button type="button" onClick={() => setFormPhoto(null)} style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,0.6)", color: "white", border: "none", borderRadius: "50%", width: 22, height: 22, cursor: "pointer" }}>✕</button>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                <label className="btn btn-secondary" style={{ fontSize: 12, cursor: "pointer" }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add_a_photo</span>
                  Attach Photo
                  <input type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
                </label>
                <button type="submit" className="btn btn-primary">Post Anonymously</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
