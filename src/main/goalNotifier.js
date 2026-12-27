import { Notification } from 'electron'
import { parseStoredGoal, shouldNotifyGoal } from '../core/dailyGoal.js'
import { toHours } from '../core/hours.js'

// Zwraca funkcję wywoływaną przy każdym pomiarze: pokazuje jedno powiadomienie dziennie po osiągnięciu celu.
export function createGoalNotifier(db, icon) {
  return (today) => {
    const goal = parseStoredGoal(db.getSetting('dailyGoalMinutes', '0'))
    const total = db.getDay(today).reduce((sum, row) => sum + row.seconds, 0)
    if (!shouldNotifyGoal(total, goal, db.getSetting('goalNotifiedDay'), today)) {
      return
    }
    // Dzień zapisujemy w bazie, żeby restart aplikacji nie powtórzył powiadomienia.
    db.setSetting('goalNotifiedDay', today)
    new Notification({
      title: 'Daily goal reached',
      body: `You have ${toHours(goal * 60)} of work today. Well done!`,
      icon
    }).show()
  }
}
