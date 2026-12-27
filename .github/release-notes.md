## What's new

- **New interface:** Today and Week are now one screen with daily bars split by program. Tabs replace the sidebar and Settings are laid out in two columns.
- **Tray view:** left click the tray icon for a small view of your time. Right click still opens the menu.
- **Theme choice:** in Settings pick light, dark or the same as Windows.
- **Browser extension for Brave (optional):** website rules can now match the address of the active tab, not only the window title. A rule like `github.com` works even when the page title does not contain the site name.
- **New card in Settings:** install steps, buttons to open the extension folder and copy the key, and the connection status.
- **Fixed:** long rule names are no longer cut off in Settings. The program and website lists are now one below the other.

## How the extension works

- It sends the address and title of the active tab to WorkFlow on your computer (`127.0.0.1`) when you switch or load a tab, and about every 30 seconds.
- Requests are accepted only with a secret key that is generated on your computer.
- WorkFlow keeps only the domain and path, in memory. Query parameters and anchors are dropped, and the address is not saved to the database.
- Private windows are not sent.
- Website rules are checked against the address first, then against the window title. Program rules still come first.

## Set up the extension

1. In Brave, open `brave://extensions` and turn on Developer mode.
2. Click **Load unpacked** and choose the extension folder (**Settings** in WorkFlow has a button that opens it).
3. Copy the key in WorkFlow, paste it in the extension options and save.

## Install

Download the setup file below and run it. Your existing data is kept.

The installer is not code-signed, so Windows SmartScreen or your antivirus may show a warning.
