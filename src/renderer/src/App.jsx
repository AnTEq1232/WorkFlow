import { useEffect, useState } from 'react'
import Today from './pages/Today'
import Settings from './pages/Settings'
import Week from './pages/Week'
import Welcome from './pages/Welcome'

function App() {
  const [page, setPage] = useState('today')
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
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-mark">W</span>
          <span className="logo-name">WorkFlow</span>
        </div>
        <nav className="nav">
          <button
            className={page === 'today' ? 'nav-item active' : 'nav-item'}
            onClick={() => setPage('today')}
          >
            Dziś
          </button>
          <button
            className={page === 'week' ? 'nav-item active' : 'nav-item'}
            onClick={() => setPage('week')}
          >
            Tydzień
          </button>
          <button
            className={page === 'settings' ? 'nav-item active' : 'nav-item'}
            onClick={() => setPage('settings')}
          >
            Ustawienia
          </button>
        </nav>
      </aside>
      <main className="main">
        {page === 'today' && <Today />}
        {page === 'settings' && <Settings />}
        {page === 'week' && <Week />}
      </main>
    </div>
  )
}

export default App
