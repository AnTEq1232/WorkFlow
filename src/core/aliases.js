// Zwraca nazwę do wyświetlenia: alias reguły albo sam label, gdy aliasu nie ma.
// aliases może być undefined, zanim dane wczytają się z bazy.
export function getDisplayName(label, aliases) {
  // Object.hasOwn, bo aliases['toString'] zwróciłoby wbudowaną funkcję obiektu.
  return aliases && Object.hasOwn(aliases, label) ? (aliases[label] ?? label) : label
}
