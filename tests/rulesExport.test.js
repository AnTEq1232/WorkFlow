import { describe, it, expect } from 'vitest'
import { rulesToJson, rulesToCsv } from '../src/core/rulesExport.js'

describe('rulesToJson', () => {
  it('zapisuje wersje, reguly i aliasy', () => {
    const json = rulesToJson(
      { apps: ['Claude'], sites: ['github*workflow'] },
      { 'github*workflow': 'Praca' }
    )
    expect(JSON.parse(json)).toEqual({
      version: 1,
      apps: ['Claude'],
      sites: ['github*workflow'],
      aliases: { 'github*workflow': 'Praca' }
    })
  })

  it('puste reguly daja puste listy i pusta mape aliasow', () => {
    expect(JSON.parse(rulesToJson({ apps: [], sites: [] }, {}))).toEqual({
      version: 1,
      apps: [],
      sites: [],
      aliases: {}
    })
  })

  it('pomija aliasy regul, ktorych nie ma', () => {
    const json = rulesToJson({ apps: ['Claude'], sites: [] }, { Claude: 'AI', GitHub: 'GH' })
    expect(JSON.parse(json).aliases).toEqual({ Claude: 'AI' })
  })
})

describe('rulesToCsv', () => {
  it('jedna regula daje BOM, naglowek i wiersz z CRLF', () => {
    expect(rulesToCsv({ apps: ['Claude'], sites: [] }, {})).toBe(
      '\ufeffkind;value;alias\r\napps;Claude;\r\n'
    )
  })

  it('najpierw programy, potem strony, alias w trzeciej kolumnie', () => {
    const csv = rulesToCsv(
      { apps: ['Claude', 'Code'], sites: ['github*workflow'] },
      { 'github*workflow': 'Praca' }
    )
    expect(csv).toBe(
      '\ufeffkind;value;alias\r\napps;Claude;\r\napps;Code;\r\nsites;github*workflow;Praca\r\n'
    )
  })

  it('cytuje pola ze srednikiem i cudzyslowem', () => {
    const csv = rulesToCsv({ apps: [], sites: ['a;b', 'a "b" c'] }, {})
    expect(csv).toBe('\ufeffkind;value;alias\r\nsites;"a;b";\r\nsites;"a ""b"" c";\r\n')
  })

  it('puste reguly daja sam naglowek', () => {
    expect(rulesToCsv({ apps: [], sites: [] }, {})).toBe('\ufeffkind;value;alias\r\n')
  })
})
