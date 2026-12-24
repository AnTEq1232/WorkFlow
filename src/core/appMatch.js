// Windows podaje jako nazwę programu opis pliku (np. „Visual Studio Code”),
// dlatego regułę programu porównujemy też z nazwą pliku .exe.
export function getExeName(path) {
  return path ? path.split(/[\\/]/).pop() : ''
}

export function matchesAppRule({ processName, exeName }, rule) {
  const wanted = rule.toLowerCase()
  return [processName, exeName].some((name) => name?.toLowerCase() === wanted)
}
