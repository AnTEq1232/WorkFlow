import { useEffect, useState } from "react";

function Settings(){
    const [rules, setRules] = useState({ apps: [], sites: [] })
    const load = () => window.api.getRules().then(setRules)
    useEffect(() => {
        load()
    }, [])

    function handleRemove(kind, value){
        window.api.removeRule(kind, value).then(load)
    }

    return (
        <div>
            <h1>Ustawienia</h1>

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
