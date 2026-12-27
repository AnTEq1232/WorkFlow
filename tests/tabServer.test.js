import { describe, it, expect, afterEach } from 'vitest'
import { createTabServer } from '../src/main/tabServer.js'

let server

async function start() {
  server = createTabServer({ key: 'sekret', port: 0 })
  const port = await server.ready
  return `http://127.0.0.1:${port}/tab`
}

const body = JSON.stringify({ url: 'https://github.com/a', title: 'a' })
const send = (url, key, text = body) =>
  fetch(url, { method: 'POST', headers: { 'X-WorkFlow-Key': key }, body: text })

afterEach(() => server.close())

describe('tabServer', () => {
  it('zapamietuje karte wyslana z dobrym kluczem', async () => {
    const url = await start()
    expect((await send(url, 'sekret')).status).toBe(204)
    expect(server.getTab()).toEqual({ url: 'github.com/a', title: 'a' })
  })

  it('pamieta, kiedy rozszerzenie ostatnio sie odezwalo', async () => {
    const url = await start()
    expect(server.getState()).toEqual({ listening: true, lastSeen: null })
    await send(url, 'zly')
    expect(server.getState().lastSeen).toBe(null)
    const before = Date.now()
    await send(url, 'sekret')
    expect(server.getState().lastSeen).toBeGreaterThanOrEqual(before)
  })

  it('odrzuca zly klucz', async () => {
    const url = await start()
    expect((await send(url, 'zly')).status).toBe(401)
    expect(server.getTab()).toBe(null)
  })

  it('inna karta (np. brave://) kasuje poprzednia', async () => {
    const url = await start()
    await send(url, 'sekret')
    await send(url, 'sekret', '{"url":"brave://settings","title":"Ustawienia"}')
    expect(server.getTab()).toBe(null)
  })

  it('odrzuca za duze zapytanie', async () => {
    const url = await start()
    expect((await send(url, 'sekret', 'x'.repeat(20000))).status).toBe(413)
  })

  it('zna tylko POST /tab', async () => {
    const url = await start()
    expect((await fetch(url)).status).toBe(404)
  })

  it('zajety port nie wywraca aplikacji', async () => {
    const url = await start()
    const second = createTabServer({ key: 'x', port: Number(new URL(url).port) })
    expect(await second.ready).toBe(null)
    expect(second.getState().listening).toBe(false)
    second.close()
  })
})
