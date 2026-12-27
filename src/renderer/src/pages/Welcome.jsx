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
        setError('Could not save. Try again.')
      })
  }

  return (
    <main className="welcome">
      <div className="welcome-box">
        <header className="page-header">
          <h1>Welcome to WorkFlow</h1>
          <p>
            The app counts time only in what you choose. Your data stays on your computer, and you
            can change everything later in Settings.
          </p>
        </header>

        <div className="card">
          <h2>Programs</h2>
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
          <h2>Websites</h2>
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
          <h2>Daily goal (optional)</h2>
          <label className="welcome-goal">
            <input
              type="number"
              min="0"
              max="24"
              value={goalHours}
              onChange={(e) => setGoalHours(e.target.value)}
            />
            <span>hours a day, 0 turns the goal off</span>
          </label>
        </div>

        {error && <p className="load-error">{error}</p>}

        <div className="welcome-actions">
          <button type="button" className="btn-ghost" disabled={saving} onClick={() => finish()}>
            Skip
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() => finish({ apps, sites, goalHours })}
          >
            Start
          </button>
        </div>
      </div>
    </main>
  )
}

export default Welcome
