import activeWindow from 'active-win'
import { powerMonitor } from 'electron'
import { getExeName } from '../core/appMatch.js'
import { urlForSample } from '../core/browserTab.js'
import { classify } from '../core/classify.js'
import { getToday } from '../core/date.js'
import { addRecent } from '../core/recentWindows.js'
import { getElapsedSeconds } from '../core/elapsed.js'
import { parseIdleLimit } from '../core/idleLimit.js'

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

export function startSampler(db, pause, onTick, getTab) {
  let lastTick = null
  setInterval(async () => {
    const now = Date.now()
    const elapsed = getElapsedSeconds(lastTick, now)
    lastTick = now
    const skip = pause.takeSkip()
    const okno = await activeWindow()
    const today = getToday()
    const rules = db.getRules()
    const idleLimitSeconds = parseIdleLimit(db.getSetting('idleLimit'))
    // Przed sprawdzeniem okna, żeby działało też przy zablokowanym ekranie.
    onTick?.(today)
    // W pauzie nie liczymy czasu i nie zapamiętujemy okien.
    if (!okno || skip) {
      return
    }
    const sample = {
      processName: okno.owner.name,
      exeName: getExeName(okno.owner.path),
      title: okno.title
    }
    recent = addRecent(recent, sample)
    const idleSeconds = powerMonitor.getSystemIdleTime()

    // Adres dokładamy tylko do klasyfikacji, nie trafia do listy okien ani do bazy.
    const url = urlForSample(sample, getTab?.())
    const label = classify({ ...sample, url }, rules, idleSeconds, idleLimitSeconds)
    if (label) {
      db.addSeconds(today, label, elapsed)
      lastActivity = { label, at: Date.now() }
    }
  }, 5000)
}
