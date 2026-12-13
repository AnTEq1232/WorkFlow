# Recently detected windows (Settings helper)

## Why

Site rules match a fragment of the window title, and users cannot guess what to type
(e.g. a GitHub file page title does not contain "GitHub"). Show what the sampler actually sees
and let the user add a rule with one click.

## Goals

- Settings shows a card "Ostatnio wykryte okna" with the last 20 distinct (program, title) pairs.
- Each row has two buttons: "Program" (fills the form with the process name, kind `apps`) and
  "Strona" (fills the form with the title, kind `sites`). The user can shorten the text, then press "Dodaj zasade".
- Rows already covered by a rule are marked "dodane".

## Non-goals

- No persistence: the list lives in memory in the main process and is empty after a restart.
- No automatic rule creation on click.
- No reading of the real browser URL (separate TODO item: browser extension).

## Approaches considered

1. Keep the list in memory (chosen): titles can contain private data, so nothing is written to disk.
2. Store in SQLite: survives restarts, but keeps titles on disk and needs a new table.
3. Dropdown inside the form: less room for showing program and title together.

## Design (calls made by the assistant)

- Pure helper `addRecent(list, item, limit = 20)` in `src/core/recentWindows.js`: newest first, no duplicates
  (same processName + title moves to the front), capped at `limit`.
- Pure helper `isCovered(item, rules)` in the same file: true when `rules.apps` has the process name
  (case-insensitive) or any `rules.sites` fragment is contained in the title (case-insensitive).
- `sampler.js` keeps `recent` and exposes `getRecentWindows()`; windows are recorded every tick, also when
  they are not counted.
- IPC channel `get-recent-windows`, preload `getRecentWindows()`.
- `Settings.jsx` polls the list every 2 s while the screen is open.
