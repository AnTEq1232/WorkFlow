import { describe, it, expect } from 'vitest'
import { buildRequest, DEFAULT_PORT } from '../browser-extension/request.js'
import { TAB_SERVER_PORT } from '../src/main/tabServer.js'

const tab = { url: 'https://github.com/a/b', title: 'a/b', incognito: false }

describe('buildRequest', () => {
  it('sklada zapytanie z kluczem, adresem i tytulem', () => {
    const request = buildRequest(tab, { key: 'sekret' })
    expect(request.url).toBe(`http://127.0.0.1:${TAB_SERVER_PORT}/tab`)
    expect(request.options.method).toBe('POST')
    expect(request.options.headers).toEqual({ 'X-WorkFlow-Key': 'sekret' })
    expect(JSON.parse(request.options.body)).toEqual({ url: tab.url, title: 'a/b' })
  })

  it('ma ten sam domyslny port co aplikacja', () => {
    expect(DEFAULT_PORT).toBe(TAB_SERVER_PORT)
  })

  it('uzywa portu z ustawien', () => {
    const request = buildRequest(tab, { key: 'k', port: 47822 })
    expect(request.url).toBe('http://127.0.0.1:47822/tab')
  })

  it('nic nie wysyla bez klucza, bez karty i z karty prywatnej', () => {
    expect(buildRequest(tab, {})).toBe(null)
    expect(buildRequest(undefined, { key: 'k' })).toBe(null)
    expect(buildRequest({ ...tab, incognito: true }, { key: 'k' })).toBe(null)
  })
})
