import { useEffect, useState } from 'react'
import { isCovered } from '../../../core/recentWindows'
import { splitGoal } from '../../../core/dailyGoal'
import { getToday } from '../../../core/date'
import { aliasOf } from '../../../core/rulesExport'
import ExtensionCard from '../components/ExtensionCard'
import './Settings.css'

const SAVE_ERROR = 'Nie udało się zapisać pliku.'

const USAGE_ERRORS = {
  range: 'Wybierz poprawne daty: „od” nie może być później niż „do”.',
  empty: 'Brak danych z tych dni.',
  write: SAVE_ERROR
}

const BACKUP_ERRORS = {
  write: SAVE_ERROR,
  invalid: 'To nie jest poprawna pełna kopia WorkFlow. Nic nie zmieniono.',
  restore: 'Nie udało się przywrócić kopii. Nic nie zmieniono.'
}

const RULE_ERRORS = {
  empty: 'Nazwa nie może być pusta',
  exists: 'Taka reguła już istnieje',
  missing: 'Tej reguły już nie ma'
}

const THEME_OPTIONS = [
  { value: 'system', label: 'Jak w Windows' },
  { value: 'light', label: 'Jasny' },
  { value: 'dark', label: 'Ciemny' }
]

function Settings() {
  const [rules, setRules] = useState({ apps: [], sites: [] })
  const [text, setText] = useState('')
  const [kind, setKind] = useState('apps')
  const [recent, setRecent] = useState([])
  const [idleMinutes, setIdleMinutes] = useState('5')
  const [idleSaved, setIdleSaved] = useState(false)
  const [autostart, setAutostart] = useState({ enabled: false, available: false })
  const [goalHours, setGoalHours] = useState('0')
  const [goalMinutes, setGoalMinutes] = useState('0')
  const [goalSaved, setGoalSaved] = useState(false)
  const [goalError, setGoalError] = useState('')
  const [goalLoading, setGoalLoading] = useState(true)
  const [usageFrom, setUsageFrom] = useState(() => `${getToday().slice(0, 8)}01`)
  const [usageTo, setUsageTo] = useState(getToday)
  const [usageStatus, setUsageStatus] = useState(null) // { ok, text }
  const [backupMessage, setBackupMessage] = useState('')
  const [backupError, setBackupError] = useState('')
  const [fullStatus, setFullStatus] = useState(null) // { ok, text }
  const [aliases, setAliases] = useState({})
  const [editing, setEditing] = useState(null) // klucz 'rodzaj|wartość', np. 'sites|GitHub'
  const [draft, setDraft] = useState('')
  const [ruleEditing, setRuleEditing] = useState(null) // klucz 'rodzaj|wartość'
  const [ruleDraft, setRuleDraft] = useState('')
  const [ruleError, setRuleError] = useState('')
  const load = () => window.api.getRules().then(setRules)
  const loadRecent = () => window.api.getRecentWindows().then(setRecent)
  const loadAliases = () => window.api.getAliases().then(setAliases)
  const loadIdle = () =>
    window.api.getIdleLimit().then((seconds) => setIdleMinutes(String(seconds / 60)))

  const [theme, setTheme] = useState('system')
  const loadTheme = () => window.api.getTheme().then(setTheme)

  useEffect(() => {
    loadTheme()
  }, [])

  useEffect(() => {
    window.api.getAutostart().then(setAutostart)
  }, [])

  useEffect(() => {
    loadIdle()
  }, [])

  const showGoal = (total) => {
    const { hours, minutes } = splitGoal(total)
    setGoalHours(String(hours))
    setGoalMinutes(String(minutes))
  }

  useEffect(() => {
    window.api
      .getDailyGoal()
      .then(showGoal)
      .catch(() => setGoalError('Nie udało się wczytać celu.'))
      .finally(() => setGoalLoading(false))
  }, [])

  useEffect(() => {
    if (!goalSaved) {
      return
    }
    const id = setTimeout(() => setGoalSaved(false), 2000)
    return () => clearTimeout(id)
  }, [goalSaved])

  useEffect(() => {
    if (!idleSaved) {
      return
    }
    const id = setTimeout(() => setIdleSaved(false), 2000)
    return () => clearTimeout(id)
  }, [idleSaved])

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    loadAliases()
  }, [])

  useEffect(() => {
    loadRecent()
    const id = setInterval(loadRecent, 2000)
    return () => clearInterval(id)
  }, [])

  function handleAutostartChange(e) {
    const enabled = e.target.checked
    window.api
      .setAutostart(enabled)
      .then(() => window.api.getAutostart())
      .then(setAutostart)
  }

  function handleExport(format) {
    setBackupMessage('')
    setBackupError('')
    window.api.exportRules(format).then((result) => {
      if (result.ok) setBackupMessage('Zapisano ✓')
      else if (!result.canceled) setBackupError(SAVE_ERROR)
    })
  }

  function handleExportBackup() {
    setFullStatus(null)
    window.api.exportBackup().then((result) => {
      if (result.canceled) return
      const text = result.ok ? 'Zapisano ✓' : BACKUP_ERRORS[result.reason]
      setFullStatus({ ok: result.ok, text })
    })
  }

  function handleRestoreBackup() {
    setFullStatus(null)
    window.api.restoreBackup().then((result) => {
      if (result.canceled) return
      const text = result.ok ? 'Przywrócono ✓' : BACKUP_ERRORS[result.reason]
      setFullStatus({ ok: result.ok, text })
      if (!result.ok) return
      // Przywrócenie zmienia wszystko, więc wczytujemy ekran od nowa.
      load()
      loadAliases()
      loadIdle()
      loadTheme()
      window.api.getDailyGoal().then(showGoal)
    })
  }

  function handleExportUsage() {
    setUsageStatus(null)
    window.api.exportUsage(usageFrom, usageTo).then((result) => {
      if (result.canceled) return
      const text = result.ok ? 'Zapisano ✓' : USAGE_ERRORS[result.reason]
      setUsageStatus({ ok: result.ok, text })
    })
  }

  function handleImport() {
    setBackupMessage('')
    setBackupError('')
    window.api.importRules().then((result) => {
      if (result.canceled) return
      if (!result.ok) {
        setBackupError('Nieprawidłowy plik. Wybierz plik .json lub .csv z WorkFlow.')
        return
      }
      let message = `Dodano ${result.added}, pominięto ${result.skipped}`
      if (result.invalid > 0) message += `, odrzucono ${result.invalid}`
      setBackupMessage(message)
      // Import mógł dodać reguły i aliasy, więc wczytujemy obie listy na nowo.
      load()
      loadAliases()
    })
  }

  function handleSaveGoal() {
    setGoalError('')
    window.api
      .setDailyGoal(goalHours, goalMinutes)
      .then((saved) => {
        showGoal(saved)
        setGoalSaved(true)
      })
      .catch(() => setGoalError('Nie udało się zapisać celu.'))
  }

  function handleSaveIdle() {
    const seconds = Math.round(Number(idleMinutes) * 60)
    window.api.setIdleLimit(seconds).then((saved) => {
      setIdleMinutes(String(saved / 60))
      setIdleSaved(true)
    })
  }

  function handleRemove(kind, value) {
    // Baza kasuje alias razem z regułą, więc wczytujemy też aliasy.
    window.api.removeRule(kind, value).then(() => {
      load()
      loadAliases()
    })
  }

  function handleStartEdit(kind, value) {
    setRuleEditing(null)
    setEditing(`${kind}|${value}`)
    setDraft(aliasOf(aliases, value))
  }

  // setAlias zwraca całą mapę aliasów. Pusty tekst kasuje alias.
  function handleSaveAlias(value) {
    window.api.setAlias(value, draft).then(setAliases)
    setEditing(null)
  }

  // Naraz działa tylko jedna edycja, więc start edycji reguły zamyka edycję aliasu.
  function handleStartRuleEdit(kind, value) {
    setEditing(null)
    setRuleError('')
    setRuleEditing(`${kind}|${value}`)
    setRuleDraft(value)
  }

  // Przy błędzie pole zostaje otwarte z komunikatem, żeby można było poprawić.
  function handleSaveRule(kind, value) {
    window.api.updateRule(kind, value, ruleDraft).then((result) => {
      if (!result.ok) {
        setRuleError(RULE_ERRORS[result.reason])
        return
      }
      setRuleEditing(null)
      setRuleError('')
      // Alias idzie za regułą, więc wczytujemy też aliasy.
      load()
      loadAliases()
    })
  }

  function renderRule(kind, value) {
    const alias = aliasOf(aliases, value)
    const isEditing = editing === `${kind}|${value}`
    const isRuleEditing = ruleEditing === `${kind}|${value}`

    if (isRuleEditing) {
      return (
        <li key={`${kind}|${value}`} className="rule-row">
          <span className="rule-edit-wrap">
            <input
              type="text"
              className="rule-edit"
              autoFocus
              value={ruleDraft}
              onChange={(e) => setRuleDraft(e.target.value)}
              onBlur={() => setRuleEditing(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSaveRule(kind, value)
                } else if (e.key === 'Escape') {
                  setRuleEditing(null)
                }
              }}
            />
            {ruleError && <span className="rule-error">{ruleError}</span>}
          </span>
          <button
            type="button"
            className="btn-ghost"
            title="Zapisz regułę"
            // Bez tego pole straciłoby fokus (onBlur) zanim kliknięcie dotrze do przycisku.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => handleSaveRule(kind, value)}
          >
            ✓
          </button>
          <button type="button" className="btn-danger" onClick={() => handleRemove(kind, value)}>
            Usuń
          </button>
        </li>
      )
    }

    return (
      <li key={`${kind}|${value}`} className="rule-row">
        {isEditing ? (
          <input
            type="text"
            className="rule-edit"
            autoFocus
            placeholder={value}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => setEditing(null)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSaveAlias(value)
              } else if (e.key === 'Escape') {
                setEditing(null)
              }
            }}
          />
        ) : (
          <span className="rule-label" title={value}>
            <span className="rule-name">{alias || value}</span>
            {alias && <span className="rule-original">{value}</span>}
            <span className="rule-kind">{kind === 'apps' ? 'program' : 'strona'}</span>
          </span>
        )}
        {isEditing ? (
          <button
            type="button"
            className="btn-ghost"
            title="Zapisz nazwę"
            // Bez tego pole straciłoby fokus (onBlur) zanim kliknięcie dotrze do przycisku.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => handleSaveAlias(value)}
          >
            ✓
          </button>
        ) : (
          <button
            type="button"
            className="btn-ghost"
            title="Zmień nazwę"
            onClick={() => handleStartEdit(kind, value)}
          >
            ✎
          </button>
        )}
        {!isEditing && (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => handleStartRuleEdit(kind, value)}
          >
            Edytuj
          </button>
        )}
        <button type="button" className="btn-danger" onClick={() => handleRemove(kind, value)}>
          Usuń
        </button>
      </li>
    )
  }

  function handleAdd() {
    const clean = text.trim()
    if (clean === '') {
      return
    }
    window.api.addRule(kind, clean).then(load)
    setText('')
  }

  function handleClearRecent() {
    window.api.clearRecentWindows().then(loadRecent)
  }

  function handlePick(pickedKind, value) {
    setKind(pickedKind)
    setText(value)
  }

  return (
    <div className="settings">
      <div className="settings-col">
        <section className="section">
          <h2>Co liczyć</h2>
          <div className="rule-form">
            <input
              type="text"
              placeholder="Program lub tytuł strony"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="apps">Program</option>
              <option value="sites">Strona</option>
            </select>
            <button type="button" onClick={handleAdd} className="btn-primary">
              Dodaj
            </button>
          </div>
          <p className="card-hint">
            Program: nazwa z listy wyżej albo plik .exe (np. Code.exe). Strona: fragment tytułu okna
            (np. GitHub). Gwiazdka * oznacza dowolny tekst, np. github*workflow.
          </p>
          <ul className="rule-list">
            {rules.apps.map((app) => renderRule('apps', app))}
            {rules.sites.map((site) => renderRule('sites', site))}
          </ul>
        </section>
        <section className="section">
          <div className="card-head">
            <h2>Ostatnio wykryte okna</h2>
            <div className="card-head-right">
              <button
                type="button"
                className="btn-ghost"
                onClick={handleClearRecent}
                disabled={recent.length === 0}
              >
                Wyczyść
              </button>
            </div>
          </div>
          {recent.length === 0 ? (
            <p className="empty-note">Brak wykrytych okien, popracuj chwilę.</p>
          ) : (
            <ul className="recent-list">
              {recent.map((item) => (
                <li key={`${item.processName}|${item.title}`} className="recent-row">
                  <span className="recent-program">{item.processName}</span>
                  <span className="recent-title">{item.title}</span>
                  <div className="recent-actions">
                    {isCovered(item, rules) ? (
                      <span className="badge-added">dodane</span>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => handlePick('apps', item.processName)}
                        >
                          Program
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => handlePick('sites', item.title)}
                        >
                          Strona
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="card-hint">
            Ostatnie 20 okien. Kliknij „Program” lub „Strona”, skróć tekst w polu powyżej i dodaj
            regułę.
          </p>
        </section>
        <ExtensionCard />
      </div>
      <div className="settings-col">
        <section className="section">
          <h2>Cel dzienny</h2>
          <div className="rule-form idle-form">
            <div className="idle-field">
              <input
                type="number"
                min="0"
                max="24"
                aria-label="Godziny"
                disabled={goalLoading}
                value={goalHours}
                onChange={(e) => {
                  setGoalHours(e.target.value)
                  setGoalSaved(false)
                }}
              />
              <span className="idle-unit">h</span>
            </div>
            <div className="idle-field">
              <input
                type="number"
                min="0"
                max="59"
                aria-label="Minuty"
                disabled={goalLoading}
                value={goalMinutes}
                onChange={(e) => {
                  setGoalMinutes(e.target.value)
                  setGoalSaved(false)
                }}
              />
              <span className="idle-unit">min</span>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={handleSaveGoal}
              disabled={goalLoading}
            >
              Zapisz
            </button>
            {goalSaved && <span className="card-caption">zapisano ✓</span>}
            {goalError && <span className="rule-error">{goalError}</span>}
          </div>
          <p className="card-hint">
            Gdy osiągniesz cel, dostaniesz jedno powiadomienie dziennie. 0 h 0 min wyłącza cel.
          </p>
        </section>
        <section className="section">
          <h2>Bezczynność</h2>
          <div className="rule-form idle-form">
            <div className="idle-field">
              <input
                type="number"
                min="0.5"
                max="60"
                step="0.5"
                value={idleMinutes}
                onChange={(e) => {
                  setIdleMinutes(e.target.value)
                  setIdleSaved(false)
                }}
              />
              <span className="idle-unit">min</span>
            </div>
            <button type="button" className="btn-primary" onClick={handleSaveIdle}>
              Zapisz
            </button>
            {idleSaved && <span className="card-caption">zapisano ✓</span>}
          </div>
          <p className="card-hint">
            Po ilu minutach bez ruchu myszką i klawiaturą przestać liczyć czas. Od 0,5 do 60 minut.
          </p>
        </section>
        <section className="section">
          <h2>Motyw</h2>
          <div className="tabs theme-switch" role="group" aria-label="Motyw">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={theme === option.value ? 'tab active' : 'tab'}
                aria-pressed={theme === option.value}
                onClick={() => window.api.setTheme(option.value).then(setTheme)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>
        <section className="section">
          <h2>Uruchamianie</h2>
          <label className="check-row">
            <input
              type="checkbox"
              checked={autostart.enabled}
              disabled={!autostart.available}
              onChange={handleAutostartChange}
            />
            <span>Uruchamiaj WorkFlow razem z Windows</span>
          </label>
          <p className="card-hint">
            {autostart.available
              ? 'Aplikacja startuje w tle, w zasobniku.'
              : 'Działa tylko w zainstalowanej aplikacji.'}
          </p>
        </section>
        <section className="section">
          <h2>Eksport czasu</h2>
          <div className="rule-form idle-form">
            <label className="idle-field">
              <span className="idle-unit">od</span>
              <input type="date" value={usageFrom} onChange={(e) => setUsageFrom(e.target.value)} />
            </label>
            <label className="idle-field">
              <span className="idle-unit">do</span>
              <input type="date" value={usageTo} onChange={(e) => setUsageTo(e.target.value)} />
            </label>
            <button type="button" className="btn-primary" onClick={handleExportUsage}>
              Zapisz CSV
            </button>
          </div>
          {usageStatus && (
            <p className={`backup-status ${usageStatus.ok ? 'card-caption' : 'rule-error'}`}>
              {usageStatus.text}
            </p>
          )}
          <p className="card-hint">Czas dzień po dniu dla każdego programu i strony, do Excela.</p>
        </section>
        <section className="section">
          <h2>Kopia reguł</h2>
          <div className="backup-row">
            <span className="backup-label">Eksport</span>
            <button type="button" className="btn-secondary" onClick={() => handleExport('json')}>
              Zapisz JSON
            </button>
            <button type="button" className="btn-secondary" onClick={() => handleExport('csv')}>
              Zapisz CSV
            </button>
          </div>
          <div className="backup-row">
            <span className="backup-label">Import</span>
            <button type="button" className="btn-secondary" onClick={handleImport}>
              Wczytaj z pliku…
            </button>
          </div>
          {backupMessage && <p className="card-caption backup-status">{backupMessage}</p>}
          {backupError && <p className="rule-error backup-status">{backupError}</p>}
          <p className="card-hint">
            Eksport zawiera programy, strony i aliasy. Import dodaje tylko nowe reguły, istniejących
            nie zmienia. Obsługuje pliki .json i .csv.
          </p>
        </section>
        <section className="section">
          <h2>Pełna kopia danych</h2>
          <div className="backup-row">
            <button type="button" className="btn-secondary" onClick={handleExportBackup}>
              Zapisz kopię…
            </button>
            <button type="button" className="btn-secondary" onClick={handleRestoreBackup}>
              Przywróć z pliku…
            </button>
          </div>
          {fullStatus && (
            <p className={`backup-status ${fullStatus.ok ? 'card-caption' : 'rule-error'}`}>
              {fullStatus.text}
            </p>
          )}
          <p className="card-hint">
            Czas, reguły, nazwy i ustawienia w jednym pliku. Przywrócenie zastępuje wszystkie obecne
            dane. Autostart ustawiasz osobno.
          </p>
        </section>
      </div>
    </div>
  )
}

export default Settings
