import { parseGoal } from './dailyGoal.js'
import { STARTER_APPS, STARTER_SITES } from './starterRules.js'

const DONE_KEY = 'onboardingDone'

// Ekran pokazujemy tylko nowemu użytkownikowi. Kto ma reguły, jest od razu oznaczony,
// żeby ekran nie wrócił po ich usunięciu.
export function needsOnboarding(db) {
  if (db.getSetting(DONE_KEY, 'false') === 'true') return false
  const { apps, sites } = db.getRules()
  if (apps.length + sites.length === 0) return true
  db.setSetting(DONE_KEY, 'true')
  return false
}

// Bez wyboru (przycisk „Pomiń”) tylko zapamiętuje, że ekran już był.
export function finishOnboarding(db, { apps = [], sites = [], goalHours = '' } = {}) {
  for (const { value, name } of STARTER_APPS) {
    if (!apps.includes(value)) continue
    db.addRule('apps', value)
    db.setAlias(value, name)
  }
  for (const site of STARTER_SITES) {
    if (sites.includes(site)) db.addRule('sites', site)
  }
  const goal = parseGoal(goalHours, 0)
  if (goal > 0) db.setSetting('dailyGoalMinutes', goal)
  db.setSetting(DONE_KEY, 'true')
}
