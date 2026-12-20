import { useEffect, useMemo, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Summary from "./components/Summary.jsx";
import Filters from "./components/Filters.jsx";
import StatusPanel from "./components/StatusPanel.jsx";
import Results from "./components/Results.jsx";
import Overview from "./components/Overview.jsx";
import RejectModal from "./components/RejectModal.jsx";
import SignIn from "./components/SignIn.jsx";
import Stats from "./components/Stats.jsx";
import Activity from "./components/Activity.jsx";
import { GROUPS, getGroup, sortAll, makeOverloaded, applyDecisions, canDecide } from "./utils.js";

const LOG_KEY = "wyrd-decision-log";

export default function App() {
  // ---------- 1. DATA (loaded from the data/ folder) ----------
  const [today, setToday] = useState("");
  const [allItems, setAllItems] = useState([]);
  const [people, setPeople] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("./data/work-items.json").then((r) => r.json()),
      fetch("./data/people-and-clients.json").then((r) => r.json()),
    ])
      .then(([work, pc]) => {
        setToday(work.today);
        setAllItems(work.items);
        setPeople(pc.people);
        setClients(pc.clients);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load the data files.");
        setLoading(false);
      });
  }, []);

  // ---------- 2. SCREEN SETTINGS ----------
  // Who is using the app? Only the initials are saved in the browser.
  const [userId, setUserId] = useState(() => {
    try { return localStorage.getItem("wyrd-user") || ""; } catch (e) { return ""; }
  });
  useEffect(() => {
    try { localStorage.setItem("wyrd-user", userId); } catch (e) { /* ignore */ }
  }, [userId]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setMode] = useState("normal"); // normal | empty | overload

  // Which section is shown. Remembered in the URL (#late, #stats ...) so a refresh keeps it.
  const VALID_VIEWS = ["all", "stats", "activity", ...GROUPS.map((g) => g.id)];
  const [view, setView] = useState(() => {
    const fromUrl = window.location.hash.replace("#", "");
    return VALID_VIEWS.includes(fromUrl) ? fromUrl : "all";
  });
  useEffect(() => {
    const hash = view === "all" ? window.location.pathname + window.location.search : `#${view}`;
    window.history.replaceState(null, "", hash);
  }, [view]);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [client, setClient] = useState("all");
  const [person, setPerson] = useState("all");

  // Theme: use the saved choice, otherwise the phone/laptop setting.
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") return saved;
    } catch (e) { /* storage not available, ignore */ }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch (e) { /* ignore */ }
  }, [theme]);

  // Go back to page 1 whenever the list changes
  useEffect(() => {
    setPage(1);
  }, [view, search, client, person, mode]);

  // ---------- 3. DECISIONS (Done / Reject) ----------
  // The log is saved in the browser so it survives a refresh.
  const [log, setLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LOG_KEY)) || [];
    } catch (e) {
      return [];
    }
  });
  useEffect(() => {
    try { localStorage.setItem(LOG_KEY, JSON.stringify(log)); } catch (e) { /* ignore */ }
  }, [log]);

  const [modal, setModal] = useState(null); // { item } when the Reject pop-up is open
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  // Save one decision in the log. The newest decision for a job decides its status.
  function saveDecision(item, action, reason = "") {
    if (!canDecide(user, item)) return; // safety: only owners or the account manager
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      jobId: item.id,
      title: item.title,
      client: item.client,
      action, // "done" or "rejected"
      by: user.name,
      initials: user.initials,
      reason,
      at: new Date().toISOString(),
    };
    setLog((old) => [...old, entry]);
    setModal(null);
    setToast(`${item.id} ${action === "done" ? "marked done" : "rejected"} by ${user.name}`);
  }

  // Done = one click. Reject = open the small reason pop-up first.
  function handleAction(item, action) {
    if (action === "done") saveDecision(item, "done");
    else setModal({ item });
  }

  // ---------- 4. WORK OUT WHAT TO SHOW ----------
  const items = useMemo(() => {
    let base = allItems;
    if (mode === "empty") base = [];
    if (mode === "overload") base = makeOverloaded(allItems);
    return applyDecisions(base, log); // jobs with a decision change status
  }, [mode, allItems, log]);

  const peopleByInitials = useMemo(
    () => Object.fromEntries(people.map((p) => [p.initials, p])),
    [people]
  );

  const user = people.find((p) => p.initials === userId) || null; // null = not signed in

  // Step A: search + client + person filters
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (client !== "all" && item.client !== client) return false;
      if (person !== "all" && !item.owners.includes(person)) return false;
      if (q) {
        const text = `${item.title} ${item.brand} ${item.id} ${item.type}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, client, person]);

  // Step B: how many jobs are in each section?
  const counts = useMemo(() => {
    const c = {};
    GROUPS.forEach((g) => (c[g.id] = 0));
    filtered.forEach((item) => c[getGroup(item, today)]++);
    return c;
  }, [filtered, today]);

  // Step B2: the jobs of each section (used by the All overview)
  const itemsByGroup = useMemo(() => {
    const result = {};
    GROUPS.forEach((g) => (result[g.id] = []));
    filtered.forEach((item) => result[getGroup(item, today)].push(item));
    return result;
  }, [filtered, today]);

  // Step C: pick the section chosen in the sidebar / cards, and sort
  const list = useMemo(() => {
    const picked =
      view === "all" ? filtered : filtered.filter((i) => getGroup(i, today) === view);
    return sortAll(picked, today);
  }, [filtered, view, today]);

  const isInsight = view === "stats" || view === "activity";
  const sectionTitle = GROUPS.find((g) => g.id === view)?.title;

  // Little tags shown in the status panel ("what is currently applied")
  const chips = [];
  if (sectionTitle) chips.push(sectionTitle);
  if (search.trim()) chips.push(`“${search.trim()}”`);
  if (client !== "all") chips.push(client);
  if (person !== "all") chips.push(peopleByInitials[person]?.name || person);

  // Fresh start for the next person: clear search, filters, section, pop-ups.
  function resetScreen() {
    setSearch("");
    setClient("all");
    setPerson("all");
    setView("all");
    setPage(1);
    setMode("normal");
    setSidebarOpen(false);
    setModal(null);
    setToast("");
  }

  function signOut() {
    resetScreen();
    setUserId("");
  }

  function signIn(initials) {
    resetScreen(); // so nothing from the last person is left on screen
    setUserId(initials);
  }

  const hasFilter = Boolean(search) || client !== "all" || person !== "all" || view !== "all";
  function clearAll() {
    setSearch(""); setClient("all"); setPerson("all"); setView("all");
  }

  // ---------- 5. WHAT APPEARS ON SCREEN ----------
  const background = (
    <div className="bg" aria-hidden="true">
      <span className="blob blob1" />
      <span className="blob blob2" />
      <span className="blob blob3" />
    </div>
  );

  if (loading) return <p className="message">Loading…</p>;
  if (error) return <p className="message">{error}</p>;

  // Not signed in: ask who is using the tracker
  if (!user) {
    return (
      <>
        {background}
        <SignIn people={people} onPick={signIn} />
      </>
    );
  }

  const noData = items.length === 0;
  const noMatches = !noData && filtered.length === 0;

  return (
    <>
      {background}

      <Navbar
        theme={theme}
        toggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
        openSidebar={() => setSidebarOpen(true)}
        user={user}
        onSignOut={signOut}
      />

      <Sidebar
        open={sidebarOpen}
        close={() => setSidebarOpen(false)}
        view={view}
        setView={setView}
        counts={counts}
        total={filtered.length}
        mode={mode}
        setMode={setMode}
        logCount={log.length}
      />

      <div className="layout">
        <main className="page" onClick={() => sidebarOpen && setSidebarOpen(false)}>
          {view === "stats" && (
            <Stats items={items} people={people} clients={clients} log={log} today={today} />
          )}

          {view === "activity" && <Activity log={log} onReset={() => setLog([])} />}

          {!isInsight && (
            <>
              {/* 1. Summary cards */}
              <Summary counts={counts} view={view} setView={setView} />

              {/* 2. Search and filters */}
              <Filters
                clients={clients} people={people}
                search={search} setSearch={setSearch}
                client={client} setClient={setClient}
                person={person} setPerson={setPerson}
                hasFilter={hasFilter} clearAll={clearAll}
              />

              {/* 3. Current status of the search result */}
              <StatusPanel
                shown={view === "all" ? filtered.length : list.length}
                total={items.length}
                filteredItems={filtered}
                chips={chips}
                today={today}
              />

              {/* 4. The jobs */}
              {noData && (
                <div className="panel empty">
                  <h2>No work yet</h2>
                  <p>When jobs are added, late and blocked work will show up here first.</p>
                </div>
              )}

              {noMatches && (
                <div className="panel empty">
                  <h2>No jobs match</h2>
                  <p>Try clearing a filter or searching for something else.</p>
                </div>
              )}

              {/* All = a few jobs from each section. A section = 5 per page. */}
              {view === "all" && filtered.length > 0 && (
                <Overview
                  itemsByGroup={itemsByGroup}
                  counts={counts}
                  setView={setView}
                  today={today}
                  peopleByInitials={peopleByInitials}
                  user={user}
                  onAction={handleAction}
                />
              )}

              {view !== "all" && list.length > 0 && (
                <Results
                  items={list}
                  page={page}
                  setPage={setPage}
                  today={today}
                  peopleByInitials={peopleByInitials}
                  user={user}
                  onAction={handleAction}
                />
              )}
            </>
          )}
        </main>
      </div>

      {modal && (
        <RejectModal
          item={modal.item}
          onClose={() => setModal(null)}
          onConfirm={(reason) => saveDecision(modal.item, "rejected", reason)}
        />
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
