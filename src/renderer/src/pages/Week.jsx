import { useEffect, useState } from 'react'
import { getCurrentWeekRange, getToday, getWeekDays } from '../../../core/date'
import { sumByDay } from '../../../core/sumByDay'
import { sumByLabel } from '../../../core/sumByLabel'
import { toHours } from '../../../core/hours'
import ProgramList from '../components/ProgramList'
import './Week.css'

function Week() {
  const [data, setData] = useState([])
  const [programs, setPrograms] = useState([])
  const [aliases, setAliases] = useState({})
  const [loadError, setLoadError] = useState(false)
  const [aliasError, setAliasError] = useState(false)

  useEffect(() => {
    const days = getWeekDays()
    window.api
      .getRange(days[0], days[days.length - 1])
      .then((rows) => {
        setData(sumByDay(rows, days))
        setPrograms(sumByLabel(rows))
      })
      .catch(() => setLoadError(true))
    window.api
      .getAliases()
      .then(setAliases)
      .catch(() => setAliasError(true))
  }, [])

  const total = data.reduce((sum, item) => sum + item.seconds, 0)
  const max = Math.max(...data.map((d) => d.seconds), 1)
  const best = data.reduce((a, b) => (b.seconds > a.seconds ? b : a), data[0])
  const hasBest = best && best.seconds > 0
  const dayName = hasBest ? new Date(best.day).toLocaleDateString('pl-PL', { weekday: 'long' }) : ''
  const bestLabel = hasBest ? dayName.charAt(0).toUpperCase() + dayName.slice(1) : '—'

  const today = getToday()
  const barClass = (item) => {
    if (item.day === today) return 'chart-bar today'
    if (item.seconds === 0) return 'chart-bar empty'
    return 'chart-bar'
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Tydzień</h1>
        <p>{getCurrentWeekRange()}</p>
      </header>

      {loadError && <p className="load-error">Nie udało się wczytać danych z tego tygodnia.</p>}
      {aliasError && <p className="load-error">Nie udało się wczytać własnych nazw.</p>}

      <div className="stats">
        <div className="stat-card">
          <span className="stat-label">Razem w tygodniu</span>
          <strong className="stat-value">{loadError ? '—' : toHours(total)}</strong>
          <span className="stat-note">suma z 7 dni</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Średnio na dzień</span>
          <strong className="stat-value">{loadError ? '—' : toHours(total / 7)}</strong>
          <span className="stat-note">liczone z wszystkich 7 dni</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Najlepszy dzień</span>
          <strong className="stat-value">{bestLabel}</strong>
          <span className="stat-note">{hasBest ? toHours(best.seconds) : 'brak danych'}</span>
        </div>
      </div>
      <div className="card">
        <h2>Godziny dzień po dniu</h2>
        <div className="chart">
          {data.map((item) => (
            <div className="chart-col" key={item.day}>
              <span className="chart-hours">{toHours(item.seconds)}</span>
              <div className="chart-track">
                <div
                  className={barClass(item)}
                  style={{ height: `${(item.seconds / max) * 100}%` }}
                />
              </div>
              <span className="chart-day">
                {new Date(item.day).toLocaleDateString('pl-PL', { weekday: 'short' })}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h2>Czas według programów</h2>
        {programs.length === 0 ? (
          <p className="empty-note">
            {loadError ? 'Brak możliwości odczytu.' : 'Brak danych w tym tygodniu.'}
          </p>
        ) : (
          <ProgramList items={programs} aliases={aliases} />
        )}
      </div>
    </div>
  )
}

export default Week
