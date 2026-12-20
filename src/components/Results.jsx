import WorkCard from "./WorkCard.jsx";
import { getGroup } from "../utils.js";

export const PAGE_SIZE = 5; // only 5 jobs on screen at a time = no long scrolling

export default function Results({ items, page, setPage, today, peopleByInitials, user, onAction }) {
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const visible = items.slice(start, start + PAGE_SIZE);

  return (
    <section className="panel results" aria-label="Jobs">
      <ul className="list">
        {visible.map((item) => (
          <WorkCard
            key={item.id}
            item={item}
            group={getGroup(item, today)}
            today={today}
            peopleByInitials={peopleByInitials}
            user={user}
            onAction={onAction}
          />
        ))}
      </ul>

      {pages > 1 && (
        <nav className="pager" aria-label="Pages">
          <button className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
          <span className="pager-text">Page {page} of {pages}</span>
          <button className="btn" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next →</button>
        </nav>
      )}
    </section>
  );
}
