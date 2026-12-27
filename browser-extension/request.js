export const DEFAULT_PORT = 47821

// Zapytanie do aplikacji WorkFlow albo null, gdy nie ma czego lub z czym wysłać.
export function buildRequest(tab, { key, port = DEFAULT_PORT }) {
  if (!key || !tab?.url || tab.incognito) {
    return null
  }
  return {
    url: `http://127.0.0.1:${port}/tab`,
    options: {
      method: 'POST',
      headers: { 'X-WorkFlow-Key': key },
      body: JSON.stringify({ url: tab.url, title: tab.title })
    }
  }
}
