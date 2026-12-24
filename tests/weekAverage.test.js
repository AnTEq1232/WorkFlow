import { describe, it, expect } from 'vitest'
import { countElapsedDays } from '../src/core/weekAverage.js'

const week = [
  '2026-12-21',
  '2026-12-22',
  '2026-12-23',
  '2026-12-24',
  '2026-12-25',
  '2026-12-26',
  '2026-12-27'
]

describe('countElapsedDays', () => {
  it('w czwartek liczy 4 dni', () => {
    expect(countElapsedDays(week, '2026-12-24')).toBe(4)
  })

  it('w poniedziałek liczy 1 dzień', () => {
    expect(countElapsedDays(week, '2026-12-21')).toBe(1)
  })

  it('dla minionego tygodnia liczy 7 dni', () => {
    expect(countElapsedDays(week, '2027-01-05')).toBe(7)
  })

  it('nigdy nie zwraca 0, żeby nie dzielić przez zero', () => {
    expect(countElapsedDays(week, '2026-12-01')).toBe(1)
  })
})
