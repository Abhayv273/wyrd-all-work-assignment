// ---------- Labels used on screen ----------
export const STATUS_LABEL = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  rejected: "Rejected",
  done: "Done",
};

export const PRIORITY_RANK = { urgent: 0, high: 1, normal: 2, low: 3 };

// The groups (sections) on the page, in the order we show them.
// This order answers "what do I do first?" from top to bottom.
export const GROUPS = [
  { id: "late",    title: "Late",              hint: "Past the due date. Do these first." },
  { id: "blocked", title: "Blocked",           hint: "Stuck. Someone has to unblock them." },
  { id: "rejected", title: "Rejected",         hint: "Sent back for rework." },
  { id: "week",    title: "Due in next 7 days", hint: "Coming up soon." },
  { id: "client",  title: "Waiting on client", hint: "Ball is in the client's court." },
  { id: "later",   title: "Later",             hint: "Nothing urgent here." },
  { id: "done",    title: "Done",              hint: "Finished work." },
];

// ---------- Date helpers ----------
// How many days from "today" until "due"? Negative = already late.
export function daysUntil(due, today) {
  const toDay = (s) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d) / 86400000;
  };
  return toDay(due) - toDay(today);
}

export function dueText(item, today) {
  if (item.status === "done") return `Done · was due ${formatDate(item.due)}`;
  const n = daysUntil(item.due, today);
  if (n < 0) return `${-n} day${n === -1 ? "" : "s"} late`;
  if (n === 0) return "Due today";
  if (n === 1) return "Due tomorrow";
  return `Due in ${n} days`;
}

export function formatDate(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

// ---------- Simple yes/no checks ----------
export const isLate = (item, today) =>
  item.status !== "done" && daysUntil(item.due, today) < 0;

export const isBlocked = (item) => item.status === "blocked";

export const isDueSoon = (item, today) => {
  const n = daysUntil(item.due, today);
  return item.status !== "done" && n >= 0 && n <= 7;
};

export const isWaitingOnClient = (item) => item.status === "client_review";

// Each item goes into exactly ONE group. First match wins.
export function getGroup(item, today) {
  if (item.status === "done") return "done";
  if (item.status === "rejected") return "rejected";
  if (isLate(item, today)) return "late";
  if (isBlocked(item)) return "blocked";
  if (isDueSoon(item, today)) return "week";
  if (isWaitingOnClient(item)) return "client";
  return "later";
}

// Sort: earliest due date first, then most important priority first.
export function sortItems(a, b) {
  if (a.due !== b.due) return a.due < b.due ? -1 : 1;
  return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
}

// Make 5x the data to test the "overloaded" state.
export function makeOverloaded(items) {
  const copies = [];
  for (let i = 1; i <= 5; i++) {
    items.forEach((item) => {
      copies.push({ ...item, id: i === 1 ? item.id : `${item.id}-${i}` });
    });
  }
  return copies;
}

// Sort ALL items: group order first (late -> done), then due date, then priority.
export function sortAll(items, today) {
  const order = GROUPS.map((g) => g.id);
  return [...items].sort((a, b) => {
    const ga = order.indexOf(getGroup(a, today));
    const gb = order.indexOf(getGroup(b, today));
    if (ga !== gb) return ga - gb;
    return sortItems(a, b);
  });
}

// "20 Nov 2026"
export function formatDateLong(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
}

// Sections shown on the "All" overview, and how many jobs we preview in each.
export const ATTENTION_GROUPS = ["late", "blocked", "rejected", "week", "client"];
export const PREVIEW_SIZE = 3;

// ---------- Decisions (Done / Reject) ----------
// `log` is the list of all decisions, oldest first.
// The newest decision for a job decides its status on screen.
export function applyDecisions(items, log) {
  const latest = {};
  log.forEach((entry) => {
    latest[entry.jobId] = entry;
  });
  return items.map((item) => {
    const d = latest[item.id];
    if (!d) return item;
    return { ...item, status: d.action === "done" ? "done" : "rejected", decision: d };
  });
}

// "20 Dec, 3:05 PM"
export function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  });
}

// Who may press Done / Reject on a job?
// - the people assigned to that job (their initials are on the card)
// - the account manager, on any job
export function canDecide(user, item) {
  if (!user) return false;
  return user.role === "Account manager" || item.owners.includes(user.initials);
}
