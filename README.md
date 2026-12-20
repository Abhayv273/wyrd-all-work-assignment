# All Work: "What do I do first?"

A redesigned work-tracker screen for a video and social-media production studio.
It shows 50 jobs for 5 clients and makes the late and stuck ones impossible to miss.

**Live link:** https://github.com/Abhayv273/wyrd-all-work-assignment.git


**Code:** https://github.com/Abhayv273/wyrd-all-work-assignment.git

---

## In plain words (for everyone)

**The problem.** The studio's "All work" screen was a flat list of 50 jobs that all looked the same. Someone opening it at 10 am could not tell which jobs were late, which were stuck, and what to do first.

**What I did.** I rebuilt the screen so the answer is clear in a few seconds:
- Jobs are sorted into sections: **Late**, **Blocked**, **Rejected**, **Due in 7 days**, **Waiting on client**, **Later**, **Done**.
- Four big number cards at the top show how many jobs are late, blocked, due soon, or waiting on the client. Clicking a card opens that section.
- Late work is red, blocked work is orange, and the most urgent sections come first.

**The 3 questions this screen answers at a glance**
1. What is late?
2. What is stuck?
3. What is due soon, and what is waiting on the client?

**How to use it (no technical knowledge needed)**
1. Open the live link and pick your name on the first screen (demo only, there is no password).
2. Look at the four cards at the top. Click one to see just those jobs.
3. Use the menu on the left to switch sections. On a phone, tap the menu icon (☰).
4. Use the search box or the client and person dropdowns to narrow the list.
5. On a job assigned to you, press **✓ Done** or **✕ Reject**. Reject lets you write a reason.
6. Open **Work stats** for totals, and **Activity log** to see who did what and when.

---

## What is on the screen

| Part | What it does |
|---|---|
| Top bar | Live date and time, light/dark mode button, your name and Sign out |
| Menu (left) | All sections with counts, plus Work stats and Activity log |
| Summary cards | Late, Blocked, Due in 7 days, Waiting on client, each clickable |
| Search and filters | Search by title, brand or ID. Filter by client or person |
| Status panel | "Showing 12 of 50 jobs", the active filters, and a bar of job statuses |
| Job list | The jobs: due date, status, owners, and Done / Reject buttons |

**Things that make it easy to use**
- The home view shows only the top 3 jobs from each section that needs attention, with a "See all" link, so there is no long scrolling.
- A section shows 5 jobs per page with Prev / Next.
- Works on phone and laptop. The menu stays open on laptops and slides in on phones.
- Light and dark mode. Your choice is remembered.
- Three data states to test: **Normal** (50 jobs), **Empty** (0 jobs), **Overloaded** (250 jobs). Switch them at the bottom of the menu.

---

## Done and Reject

- Done and Reject show only on jobs where you are one of the assigned people. The account manager can decide on any job.
- **Done** is one click. **Reject** opens a small pop-up for an optional reason.
- A rejected job moves to the **Rejected** section (sent back for rework). It can be marked Done later.
- Each decision shows on the job ("Rejected by Jia Tan · 20 Dec, 3:05 PM") and is saved in the **Activity log**, which can be downloaded as a CSV file.

**Work stats page:** percent completed, open jobs, late jobs, rejected jobs, progress by client, and open work by person.

---

## What I removed, grouped and moved, and why

**Grouped.** The 50 identical rows became sections. Each job sits in exactly one section, checked in priority order (done, rejected, late, blocked, due soon, waiting on client, later), so the top of the page is always "do this first".

**Moved.** The counts went to the top as cards, one per question. Inside a section, jobs are ordered by due date, then priority.

**Hidden behind a click.** Later and Done are quiet sections, so they are one click away instead of on the main view. Only a few jobs show at a time, and "See all" opens the rest.

**Reduced.** Only High and Urgent priority get a tag. Normal and Low get none, to cut noise.

**Kept.** Nothing the person needs was dropped: ID, title, client, brand, type, status, owners and due date are all still on each job.

---

## For developers

**Built with:** React 18 and Vite. No extra libraries. Plain CSS with variables for the colours and the light/dark theme.

**Run it**
```bash
npm install
npm run dev        # open the link it prints
npm run build      # production build in dist/
```

**Where things are**
```
public/data/                 the work data (JSON)
src/utils.js                 the logic: late/blocked checks, which section a job is in, who may decide
src/App.jsx                  loads data, applies filters, builds the page
src/components/              Navbar, Sidebar, SignIn, Summary, Filters, StatusPanel,
                             Overview, Results, WorkCard, RejectModal, Stats, Activity
src/styles.css               all styles and colours
```

**How a job gets its section** (first match wins):
```
Done → Rejected → past due date (Late) → Blocked → due within 7 days → Client review → Later
```

**Saved in the browser (localStorage):** the theme, who is signed in, and the Activity log. The chosen section is kept in the page address (for example `#late`).

---

## Honest limits (it is a demo)

- There is no backend and no password. Anyone can pick any name on the first screen, so the rule "only assigned people can decide" is enforced in the interface only. Real protection needs accounts and a server.
- Decisions and the Activity log are saved in each person's own browser, so other people do not see them.
- The "late" logic uses the date inside the data file (20 Nov 2026), shown as "Data as of 20 Nov 2026", not today's real date. The clock in the top bar shows the real time.
- Signing out clears the search, filters and chosen section, so the next person starts fresh.

---

## How I used AI

I used Claude to plan the grouping logic and write the React components. I tested the result against the data, the three data states, and both themes, and made the design decisions above myself.

## Author

Abhay Verma · [GitHub](https://github.com/Abhayv273) · [LinkedIn](https://linkedin.com/in/abhay-verma-36488325b)
