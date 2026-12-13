export function addRecent(list, item, limit = 20) {
  const others = list.filter((o) => o.processName !== item.processName || o.title !== item.title)

  return [item, ...others].slice(0, limit)
}

export function isCovered(item, rules) {
  const process = item.processName.toLowerCase()
  const title = item.title.toLowerCase()

  const appMatch = rules.apps.some((app) => app.toLowerCase() === process)
  const siteMatch = rules.sites.some((site) => title.includes(site.toLowerCase()))

  return appMatch || siteMatch
}
