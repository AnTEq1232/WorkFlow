import Database from 'better-sqlite3'

// Tworzy bazę i zwraca funkcje do pracy z nią.
// filename to ścieżka do pliku bazy albo ':memory:' (baza tylko w pamięci, do testów).
const KINDS = ['apps', 'sites']
// Ustawienia związane z tym komputerem: nie trafiają do kopii i przywracanie ich nie rusza.
const LOCAL_SETTINGS = ['autostartInitialized', 'extensionKey']
export function createDb(filename) {
  const db = new Database(filename)

  // Tabela: dla każdej pary (dzień, nazwa) trzymamy sumę sekund.
  db.exec(`CREATE TABLE IF NOT EXISTS usage (
            day TEXT NOT NULL,
            label TEXT NOT NULL,
            seconds INTEGER NOT NULL,
            PRIMARY KEY (day, label)
          )`)

  db.exec(`CREATE TABLE IF NOT EXISTS rules (
            kind TEXT NOT NULL,
            value TEXT NOT NULL,
            PRIMARY KEY (kind, value)
          )`)

  db.exec(`CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
          )`)

  // Aliasy: własna nazwa wyświetlana zamiast wartości reguły.
  db.exec(`CREATE TABLE IF NOT EXISTS aliases (
            label TEXT PRIMARY KEY,
            alias TEXT NOT NULL
          )`)

  return {
    // Dodaje sekundy. Jeśli wpis dla tego dnia i nazwy już jest, zwiększa jego sumę.
    addSeconds(day, label, seconds) {
      db.prepare(
        `INSERT INTO usage (day, label, seconds) VALUES (?, ?, ?)
         ON CONFLICT(day, label) DO UPDATE SET seconds = seconds + excluded.seconds`
      ).run(day, label, seconds)
    },

    // Zwraca listę { label, seconds } dla jednego dnia.
    getDay(day) {
      return db.prepare('SELECT label, seconds FROM usage WHERE day = ?').all(day)
    },

    getRange(from, to) {
      return db
        .prepare(
          'SELECT day, label, seconds FROM usage WHERE day BETWEEN ? AND ? ORDER BY day, label'
        )
        .all(from, to)
    },

    getRules() {
      const rows = db.prepare('SELECT kind, value FROM rules').all()
      const result = { apps: [], sites: [] }
      for (const row of rows) {
        result[row.kind].push(row.value)
      }
      return result
    },

    addRule(kind, value) {
      if (!KINDS.includes(kind)) throw new Error('Invalid kind')
      return db.prepare('INSERT OR IGNORE INTO rules (kind, value) VALUES (?,?)').run(kind, value) // run wykonuje zmiane (insert update delete), a all() zwraca liste (SELECT)
    },

    removeRule(kind, value) {
      if (!KINDS.includes(kind)) throw new Error('Invalid kind')
      const result = db.prepare('DELETE FROM rules WHERE kind = ? AND value = ?').run(kind, value)
      // Alias kasujemy tylko, gdy coś usunięto i żadna reguła nie ma już tej nazwy.
      if (result.changes > 0 && !db.prepare('SELECT 1 FROM rules WHERE value = ?').get(value)) {
        db.prepare('DELETE FROM aliases WHERE label = ?').run(value)
      }
      return result
    },

    // Zmienia wartość reguły i przenosi za nią historię oraz alias.
    // Zwraca { ok: true } albo { ok: false, reason: 'empty' | 'missing' | 'exists' }.
    updateRule(kind, oldValue, newValue) {
      if (!KINDS.includes(kind)) throw new Error('Invalid kind')
      const next = newValue.trim()
      if (next === '') return { ok: false, reason: 'empty' }
      if (next === oldValue) return { ok: true }
      if (!db.prepare('SELECT 1 FROM rules WHERE kind = ? AND value = ?').get(kind, oldValue)) {
        return { ok: false, reason: 'missing' }
      }
      // Wartość jest kluczem aliasu i historii, więc musi być unikalna między rodzajami.
      if (db.prepare('SELECT 1 FROM rules WHERE value = ?').get(next)) {
        return { ok: false, reason: 'exists' }
      }

      // Transakcja: zmienia się wszystko albo nic.
      const move = db.transaction(() => {
        db.prepare('UPDATE rules SET value = ? WHERE kind = ? AND value = ?').run(
          next,
          kind,
          oldValue
        )
        // Historia: przenosimy z sumowaniem, bo w jednym dniu mogą być oba wpisy.
        db.prepare(
          `INSERT INTO usage (day, label, seconds)
           SELECT day, ?, seconds FROM usage WHERE label = ?
           ON CONFLICT(day, label) DO UPDATE SET seconds = seconds + excluded.seconds`
        ).run(next, oldValue)
        db.prepare('DELETE FROM usage WHERE label = ?').run(oldValue)
        db.prepare('UPDATE aliases SET label = ? WHERE label = ?').run(next, oldValue)
      })
      move()
      return { ok: true }
    },

    // Zwraca obiekt { label: alias }.
    getAliases() {
      const rows = db.prepare('SELECT label, alias FROM aliases').all()
      return Object.fromEntries(rows.map((row) => [row.label, row.alias]))
    },

    // Pusty alias (po trim) kasuje wpis, niepusty zapisuje lub nadpisuje.
    setAlias(label, alias) {
      const trimmed = alias.trim()
      if (trimmed === '') {
        db.prepare('DELETE FROM aliases WHERE label = ?').run(label)
        return
      }
      db.prepare(
        `INSERT INTO aliases (label, alias) VALUES (?, ?)
         ON CONFLICT(label) DO UPDATE SET alias = excluded.alias`
      ).run(label, trimmed)
    },

    // Wszystkie dane do pełnej kopii.
    dump() {
      const settings = db
        .prepare('SELECT key, value FROM settings')
        .all()
        .filter((row) => !LOCAL_SETTINGS.includes(row.key))
      return {
        usage: db.prepare('SELECT day, label, seconds FROM usage ORDER BY day, label').all(),
        rules: this.getRules(),
        aliases: this.getAliases(),
        settings: Object.fromEntries(settings.map((row) => [row.key, row.value]))
      }
    },

    // Zastępuje wszystkie dane danymi z kopii. Transakcja: wszystko albo nic.
    restore: db.transaction(({ usage, rules, aliases, settings }) => {
      const kept = LOCAL_SETTINGS.map(() => '?').join(',')
      db.prepare('DELETE FROM usage').run()
      db.prepare('DELETE FROM rules').run()
      db.prepare('DELETE FROM aliases').run()
      db.prepare(`DELETE FROM settings WHERE key NOT IN (${kept})`).run(...LOCAL_SETTINGS)

      const addUsage = db.prepare('INSERT INTO usage (day, label, seconds) VALUES (?, ?, ?)')
      for (const row of usage) addUsage.run(row.day, row.label, row.seconds)
      const addRule = db.prepare('INSERT INTO rules (kind, value) VALUES (?, ?)')
      for (const kind of KINDS) {
        for (const value of rules[kind]) addRule.run(kind, value)
      }
      const addAlias = db.prepare('INSERT INTO aliases (label, alias) VALUES (?, ?)')
      for (const [label, alias] of Object.entries(aliases)) addAlias.run(label, alias)
      const addSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)')
      for (const [key, value] of Object.entries(settings)) {
        if (!LOCAL_SETTINGS.includes(key)) addSetting.run(key, value)
      }
    }),

    // Ustawienia: wartości są tekstem, liczby zamienia wywołujący (np. Number(...)).
    getSetting(key, defaultValue) {
      const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key)
      return row ? row.value : defaultValue
    },

    setSetting(key, value) {
      db.prepare(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      ).run(key, String(value))
    }
  }
}
