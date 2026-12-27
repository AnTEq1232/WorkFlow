# WorkFlow

A Windows desktop app that automatically tracks how many hours a day you actually spend programming.

![WorkFlow demo with sample data](docs/demo.gif)

<img width="642" height="441" alt="Today screen" src="https://github.com/user-attachments/assets/f153fb24-6d72-46e8-8066-1ff1e4a0db6d" />

## Why I built it

I wanted to know how much time I really spend coding, not how much I think I do. Similar tools exist, but I built this one myself: for my own daily use and to show how I approach a real problem.

## Features

- Counts time only in the programs and websites you choose (editors, IDEs, terminal, documentation, Claude, etc.).
- Looks at the active window only.
- Ignores idle time (after 5 minutes without input).
- One time view: daily bars split by program, totals for a day or the whole week, including previous weeks.
- Click the tray icon for a compact version of that view.
- Daily goal with a progress bar and a notification.
- First-run screen with suggested programs, websites and a daily goal.
- Pause tracking from the tray menu; light and dark theme, or the same as Windows.
- Export usage to CSV, back up and restore all data.
- Settings list recently detected windows, so you can add a rule in two clicks.
- Runs in the background with a system tray icon and starts with Windows.
- All data stays on your computer.

## Download and install

1. Open the [latest release](https://github.com/AnTEq1232/WorkFlow/releases/latest).
2. Download the setup file (`WorkFlow-<version>-setup.exe`) and run it.
3. On the first start, pick the programs and websites you want to count. You can change them later in **Settings**.

The installer is not code-signed, so Windows SmartScreen or your antivirus may show a warning. The app is built from the source in this repository.

## How to add programs and websites

- **Program:** the program name shown in the recent windows list (for example `Visual Studio Code`) or its executable file name (`Code.exe`).
- **Website:** a fragment of the browser window title, for example `GitHub`. With the browser extension, the rule is also matched against the URL of the active tab.
- In Settings, the "Recently detected windows" list shows what the app has seen. Click **Program** or **Strona** to copy it into the form, shorten the text and add the rule.

<img width="629" height="442" alt="Week screen" src="https://github.com/user-attachments/assets/68408902-ee24-4216-8466-eec6b3a382e4" />
<img width="629" height="600" alt="Settings screen" src="https://github.com/user-attachments/assets/b37e1624-cea2-48d1-bf49-4b97972466cb" />

## Browser extension (Brave)

Optional. It sends the address of the active tab to the app on your computer, so website rules work even when the title does not contain the site name. Open **Settings** and follow the steps in the "Rozszerzenie przeglądarki" card.

## Tech stack

Electron, React, Vite, SQLite, Vitest.

## Development

```
git clone https://github.com/AnTEq1232/WorkFlow.git
cd WorkFlow
npm install
npm run dev
```

- `npm test` runs the tests, `npm run lint` and `npm run format` check the code style.
- `npm run build:win` builds the Windows installer into `dist/`.
- In development the app uses a separate data folder, so it can run next to the installed app.

## How it works

1. Every few seconds the app checks the active window and the system idle time.
2. The `classify` function decides whether that moment counts as work (and for which program or site).
3. If it does, the time is added to today's total in a local SQLite database.
4. The interface reads from the database and displays the statistics.

## Limitations

- Windows only.
- Without the browser extension, website detection is based on the window title only. The extension has to be loaded by hand and currently works with Brave.
- The installer is not code-signed.

## Roadmap

Monthly and yearly views, login and multi-device sync.
