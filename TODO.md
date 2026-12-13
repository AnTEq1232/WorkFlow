# TODO

## In progress (branch `feature/styling`)

- [x] "Ostatnia aktywnosc" tile on the Today screen
- [ ] Today: stat value without wrapping (`white-space: nowrap`)
- [ ] Week screen: styling (7-day bar chart, stat cards, as in Figma)
- [ ] Settings screen: styling (form and rule lists as cards)
- [ ] Install Inter font (`@fontsource/inter`, weights 400/500/600/700)
- [ ] Remove the temporary `console.log('TITLE:', ...)` from `sampler.js` if still there
- [ ] PR and merge `feature/styling` into `main`

## Next features

- [ ] Daily goal: progress bars relative to a goal (needs a goal setting in DB + Settings)
- [ ] Week screen: per-program split
- [ ] Settings: helper dropdown with recently detected windows
- [ ] Settings: idle threshold setting (now hardcoded to 300 s)
- [ ] Settings: quick import of programs from a JSON file (fast bulk upload of rules)
- [ ] Browser extension (Brave) that sends the active tab URL to the app
      (`active-win` returns `url` only on macOS, so on Windows we need our own extension;
      titles like `... · user/repo – Brave` do not contain the site name, so rules like "GitHub" miss them)
  - [ ] Stage 1: local server in `main` receives the URL; `classify` matches site rules against URL, title as fallback (with tests)
  - [ ] Stage 2: extension in `browser-extension/` sends the active tab URL (secret key against fake requests)
  - [ ] Stage 3: Settings card "Browser extension" with install steps (Brave: load unpacked) and connection status
  - [ ] Decide distribution: load unpacked (free, manual) vs. publish in a store (one click, needs developer account)

## Cleanup

- [ ] Validate `kind` in IPC/DB (`getRules` throws on a bad kind)
- [ ] Remove the template `ping` handler from `src/main/index.js`
- [ ] Prettier / unified code style
- [ ] `.gitattributes` to stop CRLF noise in `git status`

## Release

- [x] Autostart with Windows (always on in the installed app)
- [ ] Settings: toggle "Uruchamiaj z Windows" (design in Figma first, then `app.setLoginItemSettings`)
- [ ] Start hidden in the tray when launched by autostart
- [ ] Single instance lock (`app.requestSingleInstanceLock()`): two copies would count time twice into the same DB
- [ ] Installer (electron-builder)
- [ ] Edge cases: midnight, sleep/resume, empty list, app restart
- [ ] Final README in English (screenshots, how site matching by window title works)
- [ ] package.json: author, homepage
- [ ] Decide: public or private repo

## Later ideas

- [ ] Money: hourly rates and earnings
- [ ] Login and sync
- [ ] Team dashboard
