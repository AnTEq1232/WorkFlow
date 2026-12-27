import { describe, it, expect } from 'vitest'
import { formatAgo } from '../src/core/timeAgo.js'

describe('formatAgo', () => {
  it('pokazuje "Now" dla swiezej aktywnosci', () => {
    expect(formatAgo(0)).toBe('Now')
    expect(formatAgo(14)).toBe('Now')
  })

  it('pokazuje "Just now" do minuty', () => {
    expect(formatAgo(15)).toBe('Just now')
    expect(formatAgo(59)).toBe('Just now')
  })

  it('pokazuje minuty', () => {
    expect(formatAgo(60)).toBe('1 min ago')
    expect(formatAgo(125)).toBe('2 min ago')
  })

  it('pokazuje godziny', () => {
    expect(formatAgo(3600)).toBe('1 h ago')
    expect(formatAgo(7300)).toBe('2 h ago')
  })
})
