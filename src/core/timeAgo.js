export function formatAgo(seconds) {
    if (seconds < 15) {
        return 'Teraz'
    }
    if (seconds < 60) {
        return 'Przed chwilą'
    }
    if (seconds < 3600) {
        return `${Math.floor(seconds / 60)} min temu`
    }
    return `${Math.floor(seconds / 3600)} h temu`
}
