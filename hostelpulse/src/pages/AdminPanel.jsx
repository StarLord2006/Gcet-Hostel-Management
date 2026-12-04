import React, { useState, useEffect } from "react";
import { useData } from "../context/DataContext";
import { DAYS, DAY_LABELS } from "../data/menuData";
import { parseMenuOcr } from "../lib/parseMenuOcr";
import { extractMenuWithGemini } from "../lib/geminiMenuOcr";
import { preprocessImageForOcr } from "../lib/preprocessOcr";
import { checkImageSafety } from "../lib/checkImageSafety";
import { supabase } from "../lib/supabase";

const LOCAL_ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || "admin123";

const TABS = [
  { id: "menu", label: "Mess Menu", icon: "restaurant" },
  { id: "ngl", label: "NGL Chat", icon: "forum" },
  { id: "complaints", label: "Complaints", icon: "report" },
  { id: "notices", label: "Noticeboard", icon: "campaign" },
  { id: "lostfound", label: "Lost & Found", icon: "inventory_2" },
  { id: "community", label: "Suggestions & Reviews", icon: "rate_review" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const MEALS = ["breakfast", "lunch", "snacks", "dinner"];

export default function AdminPanel({ showToast }) {
  const {
    isCloudEnabled,
    weeklyMenu,
    allDishes,
    dishStats,
    accessCode,
    nglMessages,
    complaints,
    notices,
    lostFound,
    dishSuggestions,
    appReviews,
    appUpvoteCount,
    addMenuDish,
    updateMenuDish,
    deleteMenuDish,
    resetMenuToDefault,
    replaceWeeklyMenu,
    deleteNglMessage,
    removeNglPhoto,
    updateComplaintStatus,
    deleteComplaint,
    removeComplaintPhoto,
    addNotice,
    deleteNotice,
    removeNoticePhoto,
    deleteLostFoundItem,
    removeLostFoundPhoto,
    removeDishPhoto,
    toggleLostFoundClaim,
    deleteDishSuggestion,
    deleteAppReview,
    updateAccessCode,
  } = useData();

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [authErr, setAuthErr] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
      setAuthLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const [unlockedLocal, setUnlockedLocal] = useState(() => !supabase && sessionStorage.getItem("hp_admin_ok") === "1");
  const isAuthenticated = supabase ? Boolean(user) : unlockedLocal;

  const [tab, setTab] = useState("menu");
  const [selDay, setSelDay] = useState("monday");
  const [selMeal, setSelMeal] = useState("lunch");
  const [newDishName, setNewDishName] = useState("");
  const [editingDishId, setEditingDishId] = useState(null);
  const [editingDishName, setEditingDishName] = useState("");

  const [newNoticeTitle, setNewNoticeTitle] = useState("");
  const [newNoticeBody, setNewNoticeBody] = useState("");
  const [newNoticeTag, setNewNoticeTag] = useState("Important");

  const [newCode, setNewCode] = useState(accessCode);
  const [ocrStatus, setOcrStatus] = useState("");
  const [ocrText, setOcrText] = useState("");

  const handleMenuPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setOcrStatus("Checking image safety...");
      await checkImageSafety(file);

      // Use Gemini Vision if VITE_GEMINI_API_KEY is configured (~99% accurate)
      if (import.meta.env.VITE_GEMINI_API_KEY) {
        setOcrStatus("Scanning menu with AI Vision...");
        const aiRes = await extractMenuWithGemini(file);
        if (aiRes && aiRes.extractedCount > 0) {
          await replaceWeeklyMenu(aiRes.menu);
          setOcrStatus(`AI extracted & updated ${aiRes.extractedCount} dishes accurately!`);
          showToast(`Menu auto-updated (${aiRes.extractedCount} dishes)!`);
          return;
        }
      }

      setOcrStatus("Enhancing & scanning menu text (0%)...");
      const processedBlob = await preprocessImageForOcr(file);
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m) => {
          if (m.status === "recognizing text") {
            setOcrStatus(`Scanning menu text (${Math.round(m.progress * 100)}%)...`);
          }
        },
      });
      const { data } = await worker.recognize(processedBlob, {}, { blocks: true });
      await worker.terminate();
      setOcrText(data.text || "");
      const { menu: updatedMenu, extractedCount } = parseMenuOcr(data, weeklyMenu);
      await replaceWeeklyMenu(updatedMenu);
      setOcrStatus(extractedCount > 0 ? `Auto-updated ${extractedCount} dishes from photo!` : "Scanned photo, but no day/dish names matched clearly. You can review text below.");
      showToast(extractedCount > 0 ? `Menu auto-updated (${extractedCount} dishes)!` : "OCR finished — check extracted text");
    } catch (err) {
      setOcrStatus(err.message || "Failed to scan menu.");
      showToast(err.message || "Failed to scan menu");
    }
  };

  const handleCloudLogin = async (e) => {
    e.preventDefault();
    setAuthErr("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setAuthErr(error.message);
    } else {
      showToast("Signed in as Admin");
    }
  };

  const handleLocalUnlock = (e) => {
    e.preventDefault();
    if (pin.trim() === LOCAL_ADMIN_PIN) {
      sessionStorage.setItem("hp_admin_ok", "1");
      setUnlockedLocal(true);
      showToast("Admin mode unlocked");
    } else {
      setAuthErr("Incorrect PIN");
    }
  };

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    sessionStorage.removeItem("hp_admin_ok");
    setUnlockedLocal(false);
    setPin("");
  };

  if (authLoading) {
    return <div className="card" style={{ maxWidth: 420, margin: "3rem auto", textAlign: "center" }}>Checking admin session...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div style={{ maxWidth: 420, margin: "3rem auto" }}>
        <div className="card" style={{ textAlign: "center", padding: "2rem" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 44, color: "var(--primary)" }}>shield_lock</span>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginTop: "0.75rem" }}>Owner Admin Portal</h1>
          <p style={{ fontSize: 13, color: "var(--on-surface-variant)", marginTop: 4, marginBottom: "1.25rem" }}>
            {supabase
              ? "Sign in with your Supabase Admin email & password."
              : "Local mode: Enter Admin PIN."}
          </p>
          {supabase ? (
            <form onSubmit={handleCloudLogin} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Admin Email"
                required
                autoFocus
                style={{ padding: "0.625rem 0.875rem", borderRadius: "0.5rem", fontSize: 14, border: "1px solid var(--outline-variant)", background: "var(--surface-low)", color: "var(--on-surface)" }}
              />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                required
                style={{ padding: "0.625rem 0.875rem", borderRadius: "0.5rem", fontSize: 14, border: "1px solid var(--outline-variant)", background: "var(--surface-low)", color: "var(--on-surface)" }}
              />
              <button type="submit" className="btn btn-primary" style={{ justifyContent: "center" }}>
                Sign In Securely
              </button>
            </form>
          ) : (
            <form onSubmit={handleLocalUnlock} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <input
                type="password"
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="Admin PIN"
                autoFocus
                style={{ padding: "0.625rem 0.875rem", borderRadius: "0.5rem", textAlign: "center", fontSize: 16, border: "1px solid var(--outline-variant)", background: "var(--surface-low)" }}
              />
              <button type="submit" className="btn btn-primary" style={{ justifyContent: "center" }}>
                Unlock Admin Controls
              </button>
            </form>
          )}
          {authErr && <p style={{ color: "var(--error)", fontSize: 12, marginTop: 8 }}>{authErr}</p>}
        </div>
      </div>
    );
  }

  const currentDishes = weeklyMenu[selDay]?.[selMeal] || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Header */}
      <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", padding: "1rem 1.25rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 28, color: "var(--primary)" }}>admin_panel_settings</span>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700 }}>Admin Control Center</h1>
            <p style={{ fontSize: 12, color: "var(--on-surface-variant)" }}>
              Full control over Boys Hostel 1 • {user?.email || (isCloudEnabled ? "Supabase Cloud" : "Local")}
            </p>
          </div>
        </div>
        <button
          className="btn btn-secondary"
          onClick={handleSignOut}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>lock</span>
          Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`btn ${tab === t.id ? "btn-primary" : "btn-secondary"}`}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MENU MANAGER */}
      {tab === "menu" && (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ padding: "1rem", borderRadius: "0.75rem", background: "rgba(37,99,235,0.06)", border: "1px dashed var(--primary)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                  <span className="material-symbols-outlined" style={{ color: "var(--primary)", fontSize: 20 }}>document_scanner</span>
                  Auto-Update Menu from Photo (OCR)
                </h3>
                <p style={{ fontSize: 12, color: "var(--on-surface-variant)", marginTop: 2 }}>
                  Upload the weekly/monthly mess menu photo — dishes will be extracted & updated automatically!
                </p>
              </div>
              <label className="btn btn-primary" style={{ cursor: "pointer" }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>upload_file</span>
                Upload Menu Photo
                <input type="file" accept="image/*" onChange={handleMenuPhotoUpload} style={{ display: "none" }} />
              </label>
            </div>
            {ocrStatus && <p style={{ fontSize: 12, fontWeight: 600, color: "var(--primary-dark)", marginTop: 8 }}>{ocrStatus}</p>}
            {ocrText && (
              <details style={{ marginTop: 8 }}>
                <summary style={{ fontSize: 12, cursor: "pointer", color: "var(--on-surface-variant)" }}>View raw extracted OCR text</summary>
                <pre style={{ fontSize: 11, whiteSpace: "pre-wrap", background: "var(--card)", padding: 8, borderRadius: 6, marginTop: 4, maxHeight: 140, overflowY: "auto" }}>{ocrText}</pre>
              </details>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <h2 style={{ fontSize: 18, fontWeight: 600 }}>Edit Weekly Mess Menu</h2>
            <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => { resetMenuToDefault(); showToast("Menu reset to default"); }}>
              Reset Default Menu
            </button>
          </div>

          <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
            {DAYS.map(d => (
              <button key={d} onClick={() => setSelDay(d)} className={`btn ${selDay === d ? "btn-primary" : "btn-secondary"}`} style={{ fontSize: 12, padding: "0.375rem 0.75rem" }}>
                {DAY_LABELS[d]}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
            {MEALS.map(m => (
              <button key={m} onClick={() => setSelMeal(m)} className={`btn ${selMeal === m ? "btn-primary" : "btn-secondary"}`} style={{ fontSize: 12, padding: "0.375rem 0.75rem" }}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newDishName.trim()) return;
              addMenuDish(selDay, selMeal, newDishName);
              setNewDishName("");
              showToast("Dish added to menu!");
            }}
            style={{ display: "flex", gap: "0.5rem" }}
          >
            <input
              type="text"
              value={newDishName}
              onChange={e => setNewDishName(e.target.value)}
              placeholder={`Add new dish to ${DAY_LABELS[selDay]} ${selMeal}...`}
              style={{ flex: 1, padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }}
            />
            <button type="submit" className="btn btn-primary">Add Dish</button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {currentDishes.map(d => (
              <div key={d.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.625rem 0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)" }}>
                {editingDishId === d.id ? (
                  <input
                    type="text"
                    value={editingDishName}
                    onChange={e => setEditingDishName(e.target.value)}
                    style={{ flex: 1, padding: "0.25rem 0.5rem", borderRadius: "0.375rem", border: "1px solid var(--primary)", fontSize: 14 }}
                  />
                ) : (
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{d.name}</span>
                )}
                <div style={{ display: "flex", gap: "0.375rem" }}>
                  {editingDishId === d.id ? (
                    <button className="btn btn-primary" style={{ padding: "0.25rem 0.625rem", fontSize: 12 }} onClick={() => {
                      if (editingDishName.trim()) updateMenuDish(selDay, selMeal, d.id, editingDishName);
                      setEditingDishId(null);
                      showToast("Dish updated");
                    }}>Save</button>
                  ) : (
                    <button className="btn btn-secondary" style={{ padding: "0.25rem 0.625rem", fontSize: 12 }} onClick={() => {
                      setEditingDishId(d.id);
                      setEditingDishName(d.name);
                    }}>Edit</button>
                  )}
                  <button className="btn btn-secondary" style={{ padding: "0.25rem 0.625rem", fontSize: 12, color: "var(--error)" }} onClick={() => {
                    deleteMenuDish(selDay, selMeal, d.id);
                    showToast("Dish removed");
                  }}>Delete</button>
                </div>
              </div>
            ))}
            {currentDishes.length === 0 && <p style={{ fontSize: 13, color: "var(--on-surface-variant)" }}>No dishes in this meal slot.</p>}
          </div>

          {/* Attached Dish Photos */}
          {(() => {
            const withPhotos = allDishes.filter(d => dishStats[d.id]?.photo);
            if (withPhotos.length === 0) return null;
            return (
              <div style={{ marginTop: "0.5rem", paddingTop: "0.75rem", borderTop: "1px solid var(--outline-variant)" }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: "0.5rem" }}>Attached Dish Photos ({withPhotos.length})</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {withPhotos.map(d => (
                    <div key={d.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <img src={dishStats[d.id].photo} alt={d.name} style={{ width: 44, height: 44, borderRadius: 6, objectFit: "cover" }} />
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{d.name} ({DAY_LABELS[d.day]})</span>
                      </div>
                      <button className="btn btn-secondary" style={{ fontSize: 12, color: "var(--error)" }} onClick={() => { removeDishPhoto(d.id); showToast("Dish photo removed"); }}>
                        Remove Photo
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 2: NGL CHAT MODERATION */}
      {tab === "ngl" && (
        <div className="card">
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: "1rem" }}>Moderate NGL Chat ({nglMessages.length})</h2>
          {nglMessages.length === 0 ? <p style={{ fontSize: 13, color: "var(--on-surface-variant)" }}>No NGL messages.</p> : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {nglMessages.map(m => (
                <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", padding: "0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0, flex: 1 }}>
                    {m.photo && <img src={m.photo} alt="NGL" style={{ width: 48, height: 48, borderRadius: 6, objectFit: "cover", flexShrink: 0 }} />}
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: 13 }}>{m.alias}</strong> <span style={{ fontSize: 11, color: "var(--on-surface-variant)" }}>• {m.time}</span>
                      <p style={{ fontSize: 13, marginTop: 2 }}>{m.text || "(Photo)"}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.375rem" }}>
                    {m.photo && (
                      <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => { removeNglPhoto(m.id); showToast("Photo removed"); }}>
                        Remove Photo
                      </button>
                    )}
                    <button className="btn btn-secondary" style={{ fontSize: 12, color: "var(--error)" }} onClick={() => { deleteNglMessage(m.id); showToast("Message deleted"); }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: COMPLAINTS */}
      {tab === "complaints" && (
        <div className="card">
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: "1rem" }}>Manage Complaints ({complaints.length})</h2>
          {complaints.length === 0 ? <p style={{ fontSize: 13, color: "var(--on-surface-variant)" }}>No complaints yet.</p> : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {complaints.map(c => (
                <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", padding: "0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flex: 1, minWidth: 200 }}>
                    {c.photo && <img src={c.photo} alt="Complaint" style={{ width: 48, height: 48, borderRadius: 6, objectFit: "cover", flexShrink: 0 }} />}
                    <div>
                      <span className="badge badge-primary">{c.category}</span> <span style={{ fontSize: 12, color: "var(--on-surface-variant)" }}>{c.location}</span>
                      <p style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{c.title}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                    <select value={c.status || "seen"} onChange={e => { updateComplaintStatus(c.id, e.target.value); showToast("Status updated"); }}
                      style={{ padding: "0.375rem 0.5rem", borderRadius: "0.375rem", border: "1px solid var(--outline-variant)", fontSize: 12 }}>
                      <option value="seen">Seen</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    {c.photo && (
                      <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => { removeComplaintPhoto(c.id); showToast("Photo removed"); }}>
                        Remove Photo
                      </button>
                    )}
                    <button className="btn btn-secondary" style={{ fontSize: 12, color: "var(--error)" }} onClick={() => { deleteComplaint(c.id); showToast("Complaint deleted"); }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: NOTICEBOARD */}
      {tab === "notices" && (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>Manage Noticeboard ({notices.length})</h2>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!newNoticeTitle.trim()) return;
            addNotice({ tag: newNoticeTag, title: newNoticeTitle.trim(), body: newNoticeBody.trim() });
            setNewNoticeTitle(""); setNewNoticeBody("");
            showToast("Official notice posted");
          }} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <select value={newNoticeTag} onChange={e => setNewNoticeTag(e.target.value)} style={{ padding: "0.5rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", fontSize: 13 }}>
              <option value="Important">Important</option>
              <option value="Secret Inspection">Secret Inspection</option>
              <option value="Gym Open / Closed">Gym Open / Closed</option>
            </select>
            <input type="text" placeholder="Notice title..." value={newNoticeTitle} onChange={e => setNewNoticeTitle(e.target.value)}
              style={{ flex: 1, minWidth: 180, padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", fontSize: 14 }} />
            <input type="text" placeholder="Details (optional)..." value={newNoticeBody} onChange={e => setNewNoticeBody(e.target.value)}
              style={{ flex: 1, minWidth: 180, padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", fontSize: 14 }} />
            <button type="submit" className="btn btn-primary">Post</button>
          </form>
          {notices.map(n => (
            <div key={n.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", padding: "0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                {n.photo && <img src={n.photo} alt="Notice" style={{ width: 48, height: 48, borderRadius: 6, objectFit: "cover" }} />}
                <div>
                  <span className="badge badge-primary">{n.tag}</span>
                  <p style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{n.title}</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.375rem" }}>
                {n.photo && (
                  <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => { removeNoticePhoto(n.id); showToast("Photo removed"); }}>
                    Remove Photo
                  </button>
                )}
                <button className="btn btn-secondary" style={{ fontSize: 12, color: "var(--error)" }} onClick={() => { deleteNotice(n.id); showToast("Notice deleted"); }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: LOST & FOUND */}
      {tab === "lostfound" && (
        <div className="card">
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: "1rem" }}>Manage Lost & Found ({lostFound.length})</h2>
          {lostFound.length === 0 ? <p style={{ fontSize: 13, color: "var(--on-surface-variant)" }}>No items.</p> : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {lostFound.map(i => (
                <div key={i.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", padding: "0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    {i.img && <img src={i.img} alt={i.name} style={{ width: 48, height: 48, borderRadius: 6, objectFit: "cover" }} />}
                    <div>
                      <span className={`badge ${i.type === "Lost" ? "badge-error" : "badge-secondary"}`}>{i.type}</span>{" "}
                      <strong style={{ fontSize: 14 }}>{i.name}</strong> <span style={{ fontSize: 12, color: "var(--on-surface-variant)" }}>• {i.loc}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {i.img && (
                      <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => { removeLostFoundPhoto(i.id); showToast("Photo removed"); }}>
                        Remove Photo
                      </button>
                    )}
                    <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => { toggleLostFoundClaim(i.id); showToast("Claim status toggled"); }}>
                      {i.claimed ? "Mark Unclaimed" : "Mark Claimed"}
                    </button>
                    <button className="btn btn-secondary" style={{ fontSize: 12, color: "var(--error)" }} onClick={() => { deleteLostFoundItem(i.id); showToast("Item deleted"); }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: SUGGESTIONS & REVIEWS */}
      {tab === "community" && (
        <div className="grid-2">
          <div className="card">
            <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: "0.75rem" }}>Dish Suggestions ({dishSuggestions.length})</h2>
            {dishSuggestions.map(s => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)", marginBottom: 6 }}>
                <span style={{ fontSize: 14 }}>{s.name} ({s.votes} votes)</span>
                <button className="btn btn-secondary" style={{ fontSize: 12, color: "var(--error)" }} onClick={() => { deleteDishSuggestion(s.id); showToast("Suggestion removed"); }}>Delete</button>
              </div>
            ))}
            {dishSuggestions.length === 0 && <p style={{ fontSize: 13, color: "var(--on-surface-variant)" }}>No suggestions.</p>}
          </div>

          <div className="card">
            <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: "0.75rem" }}>App Reviews ({appReviews.length}) • {appUpvoteCount} App Upvotes</h2>
            {appReviews.map(r => (
              <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)", marginBottom: 6 }}>
                <div>
                  <span style={{ color: "var(--tertiary)", fontSize: 12 }}>{"★".repeat(r.rating)}</span>
                  <p style={{ fontSize: 13 }}>{r.text}</p>
                </div>
                <button className="btn btn-secondary" style={{ fontSize: 12, color: "var(--error)" }} onClick={() => { deleteAppReview(r.id); showToast("Review removed"); }}>Delete</button>
              </div>
            ))}
            {appReviews.length === 0 && <p style={{ fontSize: 13, color: "var(--on-surface-variant)" }}>No reviews.</p>}
          </div>
        </div>
      )}

      {/* TAB 7: SETTINGS */}
      {tab === "settings" && (
        <div className="card" style={{ maxWidth: 480 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Hostel Access Code</h2>
          <p style={{ fontSize: 12, color: "var(--on-surface-variant)", marginBottom: "1rem" }}>
            Students must enter this code on the login gate to access Boys Hostel 1.
          </p>
          <form onSubmit={(e) => {
            e.preventDefault();
            updateAccessCode(newCode);
            showToast(`Access code updated to "${newCode.trim()}"`);
          }} style={{ display: "flex", gap: "0.5rem" }}>
            <input
              type="text"
              value={newCode}
              onChange={e => setNewCode(e.target.value)}
              style={{ flex: 1, padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }}
            />
            <button type="submit" className="btn btn-primary">Save Code</button>
          </form>
        </div>
      )}
    </div>
  );
}
