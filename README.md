# All work: "What do I do first?" (Part 1)

React + Vite redesign of the All work screen. Reads the real data from `public/data/`.

## Run it
```bash
npm install
npm run dev        # open the link it prints
npm run build      # production build in dist/
```

## The 3 questions (10 am)
1. **What is late?**
2. **What is blocked or stuck?**
3. **What is due soon, and what is waiting on the client?**

## What I removed, grouped and moved, and why
- **Grouped** 50 identical rows into sections: Late, Blocked, Due in 7 days, Waiting on client, Later, Done. Each job sits in exactly one section, in priority order, so the top of the page is always "do this first".
- **Moved** four count cards to the top. Each answers one question in under 5 seconds, and clicking one filters the list.
- **Hidden behind a click:** a sidebar lists every section; picking one shows only that section on the main page. Only 5 jobs show at a time, with Prev/Next paging, so there is no long scrolling (this also keeps the 5x data state usable).
- **Home view:** "All" shows only the top 3 jobs from Late, Blocked, Due in 7 days and Waiting on client, each with a "See all N" link. Later and Done are one click away.
- **Reordered** inside each section by due date, then priority.
- **Highlighted** late work: red bar and "N days late" text. Urgent/high priority get a tag; normal and low priority are not tagged, to cut noise.
- **Removed** nothing the person needs: ID, title, client, brand, type, status, owners and due date are all still on each row.
- **Added** a search box and client/person filters.

## Done / Reject
- You choose who you are on a demo sign-in screen. **Done** and **Reject** show only on jobs assigned to you; the account manager can decide on any job. Every decision records the person's name.
- Every job has **Done** and **Reject** buttons. Done is one click. Reject opens a small pop-up for an optional reason.
- A rejected job moves to a **Rejected** section (sent back for rework) and can be marked Done later.
- Each decision shows on the job (action and time, plus the reason) and is saved in an **Activity log** that can be downloaded as CSV.
- A **Work stats** page shows completion %, open and late jobs, progress by client and open work by person.
- Decisions are saved in the browser only (there is no backend), so they do not show for other people.
- Signing out or switching person clears the search, filters and chosen section, so the next person starts fresh. (The Activity log is shared in the same browser.)
- Demo limit: there is no password, so anyone could pick another name. Real protection needs accounts and a server.

## Extra features
Navbar with live date/time, light/dark icon toggle and Admin/Sign out menu; animated background; light/dark theme (starts from system setting), phone layout, and a Data switch for Normal / Empty / Overloaded (5x) states.

## AI use
Used Claude to plan the grouping logic and write the React components; I reviewed and tested the result against the data.
