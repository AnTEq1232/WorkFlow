// Karta przeglądarki przysłana przez rozszerzenie. Adres trzymamy tylko w pamięci.
const EXTENSION_BROWSERS = ['brave.exe']

// Zwraca { url, title } albo null. Z adresu zostaje domena i ścieżka: parametry i kotwica
// nie są potrzebne do reguł, a mogą zawierać wyszukiwane hasła i tokeny.
export function parseTab(text) {
  try {
    const { url, title } = JSON.parse(text)
    if (typeof url !== 'string' || typeof title !== 'string' || title === '') {
      return null
    }
    const { protocol, host, pathname } = new URL(url)
    if (protocol !== 'http:' && protocol !== 'https:') {
      return null
    }
    return { url: host + pathname, title }
  } catch {
    return null
  }
}

// Adres pasuje do aktywnego okna tylko, gdy to przeglądarka z rozszerzeniem i jej tytuł
// zaczyna się od tytułu karty. Chroni to przed starym adresem, np. w oknie prywatnym.
export function urlForSample({ exeName, title }, tab) {
  const fromExtension = EXTENSION_BROWSERS.includes(exeName?.toLowerCase())
  return fromExtension && tab && title.startsWith(tab.title) ? tab.url : null
}
