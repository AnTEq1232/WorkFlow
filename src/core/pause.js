// Stan pauzy liczenia. Nie jest zapisywany, więc po restarcie aplikacja znów liczy.
export function createPause() {
  let paused = false
  // Czy pauza była włączona choć przez chwilę od ostatniego pomiaru.
  let touched = false
  return {
    isPaused: () => paused,
    set: (value) => {
      paused = Boolean(value)
      if (paused) touched = true
    },
    takeSkip: () => {
      const skip = touched
      touched = paused
      return skip
    }
  }
}
