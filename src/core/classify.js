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

  for (const site of rules.sites) {
    if (matchesSiteRule(sample.title, site)) {
      return site
    }
  }

  return null
}
