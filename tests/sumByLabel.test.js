import { describe, it, expect } from 'vitest'
import { sumByLabel } from '../src/core/sumByLabel.js'

describe('sumByLabel', () => {
  it('sumuje dni dla kazdej nazwy i sortuje od najwiekszej', () => {
    const rows = [
      { day: '2026-12-21', label: 'Claude', seconds: 60 },
      { day: '2026-12-21', label: 'Code', seconds: 100 },
      { day: '2026-12-22', label: 'Claude', seconds: 90 }
    ]
    expect(sumByLabel(rows)).toEqual([
      { label: 'Claude', seconds: 150 },
      { label: 'Code', seconds: 100 }
    ])
  })

  it('brak danych daje pusta liste', () => {
    expect(sumByLabel([])).toEqual([])
  })
})
