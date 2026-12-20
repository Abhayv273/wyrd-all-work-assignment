// 4 big number cards. Click one to show only that section.
export default function Summary({ counts, view, setView }) {
  const cards = [
    { id: "late",    label: "Late",              tone: "danger",  q: "What is late?" },
    { id: "blocked", label: "Blocked",           tone: "warning", q: "What is stuck?" },
    { id: "week",    label: "Due in 7 days",     tone: "info",    q: "What is due soon?" },
    { id: "client",  label: "Waiting on client", tone: "muted",   q: "What waits on the client?" },
  ];

  return (
    <section className="panel summary" aria-label="Summary">
      {cards.map((c) => (
        <button
          key={c.id}
          className={`stat stat-${c.tone} ${view === c.id ? "active" : ""}`}
          onClick={() => setView(view === c.id ? "all" : c.id)}
          aria-pressed={view === c.id}
        >
          <span className="stat-count">{counts[c.id]}</span>
          <span className="stat-label">{c.label}</span>
          <span className="stat-question">{c.q}</span>
        </button>
      ))}
    </section>
  );
}
