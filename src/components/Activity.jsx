import { formatDateTime } from "../utils.js";

// The audit trail: who did what, when, and why.
export default function Activity({ log, onReset }) {
  const newestFirst = [...log].reverse();

  function downloadCsv() {
    const rows = [["Time", "Job", "Title", "Client", "Action", "By", "Reason"]];
    log.forEach((e) =>
      rows.push([e.at, e.jobId, e.title, e.client, e.action === "done" ? "Done" : "Rejected", e.by, e.reason])
    );
    const csv = rows.map((r) => r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "activity-log.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="panel">
      <div className="activity-head">
        <div>
          <h2 className="panel-title">Activity log</h2>
          <p className="row-stat-note">Every Done and Reject: who did it, when, and why.</p>
        </div>
        {log.length > 0 && (
          <div className="activity-buttons">
            <button className="btn" onClick={downloadCsv}>Download CSV</button>
            <button
              className="btn"
              onClick={() => window.confirm("Clear the whole log? This resets the demo.") && onReset()}
            >
              Reset demo
            </button>
          </div>
        )}
      </div>

      {log.length === 0 ? (
        <div className="empty-inline">
          <p>No decisions yet.</p>
          <p className="row-stat-note">Press Done or Reject on any job to see it here.</p>
        </div>
      ) : (
        <ul className="activity-list">
          {newestFirst.map((e) => (
            <li key={e.id} className="activity-item">
              <span className={`activity-icon ${e.action === "done" ? "ok" : "bad"}`}>
                {e.action === "done" ? "✓" : "✕"}
              </span>
              <div className="activity-body">
                <p>
                  <strong>{e.by}</strong> {e.action === "done" ? "marked done" : "rejected"}{" "}
                  <strong>{e.jobId}</strong>
                </p>
                <p className="row-stat-note">{e.title} · {e.client}</p>
                {e.reason && <p className="activity-reason">“{e.reason}”</p>}
              </div>
              <div className="activity-time">
                <span>{formatDateTime(e.at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
