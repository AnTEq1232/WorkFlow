import { useEffect, useState } from "react"

function Today(){
    const [items, setItems] = useState([])

    useEffect(() => {
        const load = () => window.api.getToday().then(setItems)
        load()
        const id = setInterval(load, 5000)
        return () => clearInterval(id)
    }, [])

    return (
        <div>
            <h1>Dziś</h1>
            <ul>
                {items.map((item) => (
                    <li key={item.label}>
                        {item.label}: {item.seconds} s
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default Today