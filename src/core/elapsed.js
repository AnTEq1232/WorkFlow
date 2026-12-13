// Ile sekund minęło od poprzedniego ticka (ucięte do maxSeconds, np. po uśpieniu laptopa).
export function getElapsedSeconds(lastMs, nowMs, maxSeconds = 15) {
  if (lastMs === null || lastMs === undefined) {
    return 5
  }

  const diffSeconds = Math.round((nowMs - lastMs) / 1000)

  return Math.max(0, Math.min(diffSeconds, maxSeconds))
}
