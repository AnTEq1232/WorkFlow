import activeWindow from "active-win";
import { powerMonitor } from "electron";
import { classify } from '../core/classify.js'
import { getToday } from "../core/date.js";

export function startSampler(db, rules, idleLimitSeconds){
    setInterval(async () => {
        const okno = await activeWindow()
        const today = getToday()
        if(!okno){
            return
        }
        const idleSeconds = powerMonitor.getSystemIdleTime()

        const label = classify(
            { processName: okno.owner.name, title: okno.title },
            rules,
            idleSeconds,
            idleLimitSeconds
        )
        if (label){
            db.addSeconds(today, label, 5)
        }


    }, 5000)
}