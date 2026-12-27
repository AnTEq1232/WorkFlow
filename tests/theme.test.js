import { describe, it, expect } from 'vitest'
import { parseTheme } from '../src/core/theme.js'

describe('parseTheme', () => {
  it('keeps the three known values', () => {
    expect(parseTheme('system')).toBe('system')
    expect(parseTheme('light')).toBe('light')
    expect(parseTheme('dark')).toBe('dark')
  })

  it('falls back to the Windows theme for anything else', () => {
    expect(parseTheme(undefined)).toBe('system')
    expect(parseTheme('')).toBe('system')
    expect(parseTheme('pink')).toBe('system')
  })
})
