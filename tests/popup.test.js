import { describe, it, expect } from 'vitest'
import { getPopupPosition, shouldOpenPopup } from '../src/core/popup.js'

const size = { width: 360, height: 520 }
const workArea = { x: 0, y: 0, width: 1920, height: 1040 }

describe('getPopupPosition', () => {
  it('pasek na dole: okno nad paskiem, przy prawej krawędzi ekranu', () => {
    const tray = { x: 1850, y: 1040, width: 24, height: 40 }
    expect(getPopupPosition(tray, workArea, size)).toEqual({ x: 1552, y: 512 })
  })

  it('pasek na górze: okno pod paskiem, wyśrodkowane pod ikoną', () => {
    const area = { x: 0, y: 40, width: 1920, height: 1040 }
    const tray = { x: 900, y: 0, width: 24, height: 40 }
    expect(getPopupPosition(tray, area, size)).toEqual({ x: 732, y: 48 })
  })

  it('nie wychodzi poza lewą krawędź drugiego monitora', () => {
    const area = { x: -1920, y: 0, width: 1920, height: 1040 }
    const tray = { x: -1915, y: 1040, width: 24, height: 40 }
    expect(getPopupPosition(tray, area, size).x).toBe(-1912)
  })
})

describe('shouldOpenPopup', () => {
  it('otwiera zamknięte okno', () => {
    expect(shouldOpenPopup(false, 0, 10000)).toBe(true)
  })

  it('nie otwiera ponownie, gdy to klik w ikonę właśnie je zamknął', () => {
    expect(shouldOpenPopup(false, 9900, 10000)).toBe(false)
  })

  it('widoczne okno zamyka', () => {
    expect(shouldOpenPopup(true, 0, 10000)).toBe(false)
  })
})
