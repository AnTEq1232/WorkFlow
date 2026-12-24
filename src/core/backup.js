// Pełna kopia danych: czas, reguły, aliasy i ustawienia w jednym pliku JSON.
// Przywracanie zastępuje wszystko, więc jeden zły wpis odrzuca cały plik.

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x)
const isName = (x) => typeof x === 'string' && x !== ''
const isTextMap = (x) => isObject(x) && Object.values(x).every((v) => typeof v === 'string')
const isNameList = (x) => Array.isArray(x) && x.every(isName) && new Set(x).size === x.length

const isUsageRow = (row) =>
  isObject(row) &&
  typeof row.day === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(row.day) &&
  isName(row.label) &&
  Number.isInteger(row.seconds) &&
  row.seconds >= 0

export function backupToJson({ usage, rules, aliases, settings }) {
  return JSON.stringify(
    { app: 'workflow', type: 'backup', version: 1, usage, rules, aliases, settings },
    null,
    2
  )
}

export function parseBackup(text) {
  let file
  try {
    file = JSON.parse(text)
  } catch {
    throw new Error('Invalid file')
  }

  const valid =
    isObject(file) &&
    file.app === 'workflow' &&
    file.type === 'backup' &&
    file.version === 1 &&
    Array.isArray(file.usage) &&
    file.usage.every(isUsageRow) &&
    new Set(file.usage.map((r) => JSON.stringify([r.day, r.label]))).size === file.usage.length &&
    isObject(file.rules) &&
    isNameList(file.rules.apps) &&
    isNameList(file.rules.sites) &&
    isTextMap(file.aliases) &&
    isTextMap(file.settings)

  if (!valid) throw new Error('Invalid file')

  return {
    usage: file.usage.map(({ day, label, seconds }) => ({ day, label, seconds })),
    rules: { apps: file.rules.apps, sites: file.rules.sites },
    aliases: file.aliases,
    settings: file.settings
  }
}
