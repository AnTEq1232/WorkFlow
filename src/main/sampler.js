import activeWindow from 'active-win'
import { powerMonitor } from 'electron'
import { classify } from '../core/classify.js'
import { getToday } from '../core/date.js'
import { addRecent } from '../core/recentWindows.js'

let lastActivity = null
let recent = []

export function getLastActivity() {
  if (!lastActivity) {
    return null
  }
  return { label: lastActivity.label, secondsAgo: (Date.now() - lastActivity.at) / 1000 }
}

export function getRecentWindows() {
  return recent
}

export function clearRecentWindows() {
  recent = []
}

export function startSampler(db, idleLimitSeconds) {
  setInterval(async () => {
    const okno = await activeWindow()
    const today = getToday()
    const rules = db.getRules()
    if (!okno) {
      return
    }
    recent = addRecent(recent, { processName: okno.owner.name, title: okno.title })
    const idleSeconds = powerMonitor.getSystemIdleTime()

    const label = classify(
      { processName: okno.owner.name, title: okno.title },
      rules,
      idleSeconds,
      idleLimitSeconds
    )
    if (label) {
      db.addSeconds(today, label, 5)
      lastActivity = { label, at: Date.now() }
    }
  }, 5000)
}
