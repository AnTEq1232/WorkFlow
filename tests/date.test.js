import { describe, it, expect } from "vitest"
import { getLastDays, getFormatDay } from "../src/core/date.js"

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
