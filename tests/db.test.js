import { describe, it, expect } from 'vitest'
import { createDb } from '../src/db/db.js'

describe('db', () => {
  it('Sumuje sekundy dla dnia', () => {
    const db = createDb(':memory:')
    db.addSeconds('2026-12-03', 'Visual Studio Code', 5)
    db.addSeconds('2026-12-03', 'Visual Studio Code', 5)
    expect(db.getDay('2026-12-03')).toEqual([{ label: 'Visual Studio Code', seconds: 10 }])
  })

  it('Tworzenie bazy danych', () => {
    const db = createDb(':memory:')
    expect(db.getDay('2026-12-03')).toEqual([])
  })

  it('Dane tygodniowe', () => {
    const db = createDb(':memory:')
    db.addSeconds('2026-12-07', 'Visual Studio Code', 5)
    db.addSeconds('2026-12-08', 'Visual Studio Code', 5)
    db.addSeconds('2026-12-09', 'Visual Studio Code', 5)
    expect(db.getRange('2026-12-07', '2026-12-09')).toEqual([
      { day: '2026-12-07', label: 'Visual Studio Code', seconds: 5 },
      { day: '2026-12-08', label: 'Visual Studio Code', seconds: 5 },
      { day: '2026-12-09', label: 'Visual Studio Code', seconds: 5 }
    ])
  })

  it('Dodawanie nowych regul', () => {
    const db = createDb(':memory:')
    db.addRule('apps', 'Visual Studio Code')
    db.addRule('apps', 'Cloude')
    db.addRule('sites', 'GitHub')
    db.addRule('sites', 'electronjs')
    expect(db.getRules()).toEqual({
      apps: ['Visual Studio Code', 'Cloude'],
      sites: ['GitHub', 'electronjs']
    })
  })

  it('Pusta baza regul', () => {
    const db = createDb(':memory:')
    expect(db.getRules()).toEqual({ apps: [], sites: [] })
  })

  it('Powtarzajca sie aplikacja', () => {
    const db = createDb(':memory:')
    db.addRule('apps', 'Visual Studio Code')
    db.addRule('apps', 'Visual Studio Code')
    expect(db.getRules()).toEqual({ apps: ['Visual Studio Code'], sites: [] })
  })

  it('Usuwanie regul', () => {
    const db = createDb(':memory:')
    db.addRule('apps', 'Visual Studio Code')
    db.removeRule('apps', 'Visual Studio Code')
    expect(db.getRules()).toEqual({ apps: [], sites: [] })
  })

  it('odrzuca nieznany rodzaj reguly', () => {
    const db = createDb(':memory:')
    expect(() => db.addRule('xyz', 'a')).toThrow()
    expect(() => db.removeRule('xyz', 'a')).toThrow()
  })

  it('brak ustawienia zwraca wartosc domyslna', () => {
    const db = createDb(':memory:')
    expect(db.getSetting('idleLimit', '300')).toBe('300')
  })

  it('zapisane ustawienie jest odczytywane', () => {
    const db = createDb(':memory:')
    db.setSetting('idleLimit', '600')
    expect(db.getSetting('idleLimit', '300')).toBe('600')
  })

  it('drugi zapis nadpisuje ustawienie', () => {
    const db = createDb(':memory:')
    db.setSetting('idleLimit', '600')
    db.setSetting('idleLimit', '120')
    expect(db.getSetting('idleLimit', '300')).toBe('120')
  })

  it('bez aliasow zwraca pusta mape', () => {
    const db = createDb(':memory:')
    expect(db.getAliases()).toEqual({})
  })

  it('zapisany alias jest w mapie', () => {
    const db = createDb(':memory:')
    db.setAlias('GitHub', 'GH')
    expect(db.getAliases()).toEqual({ GitHub: 'GH' })
  })

  it('drugi alias tej samej reguly nadpisuje poprzedni', () => {
    const db = createDb(':memory:')
    db.setAlias('GitHub', 'GH')
    db.setAlias('GitHub', 'Repo')
    expect(db.getAliases()).toEqual({ GitHub: 'Repo' })
  })

  it('pusty alias (same spacje) usuwa wpis', () => {
    const db = createDb(':memory:')
    db.setAlias('GitHub', 'GH')
    db.setAlias('GitHub', '   ')
    expect(db.getAliases()).toEqual({})
  })

  it('usuniecie reguly kasuje jej alias', () => {
    const db = createDb(':memory:')
    db.addRule('sites', 'GitHub')
    db.setAlias('GitHub', 'GH')
    db.removeRule('sites', 'GitHub')
    expect(db.getAliases()).toEqual({})
  })
})
