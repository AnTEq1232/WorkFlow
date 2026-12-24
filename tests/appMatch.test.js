import { describe, it, expect } from 'vitest'
import { matchesAppRule, getExeName } from '../src/core/appMatch.js'
import { classify } from '../src/core/classify.js'
import { isCovered } from '../src/core/recentWindows.js'

// Tak Windows opisuje okno VS Code: nazwa to opis pliku, a nie nazwa .exe.
const vsCode = { processName: 'Visual Studio Code', exeName: 'Code.exe', title: 'db.js' }

describe('reguły programów', () => {
  it('wyciąga nazwę pliku ze ścieżki Windows', () => {
    expect(getExeName('C:\\Programs\\Microsoft VS Code\\Code.exe')).toBe('Code.exe')
    expect(getExeName(undefined)).toBe('')
  })

  it('pasuje po nazwie programu i po nazwie pliku, bez względu na wielkość liter', () => {
    expect(matchesAppRule(vsCode, 'visual studio code')).toBe(true)
    expect(matchesAppRule(vsCode, 'code.exe')).toBe(true)
    expect(matchesAppRule(vsCode, 'notepad.exe')).toBe(false)
  })

  it('działa bez nazwy pliku', () => {
    expect(matchesAppRule({ processName: 'Code.exe' }, 'Code.exe')).toBe(true)
  })

  it('classify liczy regułę zapisaną jako plik .exe', () => {
    expect(classify(vsCode, { apps: ['Code.exe'], sites: [] }, 0, 300)).toBe('Code.exe')
  })

  it('lista ostatnich okien oznacza regułę .exe i regułę strony z gwiazdką jako dodane', () => {
    expect(isCovered(vsCode, { apps: ['Code.exe'], sites: [] })).toBe(true)
    const page = { processName: 'Brave', title: 'PR · AnTEq1232/WorkFlow · GitHub' }
    expect(isCovered(page, { apps: [], sites: ['anteq*github'] })).toBe(true)
  })
})
