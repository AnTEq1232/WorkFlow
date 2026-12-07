import { useEffect, useState } from "react"
import { toHours } from "../../../core/hours"

function Today(){
    const [items, setItems] = useState([])

    useEffect(() => {
        const load = () => window.api.getToday().then(setItems)
        load()
        const id = setInterval(load, 1000)
        return () => clearInterval(id)
    }, [])

    const total = items.reduce((sum, item) => sum + item.seconds, 0)

    return (
        <div>
            <h1>Dziś</h1>
            <h2>Razem: {toHours(total)}</h2>
            <ul>
                {items.map((item) => (
                    <li key={item.label}>
                        {item.label}: {toHours(item.seconds)}
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default Today