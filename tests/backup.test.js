import { describe, it, expect } from 'vitest'
import { backupToJson, parseBackup } from '../src/core/backup.js'

const data = {
  usage: [{ day: '2026-12-24', label: 'Code.exe', seconds: 60 }],
  rules: { apps: ['Code.exe'], sites: ['GitHub'] },
  aliases: { 'Code.exe': 'VS Code' },
  settings: { idleLimit: '300' }
}

const broken = (change) => {
  const file = JSON.parse(backupToJson(data))
  change(file)
  return JSON.stringify(file)
}

describe('backup', () => {
  it('zapis i odczyt daja te same dane', () => {
    expect(parseBackup(backupToJson(data))).toEqual(data)
  })

  it('odrzuca plik, ktory nie jest kopia WorkFlow', () => {
    expect(() => parseBackup('nie json')).toThrow('Invalid file')
    expect(() => parseBackup('null')).toThrow('Invalid file')
    expect(() => parseBackup('{"version":1,"apps":[],"sites":[]}')).toThrow('Invalid file')
  })

  it('odrzuca caly plik przy jednym zlym wpisie', () => {
    const changes = [
      (f) => (f.version = 2),
      (f) => delete f.usage,
      (f) => (f.usage[0].day = '24.12.2026'),
      (f) => (f.usage[0].seconds = -1),
      (f) => (f.usage[0].label = ''),
      (f) => f.usage.push({ ...f.usage[0] }),
      (f) => f.rules.apps.push(''),
      (f) => f.rules.sites.push('GitHub'),
      (f) => (f.aliases['Code.exe'] = 5),
      (f) => (f.settings = [])
    ]
    for (const change of changes) {
      expect(() => parseBackup(broken(change))).toThrow('Invalid file')
    }
  })
})
