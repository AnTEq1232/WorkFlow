import { useEffect, useState } from "react";

function Settings(){

    const [rules, setRules] = useState({ apps: [], sites: [] })

    useEffect(() => {
        const load = () => window.api.getRules().then(setRules)
        load()
    }, [])

    return (
        <div>
            <h1>Ustawienia</h1>

            <h2>Programy</h2>
            <ul>
                {rules.apps.map((app) => (
                    <li key={app}>{app}</li>
                ))}
            </ul>

            <h2>Strony</h2>
            <ul>
                {rules.sites.map((site) => (
                    <li key={site}>{site}</li>
                ))}
            </ul>
        </div>
    )
}

export default Settings
