import { describe, it, expect } from 'vitest'
import { classify } from '../src/core/classify.js'

// expect(classify(sample,rules,bezczynnosc, prog))

describe('classify', () => {
  it('zwraca nazwe programu z listy, gdy nie ma bezczynności', () => {
    const rules = { apps: ['Visual Studio Code'], sites: [] }
    const sample = { processName: 'Visual Studio Code', title: 'index.js - WorkTracker' }
    expect(classify(sample, rules, 0, 300)).toBe('Visual Studio Code')
  })

  it('zwraca null, gdy bezczynność przekracza próg', () => {
    const rules = { apps: ['Visual Studio Code'], sites: [] }
    const sample = { processName: 'Visual Studio Code', title: 'index.js - WorkTracker' }
    expect(classify(sample, rules, 300, 300)).toBe(null)
  })

  it('Program spoza listy', () => {
    const rules = { apps: ['Visual Studio Code'], sites: [] }
    const sample = { processName: 'Brave Browser', title: 'Youtube' }
    expect(classify(sample, rules, 0, 300)).toBe(null)
  })

  it('Strona z listy', () => {
    const rules = { apps: [], sites: ['GitHub'] }
    const sample = { processName: 'Brave Browser', title: 'GitHub' }
    expect(classify(sample, rules, 0, 300)).toBe('GitHub')
  })

  it('Strona z gwiazdka w regule', () => {
    const rules = { apps: [], sites: ['github*workflow'] }
    const sample = { processName: 'Brave Browser', title: 'GitHub: AnTEq1232/WorkFlow' }
    expect(classify(sample, rules, 0, 300)).toBe('github*workflow')
  })
})
