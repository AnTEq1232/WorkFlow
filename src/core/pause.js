// Stan pauzy liczenia. Nie jest zapisywany, więc po restarcie aplikacja znów liczy.
export function createPause() {
  let paused = false
  return {
    isPaused: () => paused,
    set: (value) => {
      paused = Boolean(value)
    }
  }
}
