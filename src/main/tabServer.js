import { createServer } from 'http'
import { parseTab } from '../core/browserTab.js'

export const TAB_SERVER_PORT = 47821
const MAX_BODY = 8192

// Serwer tylko na tym komputerze (127.0.0.1). Przyjmuje POST /tab z kluczem w nagłówku.
export function createTabServer({ key, port = TAB_SERVER_PORT }) {
  let tab = null
  let lastSeen = null

  const server = createServer((request, response) => {
    const reply = (status) => response.writeHead(status).end()

    if (request.method !== 'POST' || request.url !== '/tab') return reply(404)
    if (request.headers['x-workflow-key'] !== key) return reply(401)

    const chunks = []
    let size = 0
    request.on('data', (chunk) => {
      size += chunk.length
      if (size <= MAX_BODY) chunks.push(chunk)
    })
    request.on('end', () => {
      if (size > MAX_BODY) return reply(413)
      lastSeen = Date.now()
      // Karta spoza http(s) kasuje poprzednią, żeby nie liczyć po starym adresie.
      tab = parseTab(Buffer.concat(chunks).toString('utf8'))
      reply(204)
    })
  })

  // Zajęty port: aplikacja działa dalej i liczy po tytułach okien.
  const ready = new Promise((resolve) => {
    server.once('listening', () => resolve(server.address().port))
    server.once('error', () => resolve(null))
  })
  server.listen(port, '127.0.0.1')

  return {
    ready,
    getTab: () => tab,
    getState: () => ({ listening: server.listening, lastSeen }),
    close: () => server.close()
  }
}
