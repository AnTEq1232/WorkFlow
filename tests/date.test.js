import { describe, it, expect } from "vitest"
import { getLastDays, getFormatDay } from "../src/core/date.js"
import { getCurrentWeekRange } from './getCurrentWeekRange'

describe('getLastDays', () => {
    it('zwraca n kolejnych dni konczacych sie na podanej dacie', () => {
        expect(getLastDays(3, new Date(2026, 11, 10))).toEqual([
            '2026-12-08', '2026-12-09', '2026-12-10'
        ])
    })

    it('przechodzi przez granice miesiaca', () => {
        expect(getLastDays(3, new Date(2026, 11, 1))).toEqual([
            '2026-11-29', '2026-11-30', '2026-12-01'
        ])
    })
})

describe('getFormaDay', () => {
    it("Zwraca sformatowa date", () => {
        const result = getFormatDay(new Date(2026, 11, 1))
        expect(result).toBe('wtorek, 1 grudnia 2026')
    })
})

describe('getCurrentWeekRange', () => {
  it('zwraca ten sam przedział (poniedziałek - niedziela) dla każdego dnia tego samego tygodnia', () => {
    const monday = new Date(2026, 11, 7);    
    const tuesday = new Date(2026, 11, 8);   
    const wednesday = new Date(2026, 11, 9); 
    const sunday = new Date(2026, 11, 13);   

    const expectedRange = 'od 07-12-2026 do 13-12-2026';

    expect(getCurrentWeekRange(monday)).toBe(expectedRange);
    expect(getCurrentWeekRange(tuesday)).toBe(expectedRange);
    expect(getCurrentWeekRange(wednesday)).toBe(expectedRange);
    expect(getCurrentWeekRange(sunday)).toBe(expectedRange);
  });

  it('zmienia przedział na nowy tydzień w kolejny poniedziałek', () => {
    const nextMonday = new Date(2026, 11, 14); 

    expect(getCurrentWeekRange(nextMonday)).toBe('od 14-12-2026 do 20-12-2026');
  });

  it('poprawnie obsługuje przełom miesiąca i roku', () => {
    const newYearsEve = new Date(2026, 11, 31);

    expect(getCurrentWeekRange(newYearsEve)).toBe('od 28-12-2026 do 03-01-2027');
  });

  it('nie modyfikuje oryginalnego obiektu Date przekazanego jako argument', () => {
    const inputDate = new Date(2026, 11, 8);
    const originalTimestamp = inputDate.getTime();

    getCurrentWeekRange(inputDate);

    expect(inputDate.getTime()).toBe(originalTimestamp);
  });

  it('używa dzisiejszej daty, gdy nie przekazano żadnego argumentu', () => {
    const result = getCurrentWeekRange();

    expect(result).toMatch(/^od \d{2}-\d{2}-\d{4} do \d{2}-\d{2}-\d{4}$/);
  });
});
