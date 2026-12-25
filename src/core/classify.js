import { matchesAppRule } from './appMatch.js'
import { matchesSiteRule } from './siteRule.js'

export function classify(sample, rules, idleSeconds, idleLimitSeconds) {
  if (idleSeconds >= idleLimitSeconds) {
    return null
  }

  for (const app of rules.apps) {
    if (matchesAppRule(sample, app)) {
      return app
    }
  }

  // Najpierw adres z rozszerzenia (jeśli jest), potem tytuł okna.
  for (const text of [sample.url, sample.title]) {
    const site = text && rules.sites.find((rule) => matchesSiteRule(text, rule))
    if (site) {
      return site
    }
  }

  return null
}
