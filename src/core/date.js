export function getToday() {
  const today = new Date().toLocaleDateString('sv-SE')

  return today
}

export function getLastDays(n, from = new Date()) {
  const days = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(from)
    d.setDate(d.getDate() - i)
    days.push(d.toLocaleDateString('sv-SE'))
  }
  return days
}

export function getFormatDay(date = new Date()) {
  const opcje = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }

  const dayFormat = date.toLocaleDateString('pl-PL', opcje)

  return dayFormat
}

export function getCurrentWeekRange(date = new Date()) {
  // 0 = poniedziałek, 1 = wtorek, ..., 6 = niedziela
  const dayOfWeek = (date.getDay() + 6) % 7

  const monday = new Date(date)
  monday.setDate(date.getDate() - dayOfWeek)

  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)

  const mondayDay = monday.getDate()
  const sundayDay = sunday.getDate()

  // Wyciągamy odmienioną nazwę miesiąca ("grudnia", "listopada", "stycznia")
  const getPolishMonth = (d) =>
    d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' }).split(' ')[1]

  const mondayMonth = getPolishMonth(monday)
  const sundayMonth = getPolishMonth(sunday)

  if (mondayMonth === sundayMonth) {
    return `Bieżący tydzień: ${mondayDay}–${sundayDay} ${sundayMonth}`
  }

  return `Bieżący tydzień: ${mondayDay} ${mondayMonth}–${sundayDay} ${sundayMonth}`
}

// Data przesunięta o podaną liczbę tygodni (ujemna = wstecz).
export function shiftWeek(offset, date = new Date()) {
  const shifted = new Date(date)
  shifted.setDate(date.getDate() + offset * 7)
  return shifted
}

// Nagłówek ekranu Tydzień. offset 0 to bieżący tydzień.
export function getWeekLabel(offset, now = new Date()) {
  const date = shiftWeek(offset, now)
  const range = getCurrentWeekRange(date)
  if (offset === 0) return range

  const days = getWeekDays(date)
  const year = days[6].slice(0, 4)
  const label = range.replace('Bieżący tydzień: ', '')
  return year === String(now.getFullYear()) ? label : `${label} ${year}`
}

export function getWeekDays(date = new Date()) {
  const dayOfWeek = (date.getDay() + 6) % 7
  const monday = new Date(date)
  monday.setDate(date.getDate() - dayOfWeek)

  // 2. Zbuduj 7 dni od poniedziałku i 3. Zamień każdą datę na tekst RRRR-MM-DD
  const days = []
  for (let i = 0; i <= 6; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    days.push(d.toLocaleDateString('sv-SE'))
  }

  return days
}
