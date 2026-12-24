import { describe, it, expect } from 'vitest'
import {
  parseGoal,
  parseStoredGoal,
  splitGoal,
  goalProgress,
  shouldNotifyGoal
} from '../src/core/dailyGoal.js'

describe('parseGoal', () => {
  it('liczy minuty z godzin i minut, puste pola to 0', () => {
    expect(parseGoal('6', '30')).toBe(390)
    expect(parseGoal('', '')).toBe(0)
  })

  it('tekst niebedacy liczba to 0, a wartosci sa obcinane do zakresu', () => {
    expect(parseGoal('abc', '15')).toBe(15)
    expect(parseGoal('30', '0')).toBe(1440)
    expect(parseGoal('1', '99')).toBe(119)
  })
})

describe('splitGoal', () => {
  it('dzieli minuty na godziny i minuty', () => {
    expect(splitGoal(390)).toEqual({ hours: 6, minutes: 30 })
    expect(splitGoal(0)).toEqual({ hours: 0, minutes: 0 })
  })
})

describe('goalProgress', () => {
  it('wylaczony cel daje null', () => {
    expect(goalProgress(100, 0)).toBe(null)
  })

  it('polowa celu', () => {
    expect(goalProgress(1800, 60)).toEqual({ percent: 50, reached: false, remainingSeconds: 1800 })
  })

  it('przekroczony cel daje najwyzej 100% i zero pozostalego czasu', () => {
    expect(goalProgress(7200, 60)).toEqual({ percent: 100, reached: true, remainingSeconds: 0 })
  })

  it('100% pokazuje sie dopiero po osiagnieciu celu', () => {
    expect(goalProgress(3599, 60)).toEqual({ percent: 99, reached: false, remainingSeconds: 1 })
  })
})

describe('shouldNotifyGoal', () => {
  it('powiadamia, gdy cel osiagniety i dzis jeszcze nie powiadomiono', () => {
    expect(shouldNotifyGoal(3600, 60, null, '2026-12-23')).toBe(true)
  })

  it('nie powiadamia drugi raz tego samego dnia', () => {
    expect(shouldNotifyGoal(3600, 60, '2026-12-23', '2026-12-23')).toBe(false)
  })

  it('nie powiadamia, gdy cel nie jest osiagniety', () => {
    expect(shouldNotifyGoal(3599, 60, null, '2026-12-23')).toBe(false)
  })

  it('nie powiadamia, gdy cel jest wylaczony', () => {
    expect(shouldNotifyGoal(3600, 0, null, '2026-12-23')).toBe(false)
  })

  it('powiadamia znowu nastepnego dnia', () => {
    expect(shouldNotifyGoal(3600, 60, '2026-12-23', '2026-12-24')).toBe(true)
  })
})

describe('parseStoredGoal', () => {
  it('odczytuje zapisane minuty, także powyżej 59', () => {
    expect(parseStoredGoal('390')).toBe(390)
    expect(parseStoredGoal('0')).toBe(0)
  })

  it('śmieci, brak wartości i ujemne dają 0', () => {
    expect(parseStoredGoal('abc')).toBe(0)
    expect(parseStoredGoal(undefined)).toBe(0)
    expect(parseStoredGoal('-5')).toBe(0)
  })

  it('obcina do 1440 i ucina ułamki', () => {
    expect(parseStoredGoal('5000')).toBe(1440)
    expect(parseStoredGoal('90.7')).toBe(90)
  })
})
