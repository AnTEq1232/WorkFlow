import activeWindow from "active-win";
import { powerMonitor } from "electron";
import { classify } from '../core/classify.js'
import { getToday } from "../core/date.js";

export function startSampler(db, idleLimitSeconds){
    setInterval(async () => {
        const okno = await activeWindow()
        const today = getToday()
        const rules = db.getRules()
        if(!okno){
            return
        }
        console.log(okno.owner.name, ' | ', okno.title)
        const idleSeconds = powerMonitor.getSystemIdleTime()

        const label = classify(
            { processName: okno.owner.name, title: okno.title },
            rules,
            idleSeconds,
            idleLimitSeconds
        )
        console.log('DEBUG label:', label, '| idle:', idleSeconds, '| rules:', rules.apps)
        if (label){
            db.addSeconds(today, label, 5)
        }


    }, 5000)
}