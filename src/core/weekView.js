import { sumByLabel } from './sumByLabel.js'
import { countElapsedDays } from './weekAverage.js'

// Tyle programów dostaje własny kolor. Reszta ma wspólny, o numerze COLOR_COUNT.
export const COLOR_COUNT = 6

// Dane ekranu „Czas” z wierszy [{ day, label, seconds }] jednego tygodnia.
export function buildWeek(rows, days, today) {
  const programs = sumByLabel(rows).map((item, i) => ({
    ...item,
    color: Math.min(i, COLOR_COUNT)
  }))

  const dayList = days.map((day) => {
    const dayRows = rows.filter((row) => row.day === day)
    const parts = programs
      .map(({ label, color }) => ({
        label,
        color,
        seconds: dayRows.filter((r) => r.label === label).reduce((sum, r) => sum + r.seconds, 0)
      }))
      .filter((part) => part.seconds > 0)
    const seconds = parts.reduce((sum, part) => sum + part.seconds, 0)
    return { day, seconds, parts, future: day > today }
  })

  const total = dayList.reduce((sum, d) => sum + d.seconds, 0)
  const averageDays = countElapsedDays(days, today)
  const top = dayList.reduce((a, b) => (b.seconds > a.seconds ? b : a), dayList[0])

  return {
    days: dayList,
    programs,
    total,
    averageDays,
    average: total / averageDays,
    best: top && top.seconds > 0 ? top.day : null
  }
}

// Lista programów wybranego dnia (day = null to cały tydzień), od największego.
export function programsFor(week, day) {
  if (day === null) return week.programs
  const found = week.days.find((d) => d.day === day)
  return found ? [...found.parts].sort((a, b) => b.seconds - a.seconds) : []
}
