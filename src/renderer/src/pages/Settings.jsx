import { useEffect, useState } from "react";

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
        <div>
            <h1>Ustawienia</h1>

            <div>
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
                <button type="button" onClick={handleAdd}>Dodaj zasade</button>
            </div>

            <h2>Programy</h2>
            <ul>
                {rules.apps.map((app) => (
                    <li key={app}>
                        {app}
                        <button onClick={() => handleRemove('apps', app)}>Usuń</button>
                    </li>
                ))}
            </ul>

            <h2>Strony</h2>
            <ul>
                {rules.sites.map((site) => (
                    <li key={site}>
                        {site}
                        <button onClick={() => handleRemove('sites', site)}>Usuń</button>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default Settings
