import { useEffect, useRef, useState } from "react";

// Live date + time (updates every second)
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const date = now.toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
  const time = now.toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });

  return (
    <div className="clock" aria-label="Current date and time">
      <span className="clock-time">{time}</span>
      <span className="clock-date">{date}</span>
    </div>
  );
}

const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);
const SunIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const MoonIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

export default function Navbar({ theme, toggleTheme, openSidebar, user, onSignOut }) {
  const [adminOpen, setAdminOpen] = useState(false);
  const adminRef = useRef(null);

  // Close the admin dropdown when clicking anywhere outside it
  useEffect(() => {
    function onClickOutside(e) {
      if (adminRef.current && !adminRef.current.contains(e.target)) setAdminOpen(false);
    }
    document.addEventListener("click", onClickOutside);
    return () => document.removeEventListener("click", onClickOutside);
  }, []);

  return (
    <header className="navbar">
      <button className="icon-btn" onClick={openSidebar} aria-label="Open sections menu">
        <MenuIcon />
      </button>

      <h1 className="brand">All work</h1>
      <div className="spacer" />

      <Clock />

      <button
        className="icon-btn"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title={theme === "dark" ? "Light mode" : "Dark mode"}
      >
        {theme === "dark" ? <SunIcon /> : <MoonIcon />}
      </button>

      <div className="admin" ref={adminRef}>
        <button className="admin-btn" onClick={() => setAdminOpen(!adminOpen)} aria-expanded={adminOpen}>
          <span className="avatar">{user.initials}</span>
          <span className="admin-name">{user.name}</span>
        </button>

        {adminOpen && (
          <div className="admin-menu">
            <p className="admin-menu-title">Signed in as {user.name} · {user.role}</p>
            <button className="admin-menu-item" onClick={onSignOut}>Sign out / switch person</button>
          </div>
        )}
      </div>
    </header>
  );
}
