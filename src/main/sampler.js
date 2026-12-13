import activeWindow from "active-win";
import { powerMonitor } from "electron";
import { classify } from '../core/classify.js'
import { getToday } from "../core/date.js";

let lastActivity = null

export function getLastActivity(){
    return lastActivity
}

export function startSampler(db, idleLimitSeconds){
    setInterval(async () => {
        const okno = await activeWindow()
        const today = getToday()
        const rules = db.getRules()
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
            lastActivity = { label, at: Date.now() }
        }


    }, 5000)
}