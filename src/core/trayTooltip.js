import { toHours } from './hours.js'

// Tekst podpowiedzi ikony w zasobniku. goalMinutes = 0 oznacza brak celu.
export function trayTooltip(totalSeconds, goalMinutes) {
  const text = `WorkFlow – dziś ${toHours(totalSeconds)}`
  return goalMinutes > 0 ? `${text} / ${toHours(goalMinutes * 60)}` : text
}
