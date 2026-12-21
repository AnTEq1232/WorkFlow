import Database from 'better-sqlite3'

// Tworzy bazę i zwraca funkcje do pracy z nią.
// filename to ścieżka do pliku bazy albo ':memory:' (baza tylko w pamięci, do testów).
const KINDS = ['apps', 'sites']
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
      // Razem z regułą kasujemy jej alias, żeby nic nie zostawało.
      db.prepare('DELETE FROM aliases WHERE label = ?').run(value)
      return db.prepare('DELETE FROM rules WHERE kind = ? AND value = ?').run(kind, value)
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
