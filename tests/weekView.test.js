import { describe, it, expect } from 'vitest'
import { buildWeek, programsFor, COLOR_COUNT } from '../src/core/weekView.js'

const days = [
  '2026-12-21',
  '2026-12-22',
  '2026-12-23',
  '2026-12-24',
  '2026-12-25',
  '2026-12-26',
  '2026-12-27'
]
const rows = [
  { day: '2026-12-21', label: 'Claude', seconds: 600 },
  { day: '2026-12-21', label: 'Code', seconds: 300 },
  { day: '2026-12-22', label: 'Code', seconds: 1200 }
]

describe('buildWeek', () => {
  it('nadaje kolory według sumy z całego tygodnia, więc są stałe między dniami', () => {
    const week = buildWeek(rows, days, '2026-12-23')
    expect(week.programs).toEqual([
      { label: 'Code', seconds: 1500, color: 0 },
      { label: 'Claude', seconds: 600, color: 1 }
    ])
    expect(week.days[0].parts.map((p) => [p.label, p.color])).toEqual([
      ['Code', 0],
      ['Claude', 1]
    ])
  })

  it('liczy sumę, średnią z dni które minęły i najlepszy dzień', () => {
    const week = buildWeek(rows, days, '2026-12-23')
    expect(week.total).toBe(2100)
    expect(week.averageDays).toBe(3)
    expect(week.average).toBe(700)
    expect(week.best).toBe('2026-12-22')
  })

  it('oznacza przyszłe dni i nie ma najlepszego dnia bez danych', () => {
    const week = buildWeek([], days, '2026-12-23')
    expect(week.days.map((d) => d.future)).toEqual([false, false, false, true, true, true, true])
    expect(week.best).toBeNull()
  })

  it('daje wspólny kolor programom ponad limit', () => {
    const many = Array.from({ length: COLOR_COUNT + 2 }, (_, i) => ({
      day: days[0],
      label: `p${i}`,
      seconds: 100 - i
    }))
    const week = buildWeek(many, days, days[0])
    expect(week.programs.slice(-2).map((p) => p.color)).toEqual([COLOR_COUNT, COLOR_COUNT])
  })
})

describe('programsFor', () => {
  it('dla dnia daje programy z tego dnia, dla null z całego tygodnia', () => {
    const week = buildWeek(rows, days, '2026-12-23')
    expect(programsFor(week, '2026-12-22')).toEqual([{ label: 'Code', seconds: 1200, color: 0 }])
    expect(programsFor(week, null)).toEqual(week.programs)
  })
})
