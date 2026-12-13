# TODO

## In progress

- [ ] Daily goal: progress bars relative to a goal (needs a goal setting in DB + Settings)
- [ ] Week screen: per-program split
- [x] Settings: helper dropdown with recently detected windows
- [ ] Settings: idle threshold setting (now hardcoded to 300 s)
- [ ] Settings: quick import of programs from a JSON file (fast bulk upload of rules)
- [x] Single instance lock (`app.requestSingleInstanceLock()`): two copies would count time twice into the same DB

## Next features

- [ ] Browser extension (Brave) that sends the active tab URL to the app
      (`active-win` returns `url` only on macOS, so on Windows we need our own extension;
      titles like `... · user/repo – Brave` do not contain the site name, so rules like "GitHub" miss them)
  - [ ] Stage 1: local server in `main` receives the URL; `classify` matches site rules against URL, title as fallback (with tests)
  - [ ] Stage 2: extension in `browser-extension/` sends the active tab URL (secret key against fake requests)
  - [ ] Stage 3: Settings card "Browser extension" with install steps (Brave: load unpacked) and connection status
  - [ ] Decide distribution: load unpacked (free, manual) vs. publish in a store (one click, needs developer account)
  - [ ] Change name of rules for simple organisation

## Later ideas

- [ ] Money: hourly rates and earnings
- [ ] Login and sync
- [ ] Team dashboard
