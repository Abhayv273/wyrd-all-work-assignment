import { STATUS_LABEL, formatDateLong } from "../utils.js";

const ORDER = ["blocked", "rejected", "in_progress", "client_review", "todo", "done"];

// Shows the "current status" of whatever the search/filters found.
export default function StatusPanel({ shown, total, filteredItems, chips, today }) {
  const byStatus = ORDER.map((s) => ({
    id: s,
    count: filteredItems.filter((i) => i.status === s).length,
  }));
  const sum = filteredItems.length || 1;

  return (
    <section className="panel status-panel" aria-label="Current status">
      <div className="status-top">
        <p className="status-line">
          Showing <strong>{shown}</strong> of <strong>{total}</strong> jobs
          <span className="as-of"> · Data as of {formatDateLong(today)}</span>
        </p>
        <div className="chips">
          {chips.map((c) => (
            <span key={c} className="chip">{c}</span>
          ))}
        </div>
      </div>

      {filteredItems.length > 0 && (
        <>
          <div className="status-bar" role="img" aria-label="Status breakdown">
            {byStatus.map((s) =>
              s.count ? (
                <span
                  key={s.id}
                  className={`seg seg-${s.id}`}
                  style={{ width: `${(s.count / sum) * 100}%` }}
                  title={`${STATUS_LABEL[s.id]}: ${s.count}`}
                />
              ) : null
            )}
          </div>
          <div className="legend">
            {byStatus.map((s) => (
              <span key={s.id} className="legend-item">
                <i className={`seg seg-${s.id}`} /> {STATUS_LABEL[s.id]} {s.count}
              </span>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
