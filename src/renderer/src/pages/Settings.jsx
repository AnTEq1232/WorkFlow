import { useEffect, useState } from "react";
import './Settings.css'

function Settings(){
    const [rules, setRules] = useState({ apps: [], sites: [] })
    const [text, setText] = useState('')
    const [kind, setKind] = useState('apps')
    const load = () => window.api.getRules().then(setRules)
    useEffect(() => {
        load()
    }, [])

    function handleRemove(kind, value){
        window.api.removeRule(kind, value).then(load)
    }

    function handleAdd(){
        const clean = text.trim()
        if (clean === '') {
            return
        }
        window.api.addRule(kind, clean).then(load)
        setText('')
    }

    return (
        <div className="page">
            <header className="page-header">
                <h1>Ustawienia</h1>
                <p>Wybierz program i strony, które mają być liczone</p>
            </header>
            <div className="card">
                <h2>Dodaj regułę</h2>
                <div className="rule-form">
                    <input
                        type="text"
                        placeholder="Nazwa programu lub fragment tytulu strony"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        />
                    <select value={kind} onChange={(e) => setKind(e.target.value)}>
                        <option value="apps">Program</option>
                        <option value="sites">Strona</option>
                    </select>
                    <button type="button" onClick={handleAdd} className="btn-primary">Dodaj zasade</button>
                </div>
            </div>
            <div className="card">
                <h2>Programy</h2>
                <ul>
                    {rules.apps.map((app) => (
                        <li key={app} className="rule-row">
                            {app}
                            <button className="btn-danger" onClick={() => handleRemove('apps', app)}>Usuń</button>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="card">
                <h2>Strony</h2>
                <ul>
                    {rules.sites.map((site) => (
                        <li key={site} className="rule-row">
                            {site}
                            <button className="btn-danger" onClick={() => handleRemove('sites', site)}>Usuń</button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}

export default Settings
