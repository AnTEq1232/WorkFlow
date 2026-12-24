import { describe, it, expect } from 'vitest'
import {
  getLastDays,
  getFormatDay,
  getCurrentWeekRange,
  getWeekDays,
  shiftWeek,
  getWeekLabel
} from '../src/core/date.js'

describe('getLastDays', () => {
  it('zwraca n kolejnych dni konczacych sie na podanej dacie', () => {
    expect(getLastDays(3, new Date(2026, 11, 10))).toEqual([
      '2026-12-08',
      '2026-12-09',
      '2026-12-10'
    ])
  })

  it('przechodzi przez granice miesiaca', () => {
    expect(getLastDays(3, new Date(2026, 11, 1))).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01'
    ])
  })
})

describe('getFormaDay', () => {
  it('Zwraca sformatowa date', () => {
    const result = getFormatDay(new Date(2026, 11, 1))
    expect(result).toBe('wtorek, 1 grudnia 2026')
  })
})

describe('getCurrentWeekRange', () => {
  it('zwraca ten sam przedział dla każdego dnia tego samego tygodnia (w obrębie jednego miesiąca)', () => {
    const monday = new Date(2026, 11, 7) // poniedziałek, 7 grudnia 2026
    const tuesday = new Date(2026, 11, 8) // wtorek, 8 grudnia 2026
    const sunday = new Date(2026, 11, 13) // niedziela, 13 grudnia 2026

    const expected = 'Bieżący tydzień: 7–13 grudnia'

    expect(getCurrentWeekRange(monday)).toBe(expected)
    expect(getCurrentWeekRange(tuesday)).toBe(expected)
    expect(getCurrentWeekRange(sunday)).toBe(expected)
  })

  it('zmienia zakres na nowy tydzień w kolejny poniedziałek', () => {
    const nextMonday = new Date(2026, 11, 14) // poniedziałek, 14 grudnia 2026

    expect(getCurrentWeekRange(nextMonday)).toBe('Bieżący tydzień: 14–20 grudnia')
  })

  it('wyświetla obie nazwy miesięcy, gdy tydzień jest na przełomie miesiąca lub roku', () => {
    const turnOfMonth = new Date(2026, 11, 2) // środa, 2 grudnia 2026 (tydzień 30 lis - 6 gru)
    const newYearsEve = new Date(2026, 11, 31) // czwartek, 31 grudnia 2026 (tydzień 28 gru - 3 sty)

    expect(getCurrentWeekRange(turnOfMonth)).toBe('Bieżący tydzień: 30 listopada–6 grudnia')
    expect(getCurrentWeekRange(newYearsEve)).toBe('Bieżący tydzień: 28 grudnia–3 stycznia')
  })

  it('nie modyfikuje oryginalnego obiektu Date przekazanego jako argument', () => {
    const inputDate = new Date(2026, 11, 8)
    const originalTimestamp = inputDate.getTime()

    getCurrentWeekRange(inputDate)

    expect(inputDate.getTime()).toBe(originalTimestamp)
  })

  it('używa dzisiejszej daty, gdy nie przekazano żadnego argumentu', () => {
    const result = getCurrentWeekRange()

    expect(result).toMatch(/^Bieżący tydzień: \d{1,2}( [a-ząćęłńóśźż]+)?–\d{1,2} [a-ząćęłńóśźż]+$/)
  })
})

describe('getWeekDays', () => {
  const expectedDecemberWeek = [
    '2026-12-07',
    '2026-12-08',
    '2026-12-09',
    '2026-12-10',
    '2026-12-11',
    '2026-12-12',
    '2026-12-13'
  ]

  it('zwraca 7 dni tygodnia (pon-ndz) dla środy', () => {
    const wednesday = new Date(2026, 11, 9) // środa, 9 grudnia 2026
    expect(getWeekDays(wednesday)).toEqual(expectedDecemberWeek)
  })

  it('zwraca ten sam tydzień (pon-ndz) dla niedzieli', () => {
    const sunday = new Date(2026, 11, 13) // niedziela, 13 grudnia 2026
    expect(getWeekDays(sunday)).toEqual(expectedDecemberWeek)
  })

  it('poprawnie obsługuje przejście przez rok', () => {
    const newYearsEve = new Date(2026, 11, 31) // czwartek, 31 grudnia 2026
    expect(getWeekDays(newYearsEve)).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03'
    ])
  })
})

describe('shiftWeek', () => {
  it('cofa o pelne tygodnie, takze przez zmiane roku', () => {
    const days = getWeekDays(shiftWeek(-1, new Date(2027, 0, 6)))
    expect(days[0]).toBe('2026-12-28')
    expect(days[6]).toBe('2027-01-03')
  })

  it('przesuniecie 0 zostawia te sama date', () => {
    expect(shiftWeek(0, new Date(2026, 11, 24)).getDate()).toBe(24)
  })
})

describe('getWeekLabel', () => {
  const now = new Date(2026, 11, 24)

  it('biezacy tydzien ma dopisek', () => {
    expect(getWeekLabel(0, now)).toBe('Bieżący tydzień: 21–27 grudnia')
  })

  it('wczesniejszy tydzien to same daty', () => {
    expect(getWeekLabel(-1, now)).toBe('14–20 grudnia')
  })

  it('dopisuje rok, gdy tydzien jest z innego roku', () => {
    expect(getWeekLabel(-2, new Date(2027, 0, 6))).toBe('21–27 grudnia 2026')
  })
})
