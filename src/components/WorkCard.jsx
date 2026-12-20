import { STATUS_LABEL, GROUPS, dueText, formatDateTime, canDecide } from "../utils.js";

// One job = one row. Shows Done / Reject buttons and who decided (if anyone).
export default function WorkCard({ item, group, today, peopleByInitials, user, onAction }) {
  const urgent = item.priority === "urgent" || item.priority === "high";
  const groupTitle = GROUPS.find((g) => g.id === group)?.title;
  const d = item.decision;
  const canAct = onAction && item.status !== "done" && canDecide(user, item);
  const canReject = item.status !== "rejected"; // a rejected job can only be finished again

  return (
    <li className={`card group-${group}`}>
      <div className="card-row">
        <div className="card-main">
          <div className="card-top">
            <span className="card-id">{item.id}</span>
            <span className={`group-label label-${group}`}>{groupTitle}</span>
            {urgent && (
              <span className={`tag priority-${item.priority}`}>
                {item.priority === "urgent" ? "Urgent" : "High"}
              </span>
            )}
          </div>
          <h3 className="card-title">{item.title}</h3>
          <p className="card-meta">
            {item.client} · {item.brand} · {item.type}
          </p>
        </div>

        <div className="card-side">
          <span className={`due due-${group}`}>{dueText(item, today)}</span>
          <span className={`tag status-${item.status}`}>{STATUS_LABEL[item.status]}</span>
          <div className="owners">
            {item.owners.map((initials) => (
              <span
                key={initials}
                className="avatar"
                title={peopleByInitials[initials]?.name || initials}
              >
                {initials}
              </span>
            ))}
          </div>
        </div>
      </div>

      {(d || canAct) && (
        <div className="card-foot">
          {d && (
            <p className="decision">
              {d.action === "done" ? "Done" : "Rejected"} by {d.by} · {formatDateTime(d.at)}
              {d.reason && <span className="decision-reason"> — “{d.reason}”</span>}
            </p>
          )}

          {canAct && (
            <div className="actions">
              <button className="btn btn-done" onClick={() => onAction(item, "done")}>✓ Done</button>
              {canReject && (
                <button className="btn btn-reject" onClick={() => onAction(item, "rejected")}>✕ Reject</button>
              )}
            </div>
          )}
        </div>
      )}
    </li>
  );
}
