import { useEffect, useState } from 'react'
import { formatAgo } from '../../../core/timeAgo'

const STATUS = {
  connected: 'Połączone',
  silent: 'Brak sygnału (Brave zamknięty albo rozszerzenie wyłączone)',
  never: 'Jeszcze niepołączone',
  portBusy: 'Port jest zajęty przez inny program. Uruchom WorkFlow ponownie.'
}

// Karta w Ustawieniach: instalacja rozszerzenia i stan połączenia.
function ExtensionCard() {
  const [info, setInfo] = useState(null)
  const [copied, setCopied] = useState(false)
  const [folderError, setFolderError] = useState(false)

  useEffect(() => {
    const load = () => window.api.getExtensionInfo().then(setInfo)
    load()
    const id = setInterval(load, 5000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(id)
  }, [copied])

  if (!info) return null

  function handleCopy() {
    window.api.copyExtensionKey().then(() => setCopied(true))
  }

  function handleOpenFolder() {
    window.api.openExtensionFolder().then((ok) => setFolderError(!ok))
  }

  return (
    <section className="section">
      <div className="card-head">
        <h2>Rozszerzenie przeglądarki</h2>
        <span className="card-caption" role="status">
          {STATUS[info.status]}
          {info.ago !== null && ` · ostatni sygnał: ${formatAgo(info.ago)}`}
        </span>
      </div>
      <ol className="extension-steps">
        <li>
          W Brave otwórz <code>brave://extensions</code> i włącz „Tryb programisty”.
        </li>
        <li>
          Kliknij „Załaduj rozpakowane” i wskaż folder rozszerzenia.
          <button type="button" className="btn-secondary" onClick={handleOpenFolder}>
            Otwórz folder
          </button>
        </li>
        <li>
          W opcjach rozszerzenia wklej klucz i zapisz.
          <button type="button" className="btn-secondary" onClick={handleCopy}>
            Kopiuj klucz
          </button>
          {copied && <span className="card-caption">skopiowano ✓</span>}
        </li>
        {info.customPort && <li>W polu „Port” wpisz {info.customPort}.</li>}
      </ol>
      {folderError && <p className="rule-error">Nie udało się otworzyć folderu.</p>}
      <p className="card-hint">
        Dzięki rozszerzeniu reguły stron porównują adres karty, a nie tylko tytuł okna. Adres
        zostaje na tym komputerze.
      </p>
    </section>
  )
}

export default ExtensionCard
