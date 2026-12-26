/* global chrome */
import { buildRequest } from './request.js'

async function sendActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true })
  const request = buildRequest(tab, await chrome.storage.local.get(['key', 'port']))
  if (!request) return
  try {
    await fetch(request.url, request.options)
  } catch {
    // Aplikacja nie działa: spróbujemy przy następnej zmianie karty.
  }
}

chrome.tabs.onActivated.addListener(sendActiveTab)
chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  if (tab.active && (change.url || change.title)) sendActiveTab()
})
chrome.windows.onFocusChanged.addListener((windowId) => {
  if (windowId !== chrome.windows.WINDOW_ID_NONE) sendActiveTab()
})
chrome.storage.onChanged.addListener(sendActiveTab)

// Po ponownym uruchomieniu aplikacja nie pamięta karty, więc przypominamy co pół minuty.
chrome.alarms.create('resend', { periodInMinutes: 0.5 })
chrome.alarms.onAlarm.addListener(sendActiveTab)
