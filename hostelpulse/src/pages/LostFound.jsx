import React, { useState } from "react";
import { useData } from "../context/DataContext";
import { uploadPhoto } from "../lib/uploadPhoto";

export default function LostFound({ showToast, search = "" }) {
  const { lostFound, addLostFoundItem, claimLostFoundItem } = useData();
  const [type, setType] = useState("Found");
  const [name, setName] = useState("");
  const [loc, setLoc] = useState("");
  const [details, setDetails] = useState("");
  const [photo, setPhoto] = useState(null);

  const q = search.trim().toLowerCase();
  const filtered = lostFound.filter(i => !q || i.name.toLowerCase().includes(q) || (i.loc || "").toLowerCase().includes(q));

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setPhoto(await uploadPhoto(file, "lost-found")); }
    catch (error) { showToast(error.message); }
  };

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addLostFoundItem({
      type,
      name: name.trim(),
      loc: loc.trim() || "Hostel",
      details: details.trim(),
      img: photo,
    });
    setName("");
    setLoc("");
    setDetails("");
    setPhoto(null);
    showToast(`${type} item posted!`);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "1.5rem", alignItems: "start" }}>
      {/* Left: Board */}
      <div>
        <div className="card" style={{ marginBottom: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ width: 40, height: 40, borderRadius: "0.75rem", background: "var(--secondary-container)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="material-symbols-outlined" style={{ color: "var(--secondary-dark)" }}>inventory_2</span>
            </span>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700 }}>Lost & Found</h1>
              <p style={{ fontSize: 13, color: "var(--on-surface-variant)" }}>Post lost or found items with photos so owners can claim them.</p>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--on-surface-variant)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 40, color: "var(--outline)", marginBottom: 8 }}>search</span>
            <p style={{ fontSize: 15, fontWeight: 600 }}>No lost or found items yet</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>Use the form to post a lost or found item with a photo.</p>
          </div>
        ) : (
          <div className="grid-2">
            {filtered.map(item => (
              <div key={item.id} className="card" style={{ padding: 0, overflow: "hidden" }}>
                {item.img && (
                  <div style={{ position: "relative", height: 170 }}>
                    <img src={item.img} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <span className={`badge ${item.type === "Lost" ? "badge-error" : "badge-secondary"}`} style={{ position: "absolute", top: 8, left: 8 }}>
                      {item.type}
                    </span>
                  </div>
                )}
                <div style={{ padding: "1rem" }}>
                  {!item.img && (
                    <span className={`badge ${item.type === "Lost" ? "badge-error" : "badge-secondary"}`} style={{ marginBottom: 6 }}>
                      {item.type}
                    </span>
                  )}
                  <h3 style={{ fontSize: 16, fontWeight: 600 }}>{item.name}</h3>
                  <p style={{ fontSize: 12, color: "var(--on-surface-variant)", marginTop: 2 }}>{item.loc} • {item.time}</p>
                  {item.details && <p style={{ fontSize: 13, color: "var(--on-surface-variant)", marginTop: 6 }}>{item.details}</p>}
                  <button
                    onClick={() => { claimLostFoundItem(item.id); showToast(`Marked as claimed: ${item.name}`); }}
                    disabled={item.claimed}
                    className={`btn ${item.claimed ? "" : "btn-primary"}`}
                    style={{ width: "100%", justifyContent: "center", marginTop: 10, fontSize: 12, ...(item.claimed ? { background: "var(--secondary-container)", color: "var(--secondary-dark)", cursor: "default" } : {}) }}
                  >
                    {item.claimed ? "Claimed / Returned ✓" : (item.type === "Lost" ? "I Found This" : "Claim Item")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Post Lost/Found Item */}
      <div className="card">
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: "1rem" }}>Post Lost / Found Item</h2>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {["Found", "Lost"].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`btn ${type === t ? "btn-primary" : "btn-secondary"}`}
                style={{ flex: 1, justifyContent: "center" }}
              >
                {t}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Item name (e.g. AirPods case, Bottle, ID Card)"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            style={{ padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }}
          />
          <input
            type="text"
            placeholder="Where? (e.g. Mess Hall, 2nd Floor)"
            value={loc}
            onChange={e => setLoc(e.target.value)}
            style={{ padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }}
          />
          <textarea
            placeholder="Any extra details or where to collect..."
            value={details}
            onChange={e => setDetails(e.target.value)}
            rows={2}
            style={{ padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14, resize: "none" }}
          />
          {photo && (
            <div style={{ position: "relative", width: "fit-content" }}>
              <img src={photo} alt="Item preview" style={{ maxHeight: 150, borderRadius: "0.5rem" }} />
              <button type="button" onClick={() => setPhoto(null)} style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,0.6)", color: "white", border: "none", borderRadius: "50%", width: 22, height: 22, cursor: "pointer" }}>✕</button>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
            <label className="btn btn-secondary" style={{ fontSize: 12, cursor: "pointer" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add_a_photo</span>
              {photo ? "Change Photo" : "Upload Photo"}
              <input type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
            </label>
            <button type="submit" className="btn btn-primary">Post Item</button>
          </div>
        </form>
      </div>
    </div>
  );
}
