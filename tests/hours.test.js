import { describe, it, expect } from "vitest"
import { toHours } from "../src/core/hours.js"

describe('hours', () => {
    it("Konwersja sekund na godziny", () => {
        const seconds = 3600
        expect(toHours(seconds)).toBe('1 h 0 min')
    })

    it("Kowersja sekund na godziny i minuty", () => {
        const seconds = 3660
        expect(toHours(seconds)).toBe('1 h 1 min')
    })

    it("Konwersja sekund na minuty", () => {
        const seconds = 185
        expect(toHours(seconds)).toBe('3 min')
    })

    it("Konwersja sekund jesli sekundy < 60", () => {
        const seconds = 50
        expect(toHours(seconds)).toBe('0 min')
    })
})
