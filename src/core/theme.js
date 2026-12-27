const THEMES = ['system', 'light', 'dark']

// Motyw zapisany w bazie albo wybrany w Ustawieniach. Nieznana wartość to motyw z Windows.
export function parseTheme(value) {
  return THEMES.includes(value) ? value : 'system'
}
