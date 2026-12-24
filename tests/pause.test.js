import { describe, it, expect } from 'vitest'
import { createPause } from '../src/core/pause.js'

describe('createPause', () => {
  it('na starcie liczy (bez pauzy)', () => {
    expect(createPause().isPaused()).toBe(false)
  })

  it('set wlacza i wylacza pauze', () => {
    const pause = createPause()
    pause.set(true)
    expect(pause.isPaused()).toBe(true)
    pause.set(false)
    expect(pause.isPaused()).toBe(false)
  })

  it('pomija okres, w ktorym byla pauza, nawet po wznowieniu', () => {
    const pause = createPause()
    pause.set(true)
    pause.set(false)
    expect(pause.takeSkip()).toBe(true)
    expect(pause.takeSkip()).toBe(false)
  })

  it('pomija kazdy okres, dopoki pauza trwa', () => {
    const pause = createPause()
    pause.set(true)
    expect(pause.takeSkip()).toBe(true)
    expect(pause.takeSkip()).toBe(true)
  })
})
