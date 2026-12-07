export function getToday(){
    const today = new Date().toLocaleDateString('sv-SE')

    return today
}