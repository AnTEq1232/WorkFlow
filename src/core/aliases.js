// Zwraca nazwę do wyświetlenia: alias reguły albo sam label, gdy aliasu nie ma.
// aliases może być undefined, zanim dane wczytają się z bazy.
export function getDisplayName(label, aliases) {
  return aliases?.[label] ?? label
}
