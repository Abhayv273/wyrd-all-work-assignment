import { useEffect } from "react";
import { GROUPS } from "../utils.js";

// Slide-in menu. Each button picks which section shows on the main page.
export default function Sidebar({ open, close, view, setView, counts, total, mode, setMode, logCount }) {
  // Press Esc to close
  useEffect(() => {
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  function choose(id) {
    setView(id);
    close(); // close after choosing
  }

  return (
    <>
      {/* Click anywhere on the main screen (the dark area) to close */}
      {open && <div className="overlay" onClick={close} />}

      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-head">
          <h2>Sections</h2>
          <button className="icon-btn" onClick={close} aria-label="Close menu">✕</button>
        </div>

        <nav className="sidebar-nav">
          <button className={`nav-item ${view === "all" ? "active" : ""}`} onClick={() => choose("all")}>
            <span className="dot dot-all" />
            <span className="nav-label">All work</span>
            <span className="nav-count">{total}</span>
          </button>

          {GROUPS.map((g) => (
            <button
              key={g.id}
              className={`nav-item ${view === g.id ? "active" : ""}`}
              onClick={() => choose(g.id)}
            >
              <span className={`dot dot-${g.id}`} />
              <span className="nav-label">{g.title}</span>
              <span className="nav-count">{counts[g.id]}</span>
            </button>
          ))}

          <p className="nav-heading">Insights</p>
          <button className={`nav-item ${view === "stats" ? "active" : ""}`} onClick={() => choose("stats")}>
            <span className="dot dot-insight" />
            <span className="nav-label">Work stats</span>
          </button>
          <button className={`nav-item ${view === "activity" ? "active" : ""}`} onClick={() => choose("activity")}>
            <span className="dot dot-insight" />
            <span className="nav-label">Activity log</span>
            <span className="nav-count">{logCount}</span>
          </button>
        </nav>

        <div className="sidebar-foot">
          <label>
            Data state
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="normal">Normal (50)</option>
              <option value="empty">Empty (0)</option>
              <option value="overload">Overloaded (250)</option>
            </select>
          </label>
        </div>
      </aside>
    </>
  );
}
