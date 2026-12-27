import { contextBridge } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import { ipcRenderer } from 'electron'

// Custom APIs for renderer
const api = {
  getToday: () => ipcRenderer.invoke('get-today'),
  needsOnboarding: () => ipcRenderer.invoke('needs-onboarding'),
  finishOnboarding: (selection) => ipcRenderer.invoke('finish-onboarding', selection),
  getRules: () => ipcRenderer.invoke('get-rules'),
  addRule: (kind, value) => ipcRenderer.invoke('add-rule', kind, value),
  getRange: (from, to) => ipcRenderer.invoke('get-range', from, to),
  getLastActivity: () => ipcRenderer.invoke('get-last-activity'),
  removeRule: (kind, value) => ipcRenderer.invoke('remove-rule', kind, value),
  updateRule: (kind, oldValue, newValue) =>
    ipcRenderer.invoke('update-rule', kind, oldValue, newValue),
  getRecentWindows: () => ipcRenderer.invoke('get-recent-windows'),
  clearRecentWindows: () => ipcRenderer.invoke('clear-recent-windows'),
  getIdleLimit: () => ipcRenderer.invoke('get-idle-limit'),
  setIdleLimit: (seconds) => ipcRenderer.invoke('set-idle-limit', seconds),
  getAutostart: () => ipcRenderer.invoke('get-autostart'),
  setAutostart: (enabled) => ipcRenderer.invoke('set-autostart', enabled),
  getAliases: () => ipcRenderer.invoke('get-aliases'),
  setAlias: (label, alias) => ipcRenderer.invoke('set-alias', label, alias),
  exportRules: (format) => ipcRenderer.invoke('export-rules', format),
  importRules: () => ipcRenderer.invoke('import-rules'),
  exportUsage: (from, to) => ipcRenderer.invoke('export-usage', from, to),
  exportBackup: () => ipcRenderer.invoke('export-backup'),
  restoreBackup: () => ipcRenderer.invoke('restore-backup'),
  getDailyGoal: () => ipcRenderer.invoke('get-daily-goal'),
  setDailyGoal: (hoursText, minutesText) =>
    ipcRenderer.invoke('set-daily-goal', hoursText, minutesText),
  getExtensionInfo: () => ipcRenderer.invoke('get-extension-info'),
  copyExtensionKey: () => ipcRenderer.invoke('copy-extension-key'),
  openExtensionFolder: () => ipcRenderer.invoke('open-extension-folder'),
  openMain: () => ipcRenderer.invoke('open-main'),
  getTheme: () => ipcRenderer.invoke('get-theme'),
  setTheme: (theme) => ipcRenderer.invoke('set-theme', theme)
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
