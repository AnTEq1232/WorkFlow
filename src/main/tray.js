import { Tray, Menu, app } from "electron"

export function createTray(icon, mainWindow){
    const tray = new Tray(icon)

    const menu = Menu.buildFromTemplate([
        {
            label: 'Otworz WorkTracer',
            click: () => {
                mainWindow.show()
            }
        },
        {
            label: 'Zamknij',
            click: () => {
                app.quit()
            }
        }
    ])

    tray.setToolTip('WorkTracker')
    tray.setContextMenu(menu)
    return tray
}