import { describe, it, expect } from "vitest"
import { formatAgo } from "../src/core/timeAgo.js"

describe('formatAgo', () => {
    it('pokazuje "Teraz" dla swiezej aktywnosci', () => {
        expect(formatAgo(0)).toBe('Teraz')
        expect(formatAgo(14)).toBe('Teraz')
    })

    it('pokazuje "Przed chwila" do minuty', () => {
        expect(formatAgo(15)).toBe('Przed chwilą')
        expect(formatAgo(59)).toBe('Przed chwilą')
    })

    it('pokazuje minuty', () => {
        expect(formatAgo(60)).toBe('1 min temu')
        expect(formatAgo(125)).toBe('2 min temu')
    })

    it('pokazuje godziny', () => {
        expect(formatAgo(3600)).toBe('1 h temu')
        expect(formatAgo(7300)).toBe('2 h temu')
    })
})
