import { describe, it, expect } from 'vitest'
import { parseTab, urlForSample } from '../src/core/browserTab.js'

describe('parseTab', () => {
  it('zostawia domene i sciezke, bez protokolu, parametrow i kotwicy', () => {
    const tab = parseTab('{"url":"https://github.com/a/b?q=1#x","title":"a/b"}')
    expect(tab).toEqual({ url: 'github.com/a/b', title: 'a/b' })
  })

  it('odrzuca bledny JSON i brakujace pola', () => {
    expect(parseTab('nie json')).toBe(null)
    expect(parseTab('null')).toBe(null)
    expect(parseTab('{"url":"https://github.com"}')).toBe(null)
    expect(parseTab('{"url":5,"title":"x"}')).toBe(null)
    expect(parseTab('{"url":"https://github.com","title":""}')).toBe(null)
  })

  it('przyjmuje tylko adresy http i https', () => {
    expect(parseTab('{"url":"brave://settings","title":"x"}')).toBe(null)
    expect(parseTab('{"url":"file:///C:/a.txt","title":"x"}')).toBe(null)
  })
})

describe('urlForSample', () => {
  const tab = { url: 'github.com/a/b', title: 'a/b' }

  it('daje adres, gdy aktywny jest Brave z ta sama karta', () => {
    expect(urlForSample({ exeName: 'brave.exe', title: 'a/b - Brave' }, tab)).toBe(tab.url)
  })

  it('nie daje adresu innemu programowi', () => {
    expect(urlForSample({ exeName: 'Code.exe', title: 'a/b - Visual Studio Code' }, tab)).toBe(null)
  })

  it('nie daje adresu, gdy tytul okna to inna karta', () => {
    expect(urlForSample({ exeName: 'brave.exe', title: 'Nowa karta - Brave' }, tab)).toBe(null)
  })

  it('nie daje adresu, gdy rozszerzenie nic nie wyslalo', () => {
    expect(urlForSample({ exeName: 'brave.exe', title: 'a/b - Brave' }, null)).toBe(null)
  })
})
