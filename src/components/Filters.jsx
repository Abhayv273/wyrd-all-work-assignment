// Search box + client dropdown + person dropdown. Lives in its own panel.
export default function Filters({
  clients, people,
  search, setSearch,
  client, setClient,
  person, setPerson,
  hasFilter, clearAll,
}) {
  return (
    <section className="panel filters" aria-label="Search and filters">
      <input
        type="search"
        placeholder="Search title, brand or ID…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search"
      />

      <select value={client} onChange={(e) => setClient(e.target.value)} aria-label="Client">
        <option value="all">All clients</option>
        {clients.map((c) => (
          <option key={c.name} value={c.name}>{c.name}</option>
        ))}
      </select>

      <select value={person} onChange={(e) => setPerson(e.target.value)} aria-label="Person">
        <option value="all">Everyone</option>
        {people.map((p) => (
          <option key={p.initials} value={p.initials}>{p.name}</option>
        ))}
      </select>

      {hasFilter && (
        <button className="btn-link" onClick={clearAll}>Clear all</button>
      )}
    </section>
  );
}
