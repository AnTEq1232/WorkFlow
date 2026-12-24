// Projekt nie używa PropTypes.
/* eslint-disable react/prop-types */
import { useState } from 'react'
import { STARTER_APPS, STARTER_SITES } from '../../../core/starterRules'
import './Welcome.css'

// Zaznacza pozycję, a zaznaczoną odznacza.
const toggle = (list, value) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value]

function Welcome({ onDone }) {
  const [apps, setApps] = useState([])
  const [sites, setSites] = useState([])
  const [goalHours, setGoalHours] = useState('0')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function finish(selection) {
    setSaving(true)
    setError('')
    window.api
      .finishOnboarding(selection)
      .then(onDone)
      .catch(() => {
        setSaving(false)
        setError('Nie udało się zapisać. Spróbuj jeszcze raz.')
      })
  }

  return (
    <main className="welcome">
      <div className="welcome-box">
        <header className="page-header">
          <h1>Witaj w WorkFlow</h1>
          <p>
            Aplikacja liczy czas tylko w tym, co wybierzesz. Dane zostają na Twoim komputerze, a
            wszystko zmienisz później w Ustawieniach.
          </p>
        </header>

        <div className="card">
          <h2>Programy</h2>
          <div className="welcome-options">
            {STARTER_APPS.map(({ value, name }) => (
              <label className="check-row" key={value}>
                <input
                  type="checkbox"
                  checked={apps.includes(value)}
                  onChange={() => setApps((list) => toggle(list, value))}
                />
                <span>{name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>Strony</h2>
          <div className="welcome-options">
            {STARTER_SITES.map((site) => (
              <label className="check-row" key={site}>
                <input
                  type="checkbox"
                  checked={sites.includes(site)}
                  onChange={() => setSites((list) => toggle(list, site))}
                />
                <span>{site}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>Cel dzienny (opcjonalnie)</h2>
          <label className="welcome-goal">
            <input
              type="number"
              min="0"
              max="24"
              value={goalHours}
              onChange={(e) => setGoalHours(e.target.value)}
            />
            <span>godzin dziennie, 0 wyłącza cel</span>
          </label>
        </div>

        {error && <p className="load-error">{error}</p>}

        <div className="welcome-actions">
          <button type="button" className="btn-ghost" disabled={saving} onClick={() => finish()}>
            Pomiń
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() => finish({ apps, sites, goalHours })}
          >
            Zacznij
          </button>
        </div>
      </div>
    </main>
  )
}

export default Welcome
