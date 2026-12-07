import Database from 'better-sqlite3'

// Tworzy bazę i zwraca funkcje do pracy z nią.
// filename to ścieżka do pliku bazy albo ':memory:' (baza tylko w pamięci, do testów).
export function createDb(filename) {
  const db = new Database(filename)

  // Tabela: dla każdej pary (dzień, nazwa) trzymamy sumę sekund.
  db.exec(`
    CREATE TABLE IF NOT EXISTS usage (
      day TEXT NOT NULL,
      label TEXT NOT NULL,
      seconds INTEGER NOT NULL,
      PRIMARY KEY (day, label)
    )
  `)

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

    getRange(from, to){
      return db.prepare('SELECT day, label, seconds FROM usage WHERE day BETWEEN ? AND ? ORDER BY day, label').all(from,to)
    }
  }
}
