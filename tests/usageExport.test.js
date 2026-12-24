import { describe, it, expect } from 'vitest'
import { isValidRange, usageToCsv } from '../src/core/usageExport.js'
import { rulesToCsv } from '../src/core/rulesExport.js'
import { parseRulesCsv } from '../src/core/rulesImport.js'

describe('usageToCsv', () => {
  it('zapisuje dzien, program, alias, sekundy i godziny z przecinkiem', () => {
    const rows = [
      { day: '2026-12-01', label: 'Code', seconds: 5400 },
      { day: '2026-12-02', label: 'github*workflow', seconds: 60 }
    ]
    expect(usageToCsv(rows, { 'github*workflow': 'Praca' })).toBe(
      '\ufeffdate;program;alias;seconds;hours\r\n' +
        '2026-12-01;Code;;5400;1,50\r\n' +
        '2026-12-02;github*workflow;Praca;60;0,02\r\n'
    )
  })

  it('bierze w cudzyslow pole ze srednikiem', () => {
    const csv = usageToCsv([{ day: '2026-12-01', label: 'a;b', seconds: 36 }], {})
    expect(csv).toContain('2026-12-01;"a;b";;36;0,01')
  })
})

describe('formuly w CSV', () => {
  it('nazwa zaczynajaca sie od = + - @ dostaje apostrof', () => {
    for (const label of ['=1+1', '+a', '-a', '@a']) {
      const csv = usageToCsv([{ day: '2026-12-01', label, seconds: 36 }], {})
      expect(csv).toContain(`2026-12-01;'${label};;36;0,01`)
    }
  })

  it('import regul zdejmuje ten apostrof', () => {
    const csv = rulesToCsv({ apps: ['-tool'], sites: [] }, { '-tool': '=Praca' })
    expect(parseRulesCsv(csv).items).toEqual([{ kind: 'apps', value: '-tool', alias: '=Praca' }])
  })
})

describe('isValidRange', () => {
  it('przyjmuje zakres i pojedynczy dzien', () => {
    expect(isValidRange('2026-12-01', '2026-12-24')).toBe(true)
    expect(isValidRange('2026-12-24', '2026-12-24')).toBe(true)
  })

  it('odrzuca puste, zly format i odwrocona kolejnosc', () => {
    expect(isValidRange('', '2026-12-24')).toBe(false)
    expect(isValidRange('1.12.2026', '2026-12-24')).toBe(false)
    expect(isValidRange('2026-12-24', '2026-12-01')).toBe(false)
    expect(isValidRange(undefined, undefined)).toBe(false)
  })
})
