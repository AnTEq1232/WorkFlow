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

export function getFormatDay(date= new Date()){
    const opcje = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }

    const dayFormat = date.toLocaleDateString('pl-PL', opcje)

    return dayFormat
}

export function getCurrentWeekRange(date = new Date()) {
  const formatDate = (d) => {
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    return `${day}-${month}-${year}`;
  };

  // getDay() zwraca: 0 dla niedzieli, 1 dla poniedziałku, ..., 6 dla soboty
  // Zamieniamy na: 0 dla poniedziałku, 1 dla wtorku, ..., 6 dla niedzieli
  const dayOfWeek = (date.getDay() + 6) % 7;

  const monday = new Date(date);
  monday.setDate(date.getDate() - dayOfWeek);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return `od ${formatDate(monday)} do ${formatDate(sunday)}`;
}
