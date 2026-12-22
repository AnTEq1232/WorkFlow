// Import reguł z pliku JSON (takiego jak z rulesToJson).
// Zwraca { items, invalid }: items to [{ kind, value, alias }] (alias '' gdy go nie ma),
// invalid to liczba odrzuconych pozycji. Plik w złym formacie rzuca Error('Invalid file').

// Alias tylko z własnego klucza obiektu aliases (nie z prototypu) i tylko gdy jest tekstem.
function aliasFrom(aliases, value) {
  if (aliases === null || typeof aliases !== 'object' || Array.isArray(aliases)) {
    return ''
  }
  if (!Object.hasOwn(aliases, value) || typeof aliases[value] !== 'string') {
    return ''
  }
  return aliases[value].trim()
}

export function parseRulesJson(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Invalid file')
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid file')
  }

  const items = []
  let invalid = 0
  for (const kind of ['apps', 'sites']) {
    const list = data[kind] ?? []
    if (!Array.isArray(list)) throw new Error('Invalid file')
    for (const raw of list) {
      const value = typeof raw === 'string' ? raw.trim() : ''
      if (value === '') {
        invalid++
        continue
      }
      items.push({ kind, value, alias: aliasFrom(data.aliases, value) })
    }
  }
  return { items, invalid }
}
