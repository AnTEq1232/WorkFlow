import { aliasOf, csvField } from './rulesExport.js'

// Daty w formacie RRRR-MM-DD można porównywać jak zwykły tekst.
export function isValidRange(from, to) {
  const isDay = (text) => typeof text === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(text)
  return isDay(from) && isDay(to) && from <= to
}

// rows to [{ day, label, seconds }] z getRange(). Średnik, BOM i przecinek dziesiętny dla polskiego Excela.
export function usageToCsv(rows, aliases) {
  const lines = ['date;program;alias;seconds;hours']
  for (const { day, label, seconds } of rows) {
    const hours = (seconds / 3600).toFixed(2).replace('.', ',')
    lines.push([day, csvField(label), csvField(aliasOf(aliases, label)), seconds, hours].join(';'))
  }
  return '\ufeff' + lines.join('\r\n') + '\r\n'
}
