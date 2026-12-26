# TODO

## In progress

- [x] Daily goal: progress bars relative to a goal (needs a goal setting in DB + Settings)
- [x] Week screen: per-program split
- [x] Settings: helper dropdown with recently detected windows
- [x] Settings: idle threshold setting (now hardcoded to 300 s)
- [x] Settings: quick import of programs from a JSON file (fast bulk upload of rules)
- [x] Single instance lock (`app.requestSingleInstanceLock()`): two copies would count time twice into the same DB

## Version 1.1 plan

- [x] Stage A: foundation
  - [x] `settings` table in DB with `getSetting` / `setSetting` (tests)
  - [x] Rule alias (display name): `aliases` table, IPC, `getDisplayName`, shown on Today, edited with a pencil in Settings
  - [x] Exact sample time (real elapsed time instead of fixed 5 s)
- [x] Stage B: settings and rules
  - [x] Idle threshold setting
  - [x] Autostart toggle
  - [x] Site rules with `*` wildcard (`matchesSiteRule`, used in `classify`)
  - [x] Editing an existing rule in Settings (`updateRule` moves history and alias, name collisions blocked)
  - [x] Import rules from JSON and CSV
  - [x] Export rules to JSON and CSV
  - [x] Export CSV of usage (dates + rules with a date range)
  - [x] Full data backup and restore (usage, rules, aliases, settings)
- [x] Stage C: goals and stats
  - [x] Daily goal (one goal for every day) on "Dziś" + notification
  - [x] Week: per-program chart + list
  - [x] Hours in the tray tooltip
  - [x] Week: browse previous weeks
  - [x] "Pause tracking" in the tray menu
- [x] Stage D: look (can move to 1.2)
  - [x] Dark theme following Windows
- [x] Stage E: release
  - [x] CI on GitHub Actions (tests, lint, build)
  - [x] GIF demo in README
  - [x] Version 1.1.0 + GitHub Release

## Next features

- [x] First-run screen (version 1.2)
- [x] Week: average per day counts only days that have passed (version 1.2)
- [x] App rules match by executable file name, e.g. `Code.exe` (version 1.2)
- [ ] Browser extension (Brave) that sends the active tab URL to the app
      (`active-win` returns `url` only on macOS, so on Windows we need our own extension;
      titles like `... · user/repo – Brave` do not contain the site name, so rules like "GitHub" miss them)
  - [x] Stage 1: local server in `main` receives the URL; `classify` matches site rules against URL, title as fallback (with tests)
  - [x] Stage 2: extension in `browser-extension/` sends the active tab URL (secret key against fake requests)
  - [ ] Stage 3: Settings card "Browser extension" with install steps (Brave: load unpacked) and connection status
  - [ ] Decide distribution: load unpacked (free, manual) vs. publish in a store (one click, needs developer account)
  - [x] Change name of rules for simple organisation (done as rule aliases)

## Later ideas

- [ ] Money: hourly rates and earnings
- [ ] Login and sync
- [ ] Team dashboard
