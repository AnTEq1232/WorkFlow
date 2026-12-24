import { Tray, Menu, app } from 'electron'
import { trayTooltip } from '../core/trayTooltip.js'
import { parseStoredGoal } from '../core/dailyGoal.js'

export function createTray(icon, mainWindow, pause, onPauseChange) {
  const tray = new Tray(icon)

  const menu = Menu.buildFromTemplate([
    {
      label: 'Otwórz WorkFlow',
      click: () => {
        mainWindow.show()
      }
    },
    {
      label: 'Wstrzymaj liczenie',
      type: 'checkbox',
      checked: pause.isPaused(),
      click: (item) => {
        pause.set(item.checked)
        onPauseChange()
      }
    },
    {
      label: 'Zamknij',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setToolTip('WorkFlow')
  tray.setContextMenu(menu)
  return tray
}

// Odświeża podpowiedź ikony czasem z dzisiaj (i celem, jeśli jest ustawiony).
export function updateTrayTooltip(tray, db, today, paused) {
  const total = db.getDay(today).reduce((sum, row) => sum + row.seconds, 0)
  const goal = parseStoredGoal(db.getSetting('dailyGoalMinutes', '0'))
  tray.setToolTip(trayTooltip(total, goal, paused))
}
