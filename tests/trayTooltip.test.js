import { describe, it, expect } from 'vitest'
import { trayTooltip } from '../src/core/trayTooltip.js'

describe('trayTooltip', () => {
  it('pokazuje czas z dzisiaj', () => {
    expect(trayTooltip(8100, 0)).toBe('WorkFlow – dziś 2 h 15 min')
  })

  it('dokleja cel, gdy jest wlaczony', () => {
    expect(trayTooltip(600, 390)).toBe('WorkFlow – dziś 10 min / 6 h 30 min')
  })

  it('dopisuje pauze', () => {
    expect(trayTooltip(600, 0, true)).toBe('WorkFlow – dziś 10 min (wstrzymane)')
  })
})
