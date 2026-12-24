import { useEffect, useState } from 'react'
import { toHours } from '../../../core/hours'
import { getFormatDay } from '../../../core/date'
import { formatAgo } from '../../../core/timeAgo'
import { getDisplayName } from '../../../core/aliases'
import { goalProgress } from '../../../core/dailyGoal'
import './Today.css'

function Today() {
  const [items, setItems] = useState([])
  const [last, setLast] = useState(null)
  const [aliases, setAliases] = useState({})
  const [goal, setGoal] = useState(0)

  useEffect(() => {
    const load = () => {
      window.api.getToday().then(setItems)
      window.api.getLastActivity().then(setLast)
      window.api.getAliases().then(setAliases)
      window.api.getDailyGoal().then(setGoal)
    }
    load()
    const id = setInterval(load, 1000)
    return () => clearInterval(id)
  }, [])

  const total = items.reduce((sum, item) => sum + item.seconds, 0)
  const progress = goalProgress(total, goal)

  return (
    <div className="page">
      <header className="page-header">
        <h1>Dziś</h1>
        <p>{getFormatDay()}</p>
      </header>

      <div className="stats">
        <div className="stat-card">
          <span className="stat-label">Razem dzisiaj</span>
          <strong className="stat-value">{toHours(total)}</strong>
          {progress ? (
            <>
              <div className="bar-track goal-track">
                <div className="bar-fill" style={{ width: `${progress.percent}%` }} />
              </div>
              <span className="stat-note">
                {progress.reached
                  ? `cel ${toHours(goal * 60)} osiągnięty ✓`
                  : `${progress.percent}% z ${toHours(goal * 60)}`}
              </span>
            </>
          ) : (
            <span className="stat-note">tylko aktywne okna</span>
          )}
        </div>

        <div className="stat-card">
          <span className="stat-label">Programy w użyciu</span>
          <strong className="stat-value">{items.length}</strong>
          <span className="stat-note">z Twojej listy reguł</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Ostatnia aktywność</span>
          <strong className="stat-value">{last ? formatAgo(last.secondsAgo) : '—'}</strong>
          <span className="stat-note">
            {last ? getDisplayName(last.label, aliases) : 'brak od uruchomienia aplikacji'}
          </span>
        </div>
      </div>

      <div className="card">
        <h2>Czas według programów</h2>
        <ul className="program-list">
          {items.map((item) => {
            const percent = total > 0 ? (item.seconds / total) * 100 : 0
            return (
              <li key={item.label} className="program-row">
                <span className="program-name">{getDisplayName(item.label, aliases)}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${percent}%` }} />
                </div>
                <span className="program-percent">{Math.round(percent)}%</span>
                <span className="program-time">{toHours(item.seconds)}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export default Today
