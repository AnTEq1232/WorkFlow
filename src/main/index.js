import { app, shell, BrowserWindow, ipcMain, dialog, nativeTheme, clipboard } from 'electron'
import { join, extname } from 'path'
import { readFileSync, writeFileSync } from 'fs'
import { randomBytes } from 'crypto'
import { optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { createDb } from '../db/db.js'
import { startSampler, getLastActivity, getRecentWindows, clearRecentWindows } from './sampler.js'
import { createTray, updateTrayTooltip } from './tray.js'
import { createTrayPopup } from './trayPopup.js'
import { createGoalNotifier } from './goalNotifier.js'
import { createTabServer, TAB_SERVER_PORT } from './tabServer.js'
import { extensionStatus } from '../core/extensionStatus.js'
import { getToday } from '../core/date.js'
import { parseTheme } from '../core/theme.js'
import { createPause } from '../core/pause.js'
import { needsOnboarding, finishOnboarding } from '../core/onboarding.js'
import { parseIdleLimit } from '../core/idleLimit.js'
import { parseGoal, parseStoredGoal } from '../core/dailyGoal.js'
import { rulesToJson, rulesToCsv } from '../core/rulesExport.js'
import { parseRulesJson, parseRulesCsv, planImport } from '../core/rulesImport.js'
import { isValidRange, usageToCsv } from '../core/usageExport.js'
import { backupToJson, parseBackup } from '../core/backup.js'

let isQuitting = false
let mainWindow = null
const startHidden = process.argv.includes('--hidden')
const AUTOSTART_ARGS = ['--hidden']

const windowBackground = () => (nativeTheme.shouldUseDarkColors ? '#0f172a' : '#ffffff')

function createWindow() {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    // Tło okna zgodne z motywem, żeby przy starcie nie mignęło na biało.
    backgroundColor: windowBackground(),
    width: 900,
    height: 670,
    minWidth: 760,
    minHeight: 560,
    show: false,
    autoHideMenuBar: true,
    icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  // Po zmianie motywu w Windows zmieniamy też tło okna.
  const updateBackground = () => mainWindow.setBackgroundColor(windowBackground())
  nativeTheme.on('updated', updateBackground)
  mainWindow.on('closed', () => nativeTheme.off('updated', updateBackground))

  mainWindow.on('ready-to-show', () => {
    if (!startHidden) {
      mainWindow.show()
    }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return mainWindow
}

// Dev uses its own data folder, so it can run next to the installed app
if (is.dev) {
  app.setPath('userData', join(app.getPath('appData'), 'workflow-dev'))
}

// Pokazuje główne okno, także gdy było zminimalizowane albo schowane.
function showMainWindow() {
  if (!mainWindow) return
  if (mainWindow.isMinimized()) {
    mainWindow.restore()
  }
  mainWindow.show()
  mainWindow.focus()
}

const gotLock = app.requestSingleInstanceLock()

if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', showMainWindow)
  app.whenReady().then(() => {
    const db = createDb(join(app.getPath('userData'), 'worktracker.db'))
    // Motyw ustawiamy przed utworzeniem okien, żeby od razu miały dobre kolory.
    const applyTheme = () => {
      nativeTheme.themeSource = parseTheme(db.getSetting('theme'))
    }
    applyTheme()
    ipcMain.handle('get-theme', () => parseTheme(db.getSetting('theme')))
    ipcMain.handle('set-theme', (event, value) => {
      db.setSetting('theme', parseTheme(value))
      applyTheme()
      return nativeTheme.themeSource
    })
    ipcMain.handle('get-today', () => db.getDay(getToday()))
    ipcMain.handle('needs-onboarding', () => needsOnboarding(db))
    ipcMain.handle('finish-onboarding', (event, selection) => finishOnboarding(db, selection))
    ipcMain.handle('get-rules', () => db.getRules())
    ipcMain.handle('add-rule', (event, kind, value) => db.addRule(kind, value))
    ipcMain.handle('remove-rule', (event, kind, value) => db.removeRule(kind, value))
    ipcMain.handle('update-rule', (event, kind, oldValue, newValue) =>
      db.updateRule(kind, oldValue, newValue)
    )
    ipcMain.handle('get-range', (event, from, to) => db.getRange(from, to))
    ipcMain.handle('get-last-activity', () => getLastActivity())
    ipcMain.handle('get-recent-windows', () => getRecentWindows())
    ipcMain.handle('clear-recent-windows', () => clearRecentWindows())
    ipcMain.handle('get-idle-limit', () => {
      return parseIdleLimit(db.getSetting('idleLimit'))
    })
    ipcMain.handle('set-idle-limit', (event, seconds) => {
      const limit = parseIdleLimit(seconds)
      db.setSetting('idleLimit', limit)
      return limit
    })
    ipcMain.handle('get-daily-goal', () => {
      return parseStoredGoal(db.getSetting('dailyGoalMinutes', '0'))
    })
    ipcMain.handle('set-daily-goal', (event, hoursText, minutesText) => {
      const goal = parseGoal(hoursText, minutesText)
      db.setSetting('dailyGoalMinutes', goal)
      return goal
    })
    ipcMain.handle('get-autostart', () => ({
      enabled: app.getLoginItemSettings({ args: AUTOSTART_ARGS }).openAtLogin,
      available: !is.dev
    }))
    ipcMain.handle('set-autostart', (event, enabled) => {
      if (is.dev) {
        return
      }
      app.setLoginItemSettings({ openAtLogin: enabled, args: AUTOSTART_ARGS })
    })
    ipcMain.handle('get-aliases', () => db.getAliases())
    // Po zapisie zwracamy całą mapę, żeby interfejs miał świeży stan.
    ipcMain.handle('set-alias', (event, label, alias) => {
      db.setAlias(label, alias)
      return db.getAliases()
    })

    // Eksport reguł (z aliasami) do pliku JSON albo CSV, miejsce wybiera użytkownik.
    ipcMain.handle('export-rules', async (event, format) => {
      if (format !== 'json' && format !== 'csv') return { ok: false, reason: 'format' }
      const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
        defaultPath: `workflow-rules.${format}`,
        filters: [{ name: format.toUpperCase(), extensions: [format] }]
      })
      if (canceled || !filePath) return { ok: false, canceled: true }
      const rules = db.getRules()
      const aliases = db.getAliases()
      const text = format === 'csv' ? rulesToCsv(rules, aliases) : rulesToJson(rules, aliases)
      try {
        writeFileSync(filePath, text, 'utf8')
      } catch {
        return { ok: false, reason: 'write' }
      }
      return { ok: true }
    })

    // Eksport czasu z wybranych dni do pliku CSV.
    ipcMain.handle('export-usage', async (event, from, to) => {
      if (!isValidRange(from, to)) return { ok: false, reason: 'range' }
      const rows = db.getRange(from, to)
      if (rows.length === 0) return { ok: false, reason: 'empty' }
      const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
        defaultPath: `workflow-time-${from}_${to}.csv`,
        filters: [{ name: 'CSV', extensions: ['csv'] }]
      })
      if (canceled || !filePath) return { ok: false, canceled: true }
      try {
        writeFileSync(filePath, usageToCsv(rows, db.getAliases()), 'utf8')
      } catch {
        return { ok: false, reason: 'write' }
      }
      return { ok: true }
    })

    // Import reguł z pliku JSON albo CSV (format po rozszerzeniu). Istniejących nie zmienia.
    ipcMain.handle('import-rules', async () => {
      const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [{ name: 'Rules (JSON, CSV)', extensions: ['json', 'csv'] }]
      })
      if (canceled || filePaths.length === 0) return { ok: false, canceled: true }
      let parsed
      try {
        const text = readFileSync(filePaths[0], 'utf8')
        const isCsv = extname(filePaths[0]).toLowerCase() === '.csv'
        parsed = isCsv ? parseRulesCsv(text) : parseRulesJson(text)
      } catch {
        return { ok: false, reason: 'invalid' }
      }
      const { toAdd, skipped } = planImport(parsed.items, db.getRules())
      for (const item of toAdd) {
        db.addRule(item.kind, item.value)
        if (item.alias) db.setAlias(item.value, item.alias)
      }
      return { ok: true, added: toAdd.length, skipped, invalid: parsed.invalid }
    })

    ipcMain.handle('export-backup', async () => {
      const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
        defaultPath: `workflow-backup-${getToday()}.json`,
        filters: [{ name: 'WorkFlow backup', extensions: ['json'] }]
      })
      if (canceled || !filePath) return { ok: false, canceled: true }
      try {
        writeFileSync(filePath, backupToJson(db.dump()), 'utf8')
      } catch {
        return { ok: false, reason: 'write' }
      }
      return { ok: true }
    })

    // Przywracanie zastępuje wszystkie dane, więc przed zmianą pytamy o potwierdzenie.
    ipcMain.handle('restore-backup', async () => {
      const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [{ name: 'WorkFlow backup', extensions: ['json'] }]
      })
      if (canceled || filePaths.length === 0) return { ok: false, canceled: true }
      let backup
      try {
        backup = parseBackup(readFileSync(filePaths[0], 'utf8'))
      } catch {
        return { ok: false, reason: 'invalid' }
      }
      const days = new Set(backup.usage.map((row) => row.day)).size
      const rules = backup.rules.apps.length + backup.rules.sites.length
      const { response } = await dialog.showMessageBox(mainWindow, {
        type: 'warning',
        buttons: ['Cancel', 'Replace data'],
        defaultId: 0,
        cancelId: 0,
        message: 'Replace all data with the backup?',
        detail: `In the backup: days with time: ${days}, rules: ${rules}. Current time, rules, names and settings will be deleted.`
      })
      if (response !== 1) return { ok: false, canceled: true }
      try {
        db.restore(backup)
      } catch {
        return { ok: false, reason: 'restore' }
      }
      applyTheme()
      return { ok: true }
    })

    // Start with Windows (installed app only, not in dev)
    if (!is.dev && db.getSetting('autostartInitialized', 'false') !== 'true') {
      app.setLoginItemSettings({ openAtLogin: true, args: AUTOSTART_ARGS })
      db.setSetting('autostartInitialized', 'true')
    }

    // Default open or close DevTools by F12 in development
    // and ignore CommandOrControl + R in production.
    // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    app.on('before-quit', () => {
      isQuitting = true
    })

    mainWindow = createWindow()
    const pause = createPause()
    const refreshTooltip = (today) => updateTrayTooltip(tray, db, today, pause.isPaused())
    const tray = createTray(icon, showMainWindow, pause, () => refreshTooltip(getToday()))
    const popup = createTrayPopup(tray, windowBackground)
    ipcMain.handle('open-main', () => {
      popup.hide()
      showMainWindow()
    })

    // Bez tego Windows nie pokaże powiadomień od aplikacji.
    app.setAppUserModelId(is.dev ? process.execPath : 'com.antonisalamon.workflow')
    const notifyGoal = createGoalNotifier(db, icon)
    // Klucz dla rozszerzenia przeglądarki, losowany raz na tym komputerze.
    if (!db.getSetting('extensionKey')) {
      db.setSetting('extensionKey', randomBytes(24).toString('hex'))
    }
    // Dev ma inny port, żeby nie kolidował z zainstalowaną aplikacją.
    const tabPort = is.dev ? 47822 : TAB_SERVER_PORT
    const tabServer = createTabServer({ key: db.getSetting('extensionKey'), port: tabPort })
    ipcMain.handle('get-extension-info', () => {
      const state = tabServer.getState()
      const now = Date.now()
      return {
        status: extensionStatus(state, now),
        ago: state.lastSeen === null ? null : Math.floor((now - state.lastSeen) / 1000),
        customPort: tabPort === TAB_SERVER_PORT ? null : tabPort
      }
    })
    // Klucz trafia tylko do schowka, interfejs nie musi go znać.
    ipcMain.handle('copy-extension-key', () => {
      clipboard.writeText(db.getSetting('extensionKey'))
    })
    // shell.openPath zwraca pusty tekst, gdy się udało.
    ipcMain.handle('open-extension-folder', async () => {
      const base = app.isPackaged ? process.resourcesPath : app.getAppPath()
      return (await shell.openPath(join(base, 'browser-extension'))) === ''
    })
    startSampler(
      db,
      pause,
      (today) => {
        notifyGoal(today)
        refreshTooltip(today)
      },
      tabServer.getTab
    )

    mainWindow.on('close', (event) => {
      if (!isQuitting) {
        event.preventDefault()
        mainWindow.hide()
      }
    })

    app.on('activate', function () {
      // On macOS it's common to re-create a window in the app when the
      // dock icon is clicked and there are no other windows open.
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
