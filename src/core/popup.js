// Małe okno przy ikonie w zasobniku: gdzie je postawić i kiedy otworzyć.

const MARGIN = 8

// Okno wyśrodkowane na ikonie, przy tej krawędzi obszaru roboczego, po której jest pasek zadań.
export function getPopupPosition(tray, workArea, size) {
  const centered = tray.x + tray.width / 2 - size.width / 2
  const minX = workArea.x + MARGIN
  const maxX = workArea.x + workArea.width - size.width - MARGIN
  const trayBelow = tray.y + tray.height / 2 > workArea.y + workArea.height / 2
  return {
    x: Math.round(Math.max(minX, Math.min(centered, maxX))),
    y: trayBelow ? workArea.y + workArea.height - size.height - MARGIN : workArea.y + MARGIN
  }
}

// Klik w ikonę najpierw odbiera oknu fokus (i je chowa), więc zaraz po tym nie otwieramy go znowu.
export function shouldOpenPopup(visible, hiddenByBlurAt, now) {
  return !visible && now - hiddenByBlurAt > 250
}
