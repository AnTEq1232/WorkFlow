import { matchesSiteRule } from './siteRule.js'

export function classify(sample, rules, idleSeconds, idleLimitSeconds) {
  if (idleSeconds >= idleLimitSeconds) {
    return null
  }

  for (const app of rules.apps) {
    if (app.toLowerCase() === sample.processName.toLowerCase()) {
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
