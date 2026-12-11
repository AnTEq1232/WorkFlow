export function sumByDay(rows, days){
    return days.map((day) => {
        const seconds = rows
            .filter((row) => row.day === day)
            .reduce((sum, row) => sum + row.seconds, 0)
        return {day, seconds}
    })
}