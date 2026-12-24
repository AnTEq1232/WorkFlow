// Sumuje sekundy z wielu dni dla każdej nazwy, od największej.
export function sumByLabel(rows) {
  const totals = new Map()
  for (const row of rows) {
    totals.set(row.label, (totals.get(row.label) ?? 0) + row.seconds)
  }
  return [...totals]
    .map(([label, seconds]) => ({ label, seconds }))
    .sort((a, b) => b.seconds - a.seconds)
}
