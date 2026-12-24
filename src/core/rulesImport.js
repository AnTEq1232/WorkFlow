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

// Dzieli tekst CSV na wiersze i pola. W cudzysłowie separator i nowa linia są zwykłym tekstem,
// a "" w cudzysłowie to jeden cudzysłów.
function splitCsv(text, separator) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += c
      }
    } else if (c === '"') {
      inQuotes = true
    } else if (c === separator) {
      row.push(field)
      field = ''
    } else if (c === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (c !== '\r') {
      field += c
    }
  }
  // Ostatni wiersz bez końca linii.
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows
}

// Zdejmuje apostrof dodany przy eksporcie przed znakiem, który zaczyna formułę.
function unescapeCell(cell) {
  return (cell ?? '').trim().replace(/^'(?=[=+\-@])/, '')
}

// Import reguł z pliku CSV (takiego jak z rulesToCsv). Zwraca { items, invalid } jak parseRulesJson.
// Separator (; albo ,) rozpoznaje z nagłówka, a kolumny po nazwach, więc kolejność jest dowolna.
export function parseRulesCsv(text) {
  const clean = text.replace(/^\ufeff/, '')
  const firstLine = clean.split('\n')[0]
  const separator = firstLine.includes(';') ? ';' : ','
  const rows = splitCsv(clean, separator).filter((row) => row.some((cell) => cell.trim() !== ''))
  if (rows.length === 0) throw new Error('Invalid file')

  const header = rows[0].map((name) => name.trim().toLowerCase())
  const kindAt = header.indexOf('kind')
  const valueAt = header.indexOf('value')
  const aliasAt = header.indexOf('alias')
  if (kindAt === -1 || valueAt === -1) throw new Error('Invalid file')

  const items = []
  let invalid = 0
  for (const row of rows.slice(1)) {
    const kind = (row[kindAt] ?? '').trim().toLowerCase()
    const value = unescapeCell(row[valueAt])
    if (!['apps', 'sites'].includes(kind) || value === '') {
      invalid++
      continue
    }
    items.push({ kind, value, alias: aliasAt === -1 ? '' : unescapeCell(row[aliasAt]) })
  }
  return { items, invalid }
}

// Decyduje, które pozycje z pliku dodać. Pomija wartości, które już są w apps albo sites
// (tak jak updateRule, wartość musi być unikalna między rodzajami), oraz powtórki w pliku.
// Alias istniejącej reguły się nie zmienia. Zwraca { toAdd, skipped }.
export function planImport(items, existing) {
  const taken = new Set([...existing.apps, ...existing.sites])
  const toAdd = []
  let skipped = 0
  for (const item of items) {
    if (taken.has(item.value)) {
      skipped++
      continue
    }
    // Zajmujemy wartość, żeby powtórka z pliku nie przeszła drugi raz.
    taken.add(item.value)
    toAdd.push(item)
  }
  return { toAdd, skipped }
}
