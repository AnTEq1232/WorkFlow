import { useEffect, useState } from "react"
import { getLastDays } from "../../../core/date"
import { sumByDay } from "../../../core/sumByDay"
import { toHours } from "../../../core/hours"

function Week() {
    const [data, setData] = useState([])

    useEffect(() => {
        const days = getLastDays(7)
        window.api.getRange(days[0], days[days.length - 1]).then((rows) => {
            setData(sumByDay(rows, days))
        })
    }, [])

    const total = data.reduce((sum, item) => sum + item.seconds, 0)

    return (
        <div className="page">
            <header className="page-header">
                <h1>Tydzień</h1>
                <p></p>
            </header>
        </div>
    )

    // return (
    //     <div>
    //         <h1>Tydzień</h1>
    //         <h2>Razem: {toHours(total)}</h2>
    //         <ul>
    //             {data.map((item) => (
    //                 <li key={item.day}>
    //                     {item.day}: {toHours(item.seconds)}
    //                 </li>
    //             ))}
    //         </ul>
    //     </div>
    // )
}

export default Week