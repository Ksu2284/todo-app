# Habit Tracker

A small habit tracker that runs entirely in the browser. You add habits and tick them off each day in a Monday-to-Sunday view. Nothing leaves the device.

## Stack

- Plain HTML, CSS and vanilla JavaScript. No framework, no library, no TypeScript.
- No build step: the files in the folder are exactly what the browser runs.
- Data lives in `localStorage` under the single key `habit-tracker:v1`. There is no backend and no account.
- Stored data has the shape `{ habits: [{ name, completedDates }] }`, with one local date string per completed day.

## Project layout

```
index.html   page structure
styles.css   all styling
app.js       all behaviour, including reading and writing localStorage
CLAUDE.md    this file
```

Keep the folder flat. Do not add subfolders or new top-level files unless the user asks.

## How to run

No install, no commands required:

1. Open `index.html` directly in a browser, or
2. Serve the folder and open the address it prints:
   `python3 -m http.server 8000`, then go to http://localhost:8000

To check a change, reload the page. To reset all data, run `localStorage.removeItem("habit-tracker:v1")` in the browser console.

## Conventions

These can each be checked by looking at the running app or the folder.

- **Data survives a reload.** Add a habit, tick it, refresh the page: the habit and its tick are still there.
- **Every habit row has a visible control for today.** A checkbox or button next to the habit name toggles today's status, and one click is enough.
- **All styling is in `styles.css`.** No `style="..."` attributes in the HTML and no `<style>` blocks in `index.html`.
- **Dates are stored as local `YYYY-MM-DD` strings**, never as timestamps, so a habit ticked at 23:50 counts for that day.
- **The week appears once above the habit list**, with each habit's daily checkboxes aligned below its dates.
- **The layout works at 360px wide** with no horizontal scrolling.
- **Bump the version on asset links when CSS or JS changes.** `index.html` loads `styles.css?v=N` and `app.js?v=N`; raise `N` in the same commit so browsers don't keep a stale cached copy on the live site (GitHub Pages caches files for 10 minutes).
- **Empty state is friendly.** With no habits, the page shows a short hint about how to add the first one, not a blank screen.

## Do not

- Do not add a framework, bundler, transpiler or package manager. No `package.json`, no `node_modules`, no build or test tooling unless the user asks for it.
- Do not load anything from the network: no CDN scripts, web fonts, analytics or `fetch` calls. The app must work offline.
- Do not rename the `habit-tracker:v1` key or change the shape of the stored data without writing a migration that keeps existing users' habits.