import React, { useState, useMemo } from "react";
import { useData } from "../context/DataContext";
import { DAYS, DAY_LABELS, getTodayKey, getCurrentMealKey } from "../data/menuData";
import { uploadPhoto } from "../lib/uploadPhoto";

const TAGS = ["Too oily", "Too salty", "Undercooked", "Great!"];
const MEALS = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "snacks", label: "Evening Snacks" },
  { id: "dinner", label: "Dinner" },
];

function StarRating({ rating, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-rating">
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--on-surface-variant)", marginRight: 4 }}>Your rating:</span>
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} className={`star-btn ${s <= (hover || rating) ? "active" : ""}`} onClick={() => onRate(s)} onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(0)}>
          <span className="material-symbols-outlined">star</span>
        </button>
      ))}
    </div>
  );
}

function DishCard({ dish, stats, onRate, onToggleTag, onAttachPhoto }) {
  const avg = stats?.count > 0 ? (stats.sum / stats.count).toFixed(1) : null;
  const userRating = stats?.userRating || 0;
  const userTags = stats?.tags || [];
  const photo = stats?.photo || null;

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await uploadPhoto(file, "dishes");
      onAttachPhoto(dish.id, dataUrl, dish.name);
    } catch (error) { showToast(error.message); }
  };

  return (
    <div className="card" style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", alignItems: "center" }}>
      {photo && (
        <img src={photo} alt={dish.name} style={{ width: 112, height: 112, borderRadius: "0.75rem", objectFit: "cover", flexShrink: 0 }} />
      )}
      <div style={{ flex: 1, minWidth: 220, display: "flex", flexDirection: "column", gap: "0.625rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
          <div>
            <span className="badge badge-primary" style={{ marginBottom: 4 }}>{DAY_LABELS[dish.day]} • {dish.meal}</span>
            <h3 style={{ fontSize: 17, fontWeight: 600 }}>{dish.name}</h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 999, background: avg ? (Number(avg) >= 3.5 ? "var(--primary-light)" : "var(--error-container)") : "var(--surface-low)" }}>
            <span className="material-symbols-outlined filled" style={{ fontSize: 16, color: avg ? (Number(avg) >= 3.5 ? "var(--primary)" : "var(--error)") : "var(--outline)" }}>star</span>
            <span className="tabular-nums" style={{ fontSize: 14, fontWeight: 600 }}>{avg ?? "—"}</span>
            <span style={{ fontSize: 11, color: "var(--on-surface-variant)" }}>({stats?.count || 0})</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
          <StarRating rating={userRating} onRate={(s) => onRate(dish.id, s, dish.name)} />
          <label className="btn btn-secondary" style={{ fontSize: 12, cursor: "pointer" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add_a_photo</span>
            {photo ? "Change Photo" : "Attach Photo"}
            <input type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
          </label>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
          {TAGS.map(tag => {
            const sel = userTags.includes(tag);
            const isPositive = tag === "Great!";
            return (
              <button key={tag} className={`tag-chip ${sel ? (isPositive ? "selected" : "selected-neg") : ""}`} onClick={() => onToggleTag(dish.id, tag)}>
                {tag}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function MessRatings({ showToast, search = "" }) {
  const {
    weeklyMenu, allDishes, dishStats, rateDish, toggleDishTag, attachDishPhoto,
    dishSuggestions, addDishSuggestion, voteDishSuggestion, mySuggestionVotes,
  } = useData();

  const todayKey = getTodayKey();
  const currentMealKey = getCurrentMealKey();
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [activeMeal, setActiveMeal] = useState(currentMealKey);
  const [suggestionInput, setSuggestionInput] = useState("");

  const q = search.trim().toLowerCase();

  // If searching, search across ALL days so background dishes can be rated directly too
  const visibleDishes = useMemo(() => {
    if (q) {
      return allDishes.filter(d => d.name.toLowerCase().includes(q) || DAY_LABELS[d.day].toLowerCase().includes(q));
    }
    return weeklyMenu[selectedDay]?.[activeMeal] || [];
  }, [q, allDishes, weeklyMenu, selectedDay, activeMeal]);

  // Dynamic Wall of Fame (highest rated) & Needs Review (lowest rated)
  const { bestDish, worstDish } = useMemo(() => {
    const rated = allDishes
      .map(d => {
        const st = dishStats[d.id];
        if (!st || st.count === 0) return null;
        return { ...d, avg: st.sum / st.count, count: st.count };
      })
      .filter(Boolean);

    if (rated.length === 0) return { bestDish: null, worstDish: null };
    rated.sort((a, b) => b.avg - a.avg || b.count - a.count);
    const best = rated[0];
    const worst = rated.length > 1 ? rated[rated.length - 1] : null;
    return { bestDish: best, worstDish: worst };
  }, [allDishes, dishStats]);

  const submitSuggestion = (e) => {
    e.preventDefault();
    if (!suggestionInput.trim()) return;
    addDishSuggestion(suggestionInput.trim());
    setSuggestionInput("");
    showToast("Dish suggestion added!");
  };

  return (
    <div>
      {/* Day Selector Bar */}
      <div className="card" style={{ marginBottom: "1.5rem", padding: "1rem 1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <span className="badge badge-primary">NOVEMBER MENU • GALGOTIAS</span>
            <h2 style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>
              {selectedDay === todayKey ? `Today's Menu (${DAY_LABELS[todayKey]})` : `${DAY_LABELS[selectedDay]}'s Menu`}
            </h2>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
            {DAYS.map(day => {
              const isToday = day === todayKey;
              const isSelected = day === selectedDay;
              return (
                <button key={day} onClick={() => setSelectedDay(day)}
                  style={{
                    padding: "0.375rem 0.75rem", borderRadius: 999, border: "none", cursor: "pointer",
                    background: isSelected ? "var(--primary)" : "var(--surface-low)",
                    color: isSelected ? "white" : "var(--on-surface-variant)",
                    fontWeight: 600, fontSize: 12, transition: "all 0.15s"
                  }}>
                  {DAY_LABELS[day].slice(0, 3)}{isToday ? " (Today)" : ""}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "1.5rem", alignItems: "start" }}>
        {/* Left: Menu & Dish Ratings */}
        <div>
          {!q && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
              <h2 style={{ fontSize: 20, fontWeight: 600 }}>Rate Dishes</h2>
              <div style={{ display: "flex", gap: 4, background: "var(--surface-low)", padding: 4, borderRadius: "0.75rem", flexWrap: "wrap" }}>
                {MEALS.map(m => (
                  <button key={m.id} onClick={() => setActiveMeal(m.id)}
                    style={{
                      padding: "0.375rem 0.75rem", borderRadius: "0.5rem", border: "none", cursor: "pointer",
                      background: activeMeal === m.id ? "var(--primary)" : "transparent",
                      color: activeMeal === m.id ? "white" : "var(--on-surface-variant)",
                      fontWeight: 600, fontSize: 13, transition: "all 0.15s"
                    }}>
                    {m.label}{m.id === currentMealKey ? " • Now" : ""}
                  </button>
                ))}
              </div>
            </div>
          )}

          {q && (
            <p style={{ fontSize: 13, color: "var(--on-surface-variant)", marginBottom: "0.75rem" }}>
              Showing matching dishes across the entire week for "{search}":
            </p>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {visibleDishes.map(dish => (
              <DishCard
                key={dish.id}
                dish={dish}
                stats={dishStats[dish.id]}
                onRate={(id, s, name) => { rateDish(id, s); showToast(`Rated ${name} ${s} ⭐`); }}
                onToggleTag={(id, tag) => { toggleDishTag(id, tag); showToast(`Updated tag: ${tag}`); }}
                onAttachPhoto={(id, dataUrl, name) => { attachDishPhoto(id, dataUrl); showToast(`Photo attached to ${name} 📸`); }}
              />
            ))}
            {visibleDishes.length === 0 && (
              <div className="card" style={{ textAlign: "center", color: "var(--on-surface-variant)" }}>
                No dishes match "{search}".
              </div>
            )}
          </div>
        </div>

        {/* Right: Dynamic Wall of Fame + User Dish Suggestions */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div>
            <span className="badge badge-primary">LIVE FROM STUDENT RATINGS</span>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 4, marginBottom: "1rem" }}>Mess Wall of Fame & Shame</h2>
            {!bestDish ? (
              <div className="card" style={{ textAlign: "center", color: "var(--on-surface-variant)", padding: "1.5rem" }}>
                <span className="material-symbols-outlined" style={{ fontSize: 32, color: "var(--outline)", marginBottom: 8 }}>emoji_events</span>
                <p style={{ fontSize: 14 }}>No dishes rated yet. Rate any dish to crown the Wall of Fame!</p>
              </div>
            ) : (
              <div className="grid-2">
                <div className="card" style={{ padding: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <span className="badge badge-secondary">Wall of Fame</span>
                    <span className="material-symbols-outlined filled" style={{ color: "var(--secondary)", fontSize: 20 }}>emoji_events</span>
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 600 }}>{bestDish.name}</h3>
                  <p style={{ fontSize: 11, color: "var(--on-surface-variant)", marginBottom: 6 }}>{DAY_LABELS[bestDish.day]} • {bestDish.meal}</p>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                    <span className="tabular-nums" style={{ fontSize: 26, fontWeight: 600, color: "var(--secondary)" }}>{bestDish.avg.toFixed(1)}</span>
                    <span className="material-symbols-outlined filled" style={{ color: "var(--secondary)", fontSize: 18 }}>star</span>
                    <span style={{ fontSize: 11, color: "var(--on-surface-variant)", marginLeft: "auto" }}>{bestDish.count} {bestDish.count === 1 ? "vote" : "votes"}</span>
                  </div>
                </div>
                {worstDish && (
                  <div className="card" style={{ padding: "1rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span className="badge badge-error">Needs Review</span>
                      <span className="material-symbols-outlined filled" style={{ color: "var(--error)", fontSize: 20 }}>thumb_down</span>
                    </div>
                    <h3 style={{ fontSize: 15, fontWeight: 600 }}>{worstDish.name}</h3>
                    <p style={{ fontSize: 11, color: "var(--on-surface-variant)", marginBottom: 6 }}>{DAY_LABELS[worstDish.day]} • {worstDish.meal}</p>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                      <span className="tabular-nums" style={{ fontSize: 26, fontWeight: 600, color: "var(--error)" }}>{worstDish.avg.toFixed(1)}</span>
                      <span className="material-symbols-outlined filled" style={{ color: "var(--error)", fontSize: 18 }}>star</span>
                      <span style={{ fontSize: 11, color: "var(--on-surface-variant)", marginLeft: "auto" }}>{worstDish.count} {worstDish.count === 1 ? "vote" : "votes"}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Open User Dish Suggestions (No pre-filled options) */}
          <div className="card">
            <span className="badge badge-primary">STUDENT SUGGESTIONS</span>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginTop: 4, marginBottom: "0.75rem" }}>Suggest a Dish</h3>
            <form onSubmit={submitSuggestion} style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
              <input
                type="text"
                value={suggestionInput}
                onChange={e => setSuggestionInput(e.target.value)}
                placeholder="Type your dish suggestion..."
                style={{ flex: 1, padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14 }}
              />
              <button type="submit" className="btn btn-primary">Add</button>
            </form>

            {dishSuggestions.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--on-surface-variant)", textAlign: "center", padding: "0.75rem 0" }}>
                No suggestions yet. Be the first to suggest a dish!
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {dishSuggestions.map(s => {
                  const voted = mySuggestionVotes[s.id];
                  return (
                    <div key={s.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", background: "var(--surface-low)" }}>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</p>
                        <p style={{ fontSize: 11, color: "var(--on-surface-variant)" }}>{s.time}</p>
                      </div>
                      <button
                        onClick={() => { voteDishSuggestion(s.id); showToast(`Upvoted ${s.name}`); }}
                        disabled={voted}
                        className={`btn ${voted ? "" : "btn-secondary"}`}
                        style={{ padding: "0.25rem 0.625rem", fontSize: 12, ...(voted ? { background: "var(--secondary-container)", color: "var(--secondary-dark)" } : {}) }}
                      >
                        ▲ {s.votes}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
