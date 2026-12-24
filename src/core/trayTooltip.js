import { toHours } from './hours.js'

// Tekst podpowiedzi ikony w zasobniku. goalMinutes = 0 oznacza brak celu.
export function trayTooltip(totalSeconds, goalMinutes, paused = false) {
  let text = `WorkFlow – dziś ${toHours(totalSeconds)}`
  if (goalMinutes > 0) text += ` / ${toHours(goalMinutes * 60)}`
  return paused ? `${text} (wstrzymane)` : text
}
