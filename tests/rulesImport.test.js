import { describe, it, expect } from 'vitest'
import { parseRulesJson, parseRulesCsv, planImport } from '../src/core/rulesImport.js'
import { rulesToJson, rulesToCsv } from '../src/core/rulesExport.js'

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

describe('parseRulesCsv', () => {
  it('czyta plik z eksportu (BOM, cudzyslowy, srednik w srodku)', () => {
    const text = rulesToCsv(
      { apps: ['Claude'], sites: ['github*workflow', 'a;b', 'a "b" c'] },
      { 'github*workflow': 'Praca' }
    )
    expect(parseRulesCsv(text)).toEqual({
      items: [
        { kind: 'apps', value: 'Claude', alias: '' },
        { kind: 'sites', value: 'github*workflow', alias: 'Praca' },
        { kind: 'sites', value: 'a;b', alias: '' },
        { kind: 'sites', value: 'a "b" c', alias: '' }
      ],
      invalid: 0
    })
  })

  it('dziala z LF i bez BOM', () => {
    expect(parseRulesCsv('kind;value;alias\napps;Claude;AI\n')).toEqual({
      items: [{ kind: 'apps', value: 'Claude', alias: 'AI' }],
      invalid: 0
    })
  })

  it('rozpoznaje przecinek jako separator z naglowka', () => {
    expect(parseRulesCsv('kind,value,alias\nsites,GitHub,Praca\n').items).toEqual([
      { kind: 'sites', value: 'GitHub', alias: 'Praca' }
    ])
  })

  it('odrzuca nieznany rodzaj', () => {
    expect(parseRulesCsv('kind;value;alias\nfoo;X;\napps;Y;\n')).toEqual({
      items: [{ kind: 'apps', value: 'Y', alias: '' }],
      invalid: 1
    })
  })

  it('liczy pusta wartosc, a pustych linii nie', () => {
    expect(parseRulesCsv('kind;value;alias\napps;  ;\n\n')).toEqual({ items: [], invalid: 1 })
  })

  it('dziala bez kolumny alias i z inna kolejnoscia kolumn', () => {
    expect(parseRulesCsv('value;kind\nClaude;apps\n').items).toEqual([
      { kind: 'apps', value: 'Claude', alias: '' }
    ])
  })

  it('odrzuca plik bez naglowka kind i value', () => {
    expect(() => parseRulesCsv('')).toThrow('Invalid file')
    expect(() => parseRulesCsv('cos;innego\nx;y\n')).toThrow('Invalid file')
  })
})

describe('planImport', () => {
  const claudeApp = { kind: 'apps', value: 'Claude', alias: '' }
  const githubSite = { kind: 'sites', value: 'GitHub', alias: 'Praca' }

  it('nowe reguly trafiaja do dodania', () => {
    expect(planImport([claudeApp, githubSite], { apps: [], sites: [] })).toEqual({
      toAdd: [claudeApp, githubSite],
      skipped: 0
    })
  })

  it('pomija regule, ktora juz jest', () => {
    expect(planImport([claudeApp, githubSite], { apps: ['Claude'], sites: [] })).toEqual({
      toAdd: [githubSite],
      skipped: 1
    })
  })

  it('pomija wartosc, ktora jest juz w innym rodzaju', () => {
    const claudeSite = { kind: 'sites', value: 'Claude', alias: '' }
    expect(planImport([claudeSite], { apps: ['Claude'], sites: [] })).toEqual({
      toAdd: [],
      skipped: 1
    })
  })

  it('pomija powtorke w pliku i zostawia pierwsze wystapienie', () => {
    const again = { kind: 'apps', value: 'Claude', alias: 'AI' }
    expect(planImport([claudeApp, again], { apps: [], sites: [] })).toEqual({
      toAdd: [claudeApp],
      skipped: 1
    })
  })

  it('pusta lista daje pusty plan', () => {
    expect(planImport([], { apps: ['Claude'], sites: [] })).toEqual({ toAdd: [], skipped: 0 })
  })
})
