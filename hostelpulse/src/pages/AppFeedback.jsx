import React, { useState } from "react";
import { useData } from "../context/DataContext";

export default function AppFeedback({ showToast }) {
  const { appUpvoteCount, hasUpvotedApp, toggleAppUpvote, appReviews, addAppReview } = useData();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");

  const submitReview = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addAppReview({ rating, text: text.trim() });
    setText("");
    setRating(5);
    showToast("Thank you for your feedback!");
  };

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Upvote for Downloadable App */}
      <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", background: "rgba(37,99,235,0.05)", borderColor: "var(--primary-light)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", flex: 1, minWidth: 240 }}>
          <span style={{ width: 46, height: 46, borderRadius: "0.75rem", background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 24, color: "var(--primary-dark)" }}>install_mobile</span>
          </span>
          <div>
            <h1 style={{ fontSize: 19, fontWeight: 700 }}>Should Boys Hostel 1 become a downloadable app?</h1>
            <p style={{ fontSize: 13, color: "var(--on-surface-variant)", marginTop: 2 }}>
              Upvote if you want an installable Android/iOS app with instant push notifications!
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            toggleAppUpvote();
            showToast(hasUpvotedApp ? "Removed upvote" : "Upvoted for downloadable app!");
          }}
          className={`btn ${hasUpvotedApp ? "" : "btn-primary"}`}
          style={{
            padding: "0.625rem 1.25rem", fontSize: 14,
            ...(hasUpvotedApp ? { background: "var(--secondary-container)", color: "var(--secondary-dark)" } : {})
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{hasUpvotedApp ? "check_circle" : "thumb_up"}</span>
          {hasUpvotedApp ? "Upvoted" : "Upvote"} • <span className="tabular-nums">{appUpvoteCount}</span>
        </button>
      </div>

      {/* Write Review & Feedback */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem", alignItems: "start" }}>
        <div className="card">
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Review Boys Hostel 1</h2>
          <p style={{ fontSize: 12, color: "var(--on-surface-variant)", marginBottom: "1rem" }}>
            Share what you like, report bugs, or suggest new features for the website.
          </p>
          <form onSubmit={submitReview} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div className="star-rating">
              <span style={{ fontSize: 13, fontWeight: 500, color: "var(--on-surface-variant)", marginRight: 6 }}>Rating:</span>
              {[1, 2, 3, 4, 5].map(s => (
                <button
                  key={s}
                  type="button"
                  className={`star-btn ${s <= (hover || rating) ? "active" : ""}`}
                  onClick={() => setRating(s)}
                  onMouseEnter={() => setHover(s)}
                  onMouseLeave={() => setHover(0)}
                >
                  <span className="material-symbols-outlined">star</span>
                </button>
              ))}
            </div>
            <textarea
              placeholder="Write your feedback or feature ideas here..."
              value={text}
              onChange={e => setText(e.target.value)}
              required
              rows={4}
              style={{ width: "100%", padding: "0.625rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--outline-variant)", background: "var(--surface-low)", fontSize: 14, resize: "none" }}
            />
            <button type="submit" className="btn btn-primary" style={{ justifyContent: "center" }}>
              Submit Feedback
            </button>
          </form>
        </div>

        {/* Reviews List */}
        <div className="card">
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: "1rem" }}>Student Reviews ({appReviews.length})</h2>
          {appReviews.length === 0 ? (
            <div style={{ textAlign: "center", padding: "2rem 1rem", color: "var(--on-surface-variant)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 36, color: "var(--outline)", marginBottom: 8 }}>rate_review</span>
              <p style={{ fontSize: 14 }}>No reviews yet. Be the first to share your thoughts!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxHeight: 360, overflowY: "auto" }}>
              {appReviews.map(r => (
                <div key={r.id} style={{ padding: "0.75rem", borderRadius: "0.75rem", background: "var(--surface-low)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ color: "var(--tertiary)", fontSize: 14 }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                    <span style={{ fontSize: 11, color: "var(--on-surface-variant)" }}>{r.time}</span>
                  </div>
                  <p style={{ fontSize: 14, lineHeight: 1.5 }}>{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
