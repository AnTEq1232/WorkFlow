import { describe, it, expect } from "vitest"
import { sumByDay } from "../src/core/sumByDay.js"

describe('sumByDay', () => {
    it("Pobieranie czasu z roznych dni tygodnia", () => {
        const rows = [
            { day: '2026-12-08', label: 'Chrome', seconds: 100 },
            { day: '2026-12-08', label: 'Visual Studio Code', seconds: 200 },
            { day: '2026-12-10', label: 'Chrome', seconds: 50 }
        ]
        const days = ['2026-12-08', '2026-12-09', '2026-12-10']
        expect(sumByDay(rows, days)).toEqual([
            { day: '2026-12-08', seconds: 300 },
            { day: '2026-12-09', seconds: 0 },
            { day: '2026-12-10', seconds: 50 }
        ])
    })
})
