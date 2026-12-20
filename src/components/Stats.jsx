import { isLate } from "../utils.js";

// A small bar: `value` out of `max`
function Bar({ value, max, tone }) {
  const width = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="bar">
      <span className={`bar-fill bar-${tone}`} style={{ width: `${width}%` }} />
    </div>
  );
}

// Numbers about the work. All of it is worked out from the jobs on screen.
export default function Stats({ items, people, clients, log, today }) {
  if (items.length === 0) {
    return (
      <div className="panel empty">
        <h2>No stats yet</h2>
        <p>Stats appear when there is work to count.</p>
      </div>
    );
  }

  const open = items.filter((i) => i.status !== "done");
  const done = items.length - open.length;
  const donePercent = Math.round((done / items.length) * 100);
  const lateCount = open.filter((i) => isLate(i, today)).length;
  const rejectedCount = items.filter((i) => i.status === "rejected").length;

  const approvedByKey = log.filter((e) => e.action === "done").length;
  const rejectedByKey = log.filter((e) => e.action === "rejected").length;

  // Progress for each client
  const byClient = clients.map((c) => {
    const list = items.filter((i) => i.client === c.name);
    return {
      name: c.name,
      total: list.length,
      done: list.filter((i) => i.status === "done").length,
      late: list.filter((i) => i.status !== "done" && isLate(i, today)).length,
    };
  });

  // Open work for each person
  const byPerson = people
    .map((p) => {
      const mine = open.filter((i) => i.owners.includes(p.initials));
      return {
        name: p.name,
        role: p.role,
        open: mine.length,
        late: mine.filter((i) => isLate(i, today)).length,
      };
    })
    .sort((a, b) => b.open - a.open);
  const maxOpen = Math.max(...byPerson.map((p) => p.open), 1);

  return (
    <div className="stats">
      <section className="panel kpis">
        <div className="kpi">
          <span className="kpi-number">{donePercent}%</span>
          <span className="kpi-label">Completed ({done} of {items.length})</span>
          <Bar value={done} max={items.length} tone="ok" />
        </div>
        <div className="kpi">
          <span className="kpi-number">{open.length}</span>
          <span className="kpi-label">Open jobs</span>
        </div>
        <div className="kpi kpi-danger">
          <span className="kpi-number">{lateCount}</span>
          <span className="kpi-label">Late</span>
        </div>
        <div className="kpi kpi-warning">
          <span className="kpi-number">{rejectedCount}</span>
          <span className="kpi-label">Sent back (rejected)</span>
        </div>
      </section>

      <section className="panel">
        <h2 className="panel-title">Progress by client</h2>
        {byClient.map((c) => (
          <div key={c.name} className="row-stat">
            <div className="row-stat-top">
              <span>{c.name}</span>
              <span className="row-stat-note">
                {c.done}/{c.total} done{c.late > 0 && <b className="late-note"> · {c.late} late</b>}
              </span>
            </div>
            <Bar value={c.done} max={c.total} tone="ok" />
          </div>
        ))}
      </section>

      <section className="panel">
        <h2 className="panel-title">Open work by person</h2>
        {byPerson.map((p) => (
          <div key={p.name} className="row-stat">
            <div className="row-stat-top">
              <span>{p.name} <span className="row-stat-note">· {p.role}</span></span>
              <span className="row-stat-note">
                {p.open} open{p.late > 0 && <b className="late-note"> · {p.late} late</b>}
              </span>
            </div>
            <Bar value={p.open} max={maxOpen} tone="info" />
          </div>
        ))}
      </section>

      <section className="panel">
        <h2 className="panel-title">Decisions</h2>
        <p className="row-stat-note">
          {log.length === 0
            ? "No decisions yet. Use Done or Reject on a job."
            : `${approvedByKey} marked done · ${rejectedByKey} rejected.`}
        </p>
      </section>
    </div>
  );
}
