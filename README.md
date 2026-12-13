# WorkFlow

A Windows desktop app that automatically tracks how many hours a day you actually spend programming.

## Why I built it

I wanted to know how much time I really spend coding, not how much I think I do. Similar tools exist, but I built this one myself: for my own daily use and to show how I approach a real problem.

## Features

- Counts time only in the programs and websites you choose (editors, IDEs, terminal, documentation, Claude, etc.).
- Ignores idle time (after 5 minutes by default, configurable in settings).
- Shows today's hours and a chart for the last 7 days.
- Runs in the background with a system tray icon.
- All data stays on your computer.

## Tech stack

Electron, React, Vite, SQLite, Vitest.

## Getting started

```
git clone <repository-url>
cd workflow
npm install
npm run dev
```

## How it works

1. Every few seconds the app checks the active window and the system idle time.
2. The `shouldCount` function decides whether that moment counts as programming.
3. If it does, the time is added to today's total in a local database.
4. The interface reads from the database and displays the statistics.

## Roadmap

Per-program statistics, monthly and yearly views, login and multi-device sync, auto-start with Windows.

## Limitations

Windows only. Website detection in browsers is based on [page URL / window title — fill in after the technical spike].
