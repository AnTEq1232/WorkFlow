import Versions from './components/Versions'
import electronLogo from './assets/electron.svg'
import { useEffect, useState } from 'react'
import Today from './pages/Today'
import Settings from './pages/Settings'

function App() {

  const [page, setPage] = useState('today')

  return (
    <>
      <button onClick={() => setPage('today')}>Dziś</button>
      <button onClick={() => setPage('settings')}>Ustawienia</button>
      {page === 'today' && <Today />}
      {page === 'settings' && <Settings />}
    </>
  )

}

export default App
