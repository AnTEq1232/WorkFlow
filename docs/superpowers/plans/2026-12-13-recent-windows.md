# Recent windows Implementation Plan

**Goal:** Settings lists recently detected windows and fills the rule form on click.

**Architecture:** pure helpers in `core/`, list kept in memory by the sampler, exposed through IPC, rendered as a card in Settings.

**Tech Stack:** Electron, React, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-13-recent-windows-design.md`

Branch: `feature/recent-windows`

## Task 1: Helpers (`core/recentWindows.js`)

- Test: `tests/recentWindows.test.js`
- `addRecent(list, item, limit = 20)` -> new array. Tests: adds newest first; moves a duplicate to the front without doubling it; cuts to `limit`; does not mutate the input.
- `isCovered(item, rules)` -> boolean. Tests: app name case-insensitive; title contains a site fragment case-insensitive; neither -> false.
- Commit: `Funkcje addRecent i isCovered`

## Task 2: Sampler + IPC

- `sampler.js`: `let recent = []`; after `if(!okno) return`, `recent = addRecent(recent, { processName: okno.owner.name, title: okno.title })`; `export function getRecentWindows()`.
- `index.js`: `ipcMain.handle('get-recent-windows', () => getRecentWindows())`; `preload/index.js`: `getRecentWindows`.
- Commit: `Ostatnie okna w samplerze i IPC`

## Task 3: Settings card

- `Settings.jsx`: state `recent`, effect with `setInterval` (2 s) + cleanup; card rows with buttons "Program" / "Strona" that call `setText` and `setKind`; "dodane" label from `isCovered(item, rules)`; empty state text.
- `Settings.css`: `.recent-row`, `.recent-title` (ellipsis), `.btn-secondary`.
- Manual check: open a few windows, see them listed, click "Strona", shorten, add, row becomes "dodane".
- Commit: `Karta Ostatnio wykryte okna w Ustawieniach`
