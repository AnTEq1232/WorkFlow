import { describe, it, expect } from 'vitest'
import { extensionStatus } from '../src/core/extensionStatus.js'

const now = 1_000_000

describe('extensionStatus', () => {
  it('port zajety, gdy serwer nie nasluchuje', () => {
    expect(extensionStatus({ listening: false, lastSeen: null }, now)).toBe('portBusy')
  })

  it('nigdy, gdy nic jeszcze nie przyszlo', () => {
    expect(extensionStatus({ listening: true, lastSeen: null }, now)).toBe('never')
  })

  it('polaczone, gdy karta przyszla w ostatnich 90 s', () => {
    expect(extensionStatus({ listening: true, lastSeen: now - 90_000 }, now)).toBe('connected')
  })

  it('cisza, gdy od ostatniej karty minelo wiecej niz 90 s', () => {
    expect(extensionStatus({ listening: true, lastSeen: now - 91_000 }, now)).toBe('silent')
  })
})
