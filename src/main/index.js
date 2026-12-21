import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { createDb } from '../db/db.js'
import { startSampler, getLastActivity, getRecentWindows, clearRecentWindows } from './sampler.js'
import { createTray } from './tray.js'
import { getToday } from '../core/date.js'
import { parseIdleLimit } from '../core/idleLimit.js'

let isQuitting = false
let mainWindow = null
const startHidden = process.argv.includes('--hidden')
const AUTOSTART_ARGS = ['--hidden']

function createWindow() {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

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

const gotLock = app.requestSingleInstanceLock()

if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore()
      }
      mainWindow.show()
      mainWindow.focus()
    }
  })
  app.whenReady().then(() => {
    const db = createDb(join(app.getPath('userData'), 'worktracker.db'))
    ipcMain.handle('get-today', () => db.getDay(getToday()))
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

    startSampler(db)

    // Start with Windows (installed app only, not in dev)
    if (!is.dev && db.getSetting('autostartInitialized', 'false') !== 'true') {
      app.setLoginItemSettings({ openAtLogin: true, args: AUTOSTART_ARGS })
      db.setSetting('autostartInitialized', 'true')
    }

    // Set app user model id for windows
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
    createTray(icon, mainWindow)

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
