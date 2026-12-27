import { useEffect, useState } from 'react'
import { formatAgo } from '../../../core/timeAgo'

const STATUS = {
  connected: 'Connected',
  silent: 'No signal (Brave is closed or the extension is off)',
  never: 'Not connected yet',
  portBusy: 'The port is used by another program. Restart WorkFlow.'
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
        <h2>Browser extension</h2>
        <span className="card-caption" role="status">
          {STATUS[info.status]}
          {info.ago !== null && ` · last signal: ${formatAgo(info.ago)}`}
        </span>
      </div>
      <ol className="extension-steps">
        <li>
          In Brave open <code>brave://extensions</code> and turn on “Developer mode”.
        </li>
        <li>
          Click “Load unpacked” and choose the extension folder.
          <button type="button" className="btn-secondary" onClick={handleOpenFolder}>
            Open folder
          </button>
        </li>
        <li>
          Paste the key into the extension options and save.
          <button type="button" className="btn-secondary" onClick={handleCopy}>
            Copy key
          </button>
          {copied && <span className="card-caption">copied ✓</span>}
        </li>
        {info.customPort && <li>Enter {info.customPort} in the “Port” field.</li>}
      </ol>
      {folderError && <p className="rule-error">Could not open the folder.</p>}
      <p className="card-hint">
        With the extension, website rules check the tab address, not only the window title. The
        address stays on this computer.
      </p>
    </section>
  )
}

export default ExtensionCard
