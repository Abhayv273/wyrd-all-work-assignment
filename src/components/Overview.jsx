import WorkCard from "./WorkCard.jsx";
import { GROUPS, ATTENTION_GROUPS, PREVIEW_SIZE, sortAll } from "../utils.js";

// The "All work" home view:
// the top few jobs from each section that needs attention, with a "See all" link.
export default function Overview({ itemsByGroup, counts, setView, today, peopleByInitials, user, onAction }) {
  const attention = GROUPS.filter((g) => ATTENTION_GROUPS.includes(g.id));
  const hasAttention = attention.some((g) => itemsByGroup[g.id].length > 0);

  return (
    <div className="overview">
      {!hasAttention && (
        <div className="panel empty">
          <h2>Nothing needs attention</h2>
          <p>No late, blocked, upcoming or client-waiting jobs. Check Later or Done in the menu.</p>
        </div>
      )}

      {attention.map((g) => {
        const all = sortAll(itemsByGroup[g.id], today);
        if (all.length === 0) return null;

        return (
          <section key={g.id} className={`panel overview-section section-${g.id}`}>
            <div className="overview-head">
              <h2 className="overview-title">
                {g.title} <span className="section-count">{all.length}</span>
              </h2>
              <p className="overview-hint">{g.hint}</p>
              {all.length > PREVIEW_SIZE && (
                <button className="btn-link" onClick={() => setView(g.id)}>
                  See all {all.length} →
                </button>
              )}
            </div>

            <ul className="list">
              {all.slice(0, PREVIEW_SIZE).map((item) => (
                <WorkCard
                  key={item.id}
                  item={item}
                  group={g.id}
                  today={today}
                  peopleByInitials={peopleByInitials}
                  user={user}
            onAction={onAction}
                />
              ))}
            </ul>
          </section>
        );
      })}

      {/* Links to the two quiet sections */}
      <p className="overview-foot">
        Not urgent:{" "}
        <button className="btn-link" onClick={() => setView("later")}>Later ({counts.later})</button>
        {" · "}
        <button className="btn-link" onClick={() => setView("done")}>Done ({counts.done})</button>
      </p>
    </div>
  );
}
