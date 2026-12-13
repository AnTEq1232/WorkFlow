import { addRecent, isCovered } from '../src/core/recentWindows.js'
import { describe, it, expect } from 'vitest'

describe('addRecent', () => {
    it('Dodaje najnowsze okno na poczatek', () => {
        const list = addRecent([{processName: 'A', title: 'a'}], {processName: 'B', title: 'b'})
        expect(list[0].processName).toBe('B')        
        expect(list).toHaveLength(2)
    })

    it('przenosi duplikat na poczatek zamiast go powtarzac', () => {
        const list = [
            { processName: 'A', title: 'a' },
            { processName: 'B', title: 'b' }
        ]
        const result = addRecent(list, { processName: 'B', title: 'b' })
        expect(result).toHaveLength(2)
        expect(result[0].processName).toBe('B')
    })

    it('ucina liste do limitu', () => {
        const list = [
            { processName: 'A', title: 'a' },
            { processName: 'B', title: 'b' }
        ]
        const result = addRecent(list, { processName: 'C', title: 'c' }, 2)
        expect(result).toHaveLength(2)
        expect(result[0].processName).toBe('C')
        expect(result[1].processName).toBe('A')
    })

    it('nie zmienia listy wejsciowej', () => {
        const list = [{ processName: 'A', title: 'a' }]
        addRecent(list, { processName: 'B', title: 'b' })
        expect(list).toHaveLength(1)
    })
})

describe('isCovered', () => {
    const rules = { apps: ['Notepad.exe'], sites: ['GitHub'] }

    it('true, gdy nazwa programu jest w regulach (bez wzgledu na wielkosc liter)', () => {
        const item = { processName: 'notepad.EXE', title: 'Bez tytulu' }
        expect(isCovered(item, rules)).toBe(true)
    })

    it('true, gdy tytul zawiera fragment ze stron (bez wzgledu na wielkosc liter)', () => {
        const item = { processName: 'Brave Browser', title: 'WorkFlow · github · Brave' }
        expect(isCovered(item, rules)).toBe(true)
    })

    it('false, gdy ani program, ani tytul nie pasuja', () => {
        const item = { processName: 'Spotify.exe', title: 'Spotify Premium' }
        expect(isCovered(item, rules)).toBe(false)
    })

    it('false przy pustych regulach', () => {
        const item = { processName: 'Spotify.exe', title: 'Spotify Premium' }
        expect(isCovered(item, { apps: [], sites: [] })).toBe(false)
    })
})