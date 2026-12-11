export function getToday(){
    const today = new Date().toLocaleDateString('sv-SE')

    return today
}

export function getLastDays(n, from = new Date()) {
    const days = []
    for (let i = n - 1; i >= 0; i--) {
        const d = new Date(from)
        d.setDate(d.getDate() - i)
        days.push(d.toLocaleDateString('sv-SE'))
    }
    return days
}