// Sprawdza, czy tytuł okna pasuje do reguły strony.
// Wielkość liter nie ma znaczenia. Gwiazdka (*) oznacza dowolny tekst, także pusty,
// a kolejność części reguły ma znaczenie. Dopasowanie jest typu "zawiera",
// więc gwiazdki na brzegach niczego nie zmieniają. Pozostałe znaki są zwykłe.
export function matchesSiteRule(title, rule) {
  const text = title.toLowerCase()
  const parts = rule
    .toLowerCase()
    .split('*')
    .filter((part) => part !== '')

  // Reguła bez żadnego znaku poza * nic nie łapie, żeby pomyłka nie liczyła każdego okna.
  if (parts.length === 0) {
    return false
  }

  let position = 0
  for (const part of parts) {
    const index = text.indexOf(part, position)
    if (index === -1) {
      return false
    }
    // Następną część szukamy dopiero za tą, żeby się nie nakładały.
    position = index + part.length
  }
  return true
}
