const DEFAULT = 300
const MIN = 30
const MAX = 3600

export function parseIdleLimit(value) {
  const number = Number(value)

  if (!Number.isFinite(number)) {
    return DEFAULT
  }

  const rounded = Math.round(number)

  return Math.max(MIN, Math.min(MAX, rounded))
}
