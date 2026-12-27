// Projekt nie używa PropTypes.
/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react'
import { getToday, getWeekDays, getWeekLabel, shiftWeek } from '../../../core/date'
import { buildWeek, programsFor } from '../../../core/weekView'
import { toHours } from '../../../core/hours'
import { goalProgress } from '../../../core/dailyGoal'
import { formatAgo } from '../../../core/timeAgo'
import { getDisplayName } from '../../../core/aliases'
import './Time.css'

// Jeden widok zamiast „Dziś” i „Tydzień”. compact to wersja do okienka przy zasobniku.
const format = (day, options) => new Date(day).toLocaleDateString('pl-PL', options)
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)

async function loadWeek(offset) {
  const days = getWeekDays(shiftWeek(offset))
  const [rows, aliases, goal, last] = await Promise.all([
    window.api.getRange(days[0], days[days.length - 1]),
    window.api.getAliases(),
    window.api.getDailyGoal(),
    window.api.getLastActivity()
  ])
  return { offset, week: buildWeek(rows, days, getToday()), aliases, goal, last }
}

function Time({ compact = false }) {
  const [offset, setOffset] = useState(0) // 0 = bieżący tydzień, -1 = poprzedni
  const [picked, setPicked] = useState(undefined) // dzień, null = cały tydzień
  const [data, setData] = useState(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    // Przy szybkim klikaniu strzałek starsza odpowiedź nie może nadpisać nowszej.
    let stale = false
    const load = () =>
      loadWeek(offset)
        .then((result) => {
          if (stale) return
          setData(result)
          setLoadError(false)
        })
        .catch(() => {
          if (!stale) setLoadError(true)
        })
    load()
    const id = setInterval(load, 1000)
    // Okienko przy zasobniku po ponownym otwarciu znów pokazuje dzisiaj.
    const reset = () => {
      if (!compact) return
      setOffset(0)
      setPicked(undefined)
      load()
    }
    window.addEventListener('focus', reset)
    return () => {
      stale = true
      clearInterval(id)
      window.removeEventListener('focus', reset)
    }
  }, [offset, compact])

  function changeWeek(step) {
    setPicked(undefined)
    setOffset((current) => current + step)
  }

  if (loadError) return <p className="load-error">Nie udało się wczytać danych.</p>
  // Po zmianie tygodnia czekamy na nowe dane, żeby nie mignęły stare pod innymi datami.
  if (!data || data.offset !== offset) return null

  const { week, aliases, goal, last } = data
  const today = getToday()
  // Bez wyboru: bieżący tydzień pokazuje dzisiaj, starszy całość.
  const selected = picked !== undefined ? picked : offset === 0 ? today : null
  const day = week.days.find((d) => d.day === selected)
  const shown = day ? day.seconds : week.total
  const programs = programsFor(week, day ? day.day : null)
  const progress = day ? goalProgress(day.seconds, goal) : null
  const max = Math.max(...week.days.map((d) => d.seconds), 1)

  const lines = []
  if (day) {
    lines.push(
      day.day === today
        ? 'Dzisiaj'
        : capitalize(format(day.day, { weekday: 'long', day: 'numeric', month: 'long' }))
    )
    if (progress?.reached) lines.push(`cel ${toHours(goal * 60)} osiągnięty ✓`)
    else if (progress && day.day === today) {
      lines.push(`do celu ${toHours(goal * 60)} zostało ${toHours(progress.remainingSeconds)}`)
    } else if (progress) lines.push(`${progress.percent}% z ${toHours(goal * 60)}`)
  } else {
    lines.push(offset === 0 ? 'Ten tydzień' : 'Cały tydzień')
    lines.push(
      `średnio ${toHours(week.average)} dziennie (z ${week.averageDays} ${
        week.averageDays === 1 ? 'dnia' : 'dni'
      })`
    )
    if (week.best) lines.push(`najlepszy dzień: ${format(week.best, { weekday: 'long' })}`)
  }

  return (
    <div className={compact ? 'time compact' : 'time'}>
      <header className="time-head">
        <div>
          <h1 className="time-total">{toHours(shown)}</h1>
          <p className="time-sub">{lines.join(', ')}</p>
        </div>
        {!compact && (
          <div className="week-nav">
            <button type="button" aria-label="Poprzedni tydzień" onClick={() => changeWeek(-1)}>
              ‹
            </button>
            <span>{getWeekLabel(offset).replace('Bieżący tydzień: ', '')}</span>
            <button
              type="button"
              aria-label="Następny tydzień"
              disabled={offset === 0}
              onClick={() => changeWeek(1)}
            >
              ›
            </button>
          </div>
        )}
      </header>

      {progress && (
        <div className="goal-track" role="img" aria-label={`${progress.percent}% celu`}>
          <div style={{ width: `${progress.percent}%` }} />
        </div>
      )}

      <div className="days">
        {week.days.map((d) => (
          <button
            type="button"
            key={d.day}
            className={d.day === selected ? 'day selected' : 'day'}
            aria-pressed={d.day === selected}
            aria-label={`${format(d.day, { weekday: 'long' })}: ${toHours(d.seconds)}`}
            disabled={d.future}
            onClick={() => setPicked(d.day)}
          >
            {!compact && <span className="day-time">{d.future ? '' : toHours(d.seconds)}</span>}
            <span className="day-bar" style={{ height: `${(d.seconds / max) * 100}%` }}>
              {d.parts.map((part) => (
                <span
                  key={part.label}
                  className={`color-${part.color}`}
                  style={{ flexGrow: part.seconds }}
                />
              ))}
            </span>
            <span className="day-name">{format(d.day, { weekday: 'short' })}</span>
          </button>
        ))}
        <button
          type="button"
          className={selected === null ? 'day week-total selected' : 'day week-total'}
          aria-pressed={selected === null}
          onClick={() => setPicked(null)}
        >
          <span className="day-name">{compact ? 'Razem' : 'Cały tydzień'}</span>
          <strong>{toHours(week.total)}</strong>
        </button>
      </div>

      {programs.length === 0 ? (
        <p className="empty-note">Brak danych.</p>
      ) : (
        <ul className="programs">
          {programs.map((item) => (
            <li key={item.label}>
              <span className={`dot color-${item.color}`} />
              <span className="program-name">{getDisplayName(item.label, aliases)}</span>
              <span className="program-percent">{Math.round((item.seconds / shown) * 100)}%</span>
              <span className="program-time">{toHours(item.seconds)}</span>
            </li>
          ))}
        </ul>
      )}

      {offset === 0 && (
        <p className="time-last">
          {last
            ? `Ostatnia aktywność: ${getDisplayName(last.label, aliases)}, ${formatAgo(last.secondsAgo).toLowerCase()}`
            : 'Brak aktywności od uruchomienia aplikacji.'}
        </p>
      )}
    </div>
  )
}

export default Time
