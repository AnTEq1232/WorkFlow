import { describe, it, expect } from 'vitest'
import { getDisplayName } from '../src/core/aliases.js'

describe('getDisplayName', () => {
  it('zwraca alias, gdy istnieje', () => {
    expect(getDisplayName('GitHub', { GitHub: 'GH' })).toBe('GH')
  })

  it('zwraca label, gdy ta regula nie ma aliasu', () => {
    expect(getDisplayName('GitHub', { 'Visual Studio Code': 'VSC' })).toBe('GitHub')
  })

  it('zwraca label przy pustej mapie aliasow', () => {
    expect(getDisplayName('GitHub', {})).toBe('GitHub')
  })

  it('zwraca label, gdy mapy jeszcze nie ma (undefined)', () => {
    expect(getDisplayName('GitHub', undefined)).toBe('GitHub')
  })

  it('nazwa jak wbudowana funkcja obiektu nie jest aliasem', () => {
    expect(getDisplayName('toString', {})).toBe('toString')
  })

  it('pusty wpis (null albo undefined) nie zastepuje nazwy', () => {
    expect(getDisplayName('GitHub', { GitHub: null })).toBe('GitHub')
    expect(getDisplayName('GitHub', { GitHub: undefined })).toBe('GitHub')
  })
})
