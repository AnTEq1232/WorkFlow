// Cel dzienny trzymamy jako jedną liczbę minut. 0 oznacza, że cel jest wyłączony.

const MAX_GOAL_MINUTES = 24 * 60

// Tekst z pola na liczbę całkowitą od 0 do max. Pusty tekst, nie-liczba i wartość ujemna dają 0.
function clampInt(text, max) {
  const n = Math.floor(Number(text))
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.min(n, max)
}

// Godziny (0–24) i minuty (0–59) z pól na łączną liczbę minut, najwyżej 1440.
export function parseGoal(hoursText, minutesText) {
  const hours = clampInt(hoursText, 24)
  const minutes = clampInt(minutesText, 59)
  return Math.min(hours * 60 + minutes, MAX_GOAL_MINUTES)
}

// Łączna liczba minut na { hours, minutes } do wypełnienia pól.
// Odczyt celu zapisanego w bazie (tekst z liczbą minut). Złe dane dają 0.
export function parseStoredGoal(text) {
  return clampInt(text, MAX_GOAL_MINUTES)
}

export function splitGoal(totalMinutes) {
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 }
}

// Postęp w stronę celu albo null, gdy cel jest wyłączony.
// percent zaokrąglamy w dół, żeby 100% pokazało się dopiero po osiągnięciu celu.
export function goalProgress(totalSeconds, goalMinutes) {
  if (goalMinutes <= 0) return null
  const goalSeconds = goalMinutes * 60
  return {
    percent: Math.min(100, Math.floor((totalSeconds / goalSeconds) * 100)),
    reached: totalSeconds >= goalSeconds,
    remainingSeconds: Math.max(0, goalSeconds - totalSeconds)
  }
}

// Powiadomienie raz dziennie: cel włączony, osiągnięty i dziś jeszcze nie powiadomiono.
export function shouldNotifyGoal(totalSeconds, goalMinutes, notifiedDay, today) {
  const progress = goalProgress(totalSeconds, goalMinutes)
  return progress !== null && progress.reached && notifiedDay !== today
}
