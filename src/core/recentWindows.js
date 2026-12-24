import { matchesAppRule } from './appMatch.js'
import { matchesSiteRule } from './siteRule.js'

export function addRecent(list, item, limit = 20) {
  const others = list.filter((o) => o.processName !== item.processName || o.title !== item.title)

  return [item, ...others].slice(0, limit)
}

export function isCovered(item, rules) {
  const appMatch = rules.apps.some((app) => matchesAppRule(item, app))
  const siteMatch = rules.sites.some((site) => matchesSiteRule(item.title, site))

  return appMatch || siteMatch
}
