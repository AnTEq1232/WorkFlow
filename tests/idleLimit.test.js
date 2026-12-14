import { describe, it, expect } from 'vitest'
import { parseIdleLimit } from '../src/core/idleLimit.js'

describe('parseIdleLimit', () => {
  it('zamienia poprawny tekst na sekundy', () => {
    expect(parseIdleLimit('600')).toBe(600)
  })

  it('zwraca 300, gdy nie ma wartości', () => {
    expect(parseIdleLimit(undefined)).toBe(300)
  })

  it('zwraca 300, gdy wartość nie jest liczbą', () => {
    expect(parseIdleLimit('abc')).toBe(300)
  })

  it('podnosi za małą wartość do minimum 30', () => {
    expect(parseIdleLimit('5')).toBe(30)
  })

  it('obcina za dużą wartość do maksimum 3600', () => {
    expect(parseIdleLimit('99999')).toBe(3600)
  })
  it('zaokrągla wartość ułamkową', () => {
    expect(parseIdleLimit('90.6')).toBe(91)
  })
})
