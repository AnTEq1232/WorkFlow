// Rozszerzenie przypomina o karcie co 30 s, więc trzy pominięte razy to już cisza.
const SILENCE_MS = 90_000

export function extensionStatus({ listening, lastSeen }, now) {
  if (!listening) return 'portBusy'
  if (lastSeen === null) return 'never'
  return now - lastSeen <= SILENCE_MS ? 'connected' : 'silent'
}
