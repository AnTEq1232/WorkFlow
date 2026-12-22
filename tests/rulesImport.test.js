import { describe, it, expect } from 'vitest'
import { parseRulesJson } from '../src/core/rulesImport.js'
import { rulesToJson } from '../src/core/rulesExport.js'

describe('parseRulesJson', () => {
  it('czyta plik z eksportu', () => {
    const text = rulesToJson(
      { apps: ['Claude'], sites: ['github*workflow'] },
      { 'github*workflow': 'Praca' }
    )
    expect(parseRulesJson(text)).toEqual({
      items: [
        { kind: 'apps', value: 'Claude', alias: '' },
        { kind: 'sites', value: 'github*workflow', alias: 'Praca' }
      ],
      invalid: 0
    })
  })

  it('brak kluczy daje pusta liste', () => {
    expect(parseRulesJson('{}')).toEqual({ items: [], invalid: 0 })
  })

  it('pomija zepsute pozycje i je liczy', () => {
    expect(parseRulesJson('{ "apps": ["Claude", 5, "  "] }')).toEqual({
      items: [{ kind: 'apps', value: 'Claude', alias: '' }],
      invalid: 2
    })
  })

  it('przycina wartosc i alias', () => {
    const text = JSON.stringify({ apps: ['  Claude '], aliases: { Claude: ' AI ' } })
    expect(parseRulesJson(text).items).toEqual([{ kind: 'apps', value: 'Claude', alias: 'AI' }])
  })

  it('odrzuca plik w zlym formacie', () => {
    for (const text of ['to nie jest json', '[]', 'null', '"x"', '{"apps": "Claude"}']) {
      expect(() => parseRulesJson(text)).toThrow('Invalid file')
    }
  })

  it('nie bierze aliasu z wbudowanych pol obiektu', () => {
    expect(parseRulesJson('{ "apps": ["constructor"], "aliases": {} }').items).toEqual([
      { kind: 'apps', value: 'constructor', alias: '' }
    ])
  })
})
