export function formatAgo(seconds) {
  if (seconds < 15) {
    return 'Now'
  }
  if (seconds < 60) {
    return 'Just now'
  }
  if (seconds < 3600) {
    return `${Math.floor(seconds / 60)} min ago`
  }
  return `${Math.floor(seconds / 3600)} h ago`
}
