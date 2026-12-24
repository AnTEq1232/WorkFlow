// Eksport reguł i aliasów do pliku.
// rules to { apps: [...], sites: [...] } z getRules(), aliases to { reguła: alias } z getAliases().

// Object.hasOwn, a nie aliases[value], bo reguła o nazwie np. "constructor"
// trafiłaby na wbudowaną funkcję obiektu, a nie na alias.
export function aliasOf(aliases, value) {
  return Object.hasOwn(aliases, value) ? aliases[value] : ''
}

export function rulesToJson(rules, aliases) {
  // Tylko aliasy reguł, które istnieją.
  const used = {}
  for (const value of [...rules.apps, ...rules.sites]) {
    if (Object.hasOwn(aliases, value)) {
      used[value] = aliases[value]
    }
  }
  return JSON.stringify(
    { version: 1, apps: rules.apps, sites: rules.sites, aliases: used },
    null,
    2
  )
}

// Pole z średnikiem, cudzysłowem albo końcem linii idzie w cudzysłowie, a cudzysłów się podwaja.
// Apostrof na początku sprawia, że Excel nie uruchomi takiego tekstu jako formuły.
export function csvField(raw) {
  const text = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
  if (/[;"\r\n]/.test(text)) {
    return '"' + text.replaceAll('"', '""') + '"'
  }
  return text
}

// Średnik i BOM na początku, żeby polski Excel otworzył plik w kolumnach i z polskimi znakami.
export function rulesToCsv(rules, aliases) {
  const lines = ['kind;value;alias']
  for (const kind of ['apps', 'sites']) {
    for (const value of rules[kind]) {
      lines.push([kind, csvField(value), csvField(aliasOf(aliases, value))].join(';'))
    }
  }
  return '\ufeff' + lines.join('\r\n') + '\r\n'
}
