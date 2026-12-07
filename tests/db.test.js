import { describe, it, expect } from "vitest";
import { createDb } from "../src/db/db.js";

describe('db', () => {
    it('Sumuje sekundy dla dnia', () => {
        const db = createDb(':memory:')
        db.addSeconds('2026-12-03', 'Visual Studio Code', 5)
        db.addSeconds('2026-12-03', 'Visual Studio Code', 5)
        expect(db.getDay('2026-12-03')).toEqual([{label: 'Visual Studio Code', seconds: 10}])
    })

    it("Tworzenie bazy danych", () => {
        const db = createDb(':memory:')
        expect(db.getDay('2026-12-03')).toEqual([])
    })
    
    it("Dane tygodniowe", () => {
        const db = createDb(':memory:')
        db.addSeconds('2026-12-07', 'Visual Studio Code', 5)
        db.addSeconds('2026-12-08', 'Visual Studio Code', 5)
        db.addSeconds('2026-12-09', 'Visual Studio Code', 5)
        expect(db.getRange('2026-12-07', '2026-12-09')).toEqual([
            { day: '2026-12-07', label: 'Visual Studio Code', seconds: 5 },
            { day: '2026-12-08', label: 'Visual Studio Code', seconds: 5 },
            { day: '2026-12-09', label: 'Visual Studio Code', seconds: 5 }
        ])
    })
})