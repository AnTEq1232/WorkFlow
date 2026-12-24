import { describe, it, expect } from 'vitest'
import { createDb } from '../src/db/db.js'
import { needsOnboarding, finishOnboarding } from '../src/core/onboarding.js'

describe('ekran pierwszego uruchomienia', () => {
  it('pokazuje się przy pustej bazie', () => {
    expect(needsOnboarding(createDb(':memory:'))).toBe(true)
  })

  it('nie pokazuje się, gdy są już reguły, także po ich usunięciu', () => {
    const db = createDb(':memory:')
    db.addRule('apps', 'Visual Studio Code')
    expect(needsOnboarding(db)).toBe(false)
    db.removeRule('apps', 'Visual Studio Code')
    expect(needsOnboarding(db)).toBe(false)
  })

  it('po „Pomiń” nie wraca i nic nie dodaje', () => {
    const db = createDb(':memory:')
    finishOnboarding(db)
    expect(needsOnboarding(db)).toBe(false)
    expect(db.getRules()).toEqual({ apps: [], sites: [] })
    expect(db.getSetting('dailyGoalMinutes', '0')).toBe('0')
  })

  it('zapisuje wybrane programy z nazwami, strony i cel', () => {
    const db = createDb(':memory:')
    finishOnboarding(db, { apps: ['Code.exe'], sites: ['GitHub'], goalHours: '4' })
    expect(db.getRules()).toEqual({ apps: ['Code.exe'], sites: ['GitHub'] })
    expect(db.getAliases()).toEqual({ 'Code.exe': 'VS Code' })
    expect(db.getSetting('dailyGoalMinutes')).toBe('240')
  })

  it('pomija wartości spoza listy', () => {
    const db = createDb(':memory:')
    finishOnboarding(db, { apps: ['evil.exe'], sites: ['x'], goalHours: '' })
    expect(db.getRules()).toEqual({ apps: [], sites: [] })
  })
})
