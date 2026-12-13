import { describe, it, expect } from 'vitest'
import { getElapsedSeconds } from '../src/core/elapsed.js'

describe('getElapsedSeconds', () => {
  it('zwraca 5 przy pierwszym ticku, gdy lastMs to null lub undefined', () => {
    expect(getElapsedSeconds(null, 10000)).toBe(5)
    expect(getElapsedSeconds(undefined, 10000)).toBe(5)
    expect(getElapsedSeconds()).toBe(5)
  })

  it('oblicza i zaokrągla różnicę czasu do pełnych sekund', () => {
    expect(getElapsedSeconds(10000, 15000)).toBe(5) // dokładnie 5.0 s
    expect(getElapsedSeconds(10000, 15400)).toBe(5) // 5.4 s -> zaokrągla w dół
    expect(getElapsedSeconds(10000, 15600)).toBe(6) // 5.6 s -> zaokrągla w górę
  })

  it('ucina wynik do domyślnego maxSeconds (15 s), np. po uśpieniu laptopa', () => {
    const oneHourLater = 10000 + 3600 * 1000

    expect(getElapsedSeconds(10000, 30000)).toBe(15) // 20 s -> ucięte do 15
    expect(getElapsedSeconds(10000, oneHourLater)).toBe(15) // 1 h -> ucięte do 15
  })

  it('respektuje własny limit maxSeconds przekazany w argumencie', () => {
    expect(getElapsedSeconds(10000, 35000, 20)).toBe(20) // 25 s -> ucięte do 20
    expect(getElapsedSeconds(10000, 25000, 20)).toBe(15) // 15 s mieści się w limicie 20
  })

  it('zwraca 0, gdy nowMs jest mniejsze lub równe lastMs (ochrona przed ujemnym wynikiem)', () => {
    expect(getElapsedSeconds(10000, 10000)).toBe(0)
    expect(getElapsedSeconds(10000, 8000)).toBe(0)
  })
})
