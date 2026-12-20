import { useState } from "react";
import WorkCard from "./WorkCard.jsx";

const SHOW_FIRST = 8; // keeps the page short when there is lots of data

// One group, e.g. "Late" with its list of jobs. Can be opened/closed.
export default function Section({ group, items, today, peopleByInitials }) {
  const [open, setOpen] = useState(group.id !== "done"); // "Done" starts closed
  const [showAll, setShowAll] = useState(false);

  const visible = showAll ? items : items.slice(0, SHOW_FIRST);

  return (
    <section className={`section section-${group.id}`}>
      <button
        className="section-head"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span className="chevron">{open ? "▾" : "▸"}</span>
        <span className="section-title">{group.title}</span>
        <span className="section-count">{items.length}</span>
        <span className="section-hint">{group.hint}</span>
      </button>

      {open && (
        <>
          <ul className="list">
            {visible.map((item) => (
              <WorkCard
                key={item.id}
                item={item}
                group={group.id}
                today={today}
                peopleByInitials={peopleByInitials}
              />
            ))}
          </ul>

          {items.length > SHOW_FIRST && (
            <button className="btn-link show-more" onClick={() => setShowAll(!showAll)}>
              {showAll ? "Show less" : `Show all ${items.length}`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
