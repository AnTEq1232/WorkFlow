// Ile dni z tygodnia już minęło (razem z dzisiejszym). Przez tyle dzielimy średnią.
// days i today to teksty RRRR-MM-DD, więc można je porównywać wprost.
export function countElapsedDays(days, today) {
  return Math.max(1, days.filter((day) => day <= today).length)
}
