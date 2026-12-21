import { describe, it, expect } from 'vitest'
import { matchesSiteRule } from '../src/core/siteRule.js'

describe('matchesSiteRule', () => {
  it('regula bez gwiazdki pasuje, gdy tytul zawiera fragment', () => {
    expect(matchesSiteRule('AnTEq1232/WorkFlow – GitHub – Brave', 'GitHub')).toBe(true)
  })

  it('wielkosc liter nie ma znaczenia', () => {
    expect(matchesSiteRule('GitHub', 'github')).toBe(true)
  })

  it('gwiazdka oznacza dowolny tekst pomiedzy czesciami', () => {
    expect(matchesSiteRule('GitHub: AnTEq1232/WorkFlow', 'github*workflow')).toBe(true)
  })

  it('kolejnosc czesci ma znaczenie', () => {
    expect(matchesSiteRule('GitHub: AnTEq1232/WorkFlow', 'workflow*github')).toBe(false)
  })

  it('gwiazdki na brzegach niczego nie zmieniaja', () => {
    expect(matchesSiteRule('Moj GitHub w Brave', '*github*')).toBe(true)
  })

  it('kilka gwiazdek dopasowuje czesci po kolei', () => {
    expect(matchesSiteRule('a-b-c', 'a*b*c')).toBe(true)
    expect(matchesSiteRule('a-c-b', 'a*b*c')).toBe(false)
  })

  it('czesci sie nie nakladaja', () => {
    expect(matchesSiteRule('ab', 'ab*ab')).toBe(false)
    expect(matchesSiteRule('ab-ab', 'ab*ab')).toBe(true)
  })

  it('znaki specjalne sa zwykle', () => {
    expect(matchesSiteRule('C++ reference', 'c++')).toBe(true)
    expect(matchesSiteRule('axb', 'a.b')).toBe(false)
  })

  it('same gwiazdki lub pusta regula nic nie lapia', () => {
    expect(matchesSiteRule('GitHub', '*')).toBe(false)
    expect(matchesSiteRule('GitHub', '**')).toBe(false)
    expect(matchesSiteRule('GitHub', '')).toBe(false)
  })
})
