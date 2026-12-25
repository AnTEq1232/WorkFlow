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

  it('usuniecie nieistniejacej reguly nie kasuje aliasu', () => {
    const db = createDb(':memory:')
    db.addRule('apps', 'notes')
    db.setAlias('notes', 'Notatki')
    db.removeRule('sites', 'notes')
    expect(db.getAliases()).toEqual({ notes: 'Notatki' })
  })

  it('alias zostaje, gdy ta sama nazwa jest w drugim rodzaju', () => {
    const db = createDb(':memory:')
    db.addRule('apps', 'github')
    db.addRule('sites', 'github')
    db.setAlias('github', 'GH')
    db.removeRule('apps', 'github')
    expect(db.getAliases()).toEqual({ github: 'GH' })
  })

  it('updateRule zmienia nazwe reguly', () => {
    const db = createDb(':memory:')
    db.addRule('sites', 'GitHub')
    expect(db.updateRule('sites', 'GitHub', 'github*workflow')).toEqual({ ok: true })
    expect(db.getRules().sites).toEqual(['github*workflow'])
  })

  it('updateRule przenosi historie na nowa nazwe', () => {
    const db = createDb(':memory:')
    db.addRule('sites', 'GitHub')
    db.addSeconds('2026-12-21', 'GitHub', 60)
    db.updateRule('sites', 'GitHub', 'github*workflow')
    expect(db.getDay('2026-12-21')).toEqual([{ label: 'github*workflow', seconds: 60 }])
  })

  it('updateRule sumuje historie, gdy nowa nazwa ma juz wpis z tego dnia', () => {
    const db = createDb(':memory:')
    db.addRule('sites', 'GitHub')
    db.addSeconds('2026-12-21', 'GitHub', 60)
    db.addSeconds('2026-12-21', 'github*workflow', 30)
    db.updateRule('sites', 'GitHub', 'github*workflow')
    expect(db.getDay('2026-12-21')).toEqual([{ label: 'github*workflow', seconds: 90 }])
  })

  it('updateRule przenosi alias razem z regula', () => {
    const db = createDb(':memory:')
    db.addRule('sites', 'GitHub')
    db.setAlias('GitHub', 'Praca')
    db.updateRule('sites', 'GitHub', 'github*workflow')
    expect(db.getAliases()).toEqual({ 'github*workflow': 'Praca' })
  })

  it('updateRule blokuje nazwe zajeta przez inna regule', () => {
    const db = createDb(':memory:')
    db.addRule('sites', 'GitHub')
    db.addRule('sites', 'Code')
    db.addSeconds('2026-12-21', 'GitHub', 60)
    expect(db.updateRule('sites', 'Code', 'GitHub')).toEqual({ ok: false, reason: 'exists' })
    expect(db.getRules().sites).toEqual(['GitHub', 'Code'])
    expect(db.getDay('2026-12-21')).toEqual([{ label: 'GitHub', seconds: 60 }])
  })

  it('updateRule blokuje nazwe zajeta w innym rodzaju', () => {
    const db = createDb(':memory:')
    db.addRule('apps', 'GitHub')
    db.addRule('sites', 'Code')
    expect(db.updateRule('sites', 'Code', 'GitHub')).toEqual({ ok: false, reason: 'exists' })
  })

  it('updateRule odrzuca pusta nazwe', () => {
    const db = createDb(':memory:')
    db.addRule('sites', 'GitHub')
    expect(db.updateRule('sites', 'GitHub', '   ')).toEqual({ ok: false, reason: 'empty' })
    expect(db.getRules().sites).toEqual(['GitHub'])
  })

  it('updateRule zwraca missing dla nieistniejacej reguly', () => {
    const db = createDb(':memory:')
    expect(db.updateRule('sites', 'GitHub', 'Code')).toEqual({ ok: false, reason: 'missing' })
  })

  it('updateRule z ta sama nazwa (po trim) niczego nie zmienia', () => {
    const db = createDb(':memory:')
    db.addRule('sites', 'GitHub')
    db.addSeconds('2026-12-21', 'GitHub', 60)
    db.setAlias('GitHub', 'Praca')
    expect(db.updateRule('sites', 'GitHub', ' GitHub ')).toEqual({ ok: true })
    expect(db.getRules().sites).toEqual(['GitHub'])
    expect(db.getDay('2026-12-21')).toEqual([{ label: 'GitHub', seconds: 60 }])
    expect(db.getAliases()).toEqual({ GitHub: 'Praca' })
  })

  it('updateRule odrzuca nieznany rodzaj reguly', () => {
    const db = createDb(':memory:')
    expect(() => db.updateRule('xyz', 'a', 'b')).toThrow('Invalid kind')
  })
})

describe('dump i restore', () => {
  const backup = {
    usage: [{ day: '2026-12-01', label: 'Code.exe', seconds: 60 }],
    rules: { apps: ['Code.exe'], sites: [] },
    aliases: { 'Code.exe': 'VS Code' },
    settings: { idleLimit: '120' }
  }

  it('restore zastepuje wszystkie dane, ale zostawia ustawienia tego komputera', () => {
    const db = createDb(':memory:')
    db.addSeconds('2026-11-01', 'stare', 5)
    db.addRule('sites', 'stare')
    db.setSetting('dailyGoalMinutes', 60)
    db.setSetting('autostartInitialized', 'true')

    db.restore(backup)

    expect(db.dump()).toEqual(backup)
    expect(db.getSetting('autostartInitialized')).toBe('true')
  })

  it('klucz rozszerzenia nie trafia do kopii i zostaje po przywroceniu', () => {
    const db = createDb(':memory:')
    db.setSetting('extensionKey', 'sekret')

    expect(db.dump().settings).not.toHaveProperty('extensionKey')
    db.restore(backup)
    expect(db.getSetting('extensionKey')).toBe('sekret')
  })

  it('przy bledzie nic sie nie zmienia', () => {
    const db = createDb(':memory:')
    db.addSeconds('2026-11-01', 'stare', 5)
    const bad = { ...backup, usage: [backup.usage[0], backup.usage[0]] }

    expect(() => db.restore(bad)).toThrow()

    expect(db.getDay('2026-11-01')).toEqual([{ label: 'stare', seconds: 5 }])
  })
})
