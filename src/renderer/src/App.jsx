import { useEffect, useState } from 'react'
import Time from './pages/Time'
import Settings from './pages/Settings'
import Welcome from './pages/Welcome'

function App() {
  const [page, setPage] = useState('time')
  const [welcome, setWelcome] = useState(null) // null = jeszcze nie wiadomo

  useEffect(() => {
    window.api
      .needsOnboarding()
      .then(setWelcome)
      .catch(() => setWelcome(false))
  }, [])

  if (welcome === null) return null
  if (welcome) return <Welcome onDone={() => setWelcome(false)} />

  return (
    <div className="app">
      <header className="topbar">
        <span className="logo">WorkFlow</span>
        <nav className="tabs">
          <button
            type="button"
            className={page === 'time' ? 'tab active' : 'tab'}
            onClick={() => setPage('time')}
          >
            Czas
          </button>
          <button
            type="button"
            className={page === 'settings' ? 'tab active' : 'tab'}
            onClick={() => setPage('settings')}
          >
            Ustawienia
          </button>
        </nav>
      </header>
      <main className="main">
        {page === 'time' && <Time />}
        {page === 'settings' && <Settings />}
      </main>
    </div>
  )
}

export default App
