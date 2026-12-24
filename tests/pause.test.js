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
})
