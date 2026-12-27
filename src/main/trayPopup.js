import { BrowserWindow, nativeTheme, screen, shell } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import { getPopupPosition, shouldOpenPopup } from '../core/popup.js'

const SIZE = { width: 380, height: 540 }

// Małe okno otwierane lewym kliknięciem w ikonę. Tworzymy je raz, potem tylko chowamy.
export function createTrayPopup(tray, windowBackground) {
  let hiddenByBlurAt = 0

  const popup = new BrowserWindow({
    ...SIZE,
    show: false,
    frame: false,
    resizable: false,
    movable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    backgroundColor: windowBackground(),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  popup.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })
  nativeTheme.on('updated', () => popup.setBackgroundColor(windowBackground()))

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    popup.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#tray`)
  } else {
    popup.loadFile(join(__dirname, '../renderer/index.html'), { hash: 'tray' })
  }

  popup.on('blur', () => {
    hiddenByBlurAt = Date.now()
    popup.hide()
  })
  popup.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'Escape') popup.hide()
  })

  tray.on('click', (event, bounds) => {
    if (!shouldOpenPopup(popup.isVisible(), hiddenByBlurAt, Date.now())) {
      popup.hide()
      return
    }
    const { workArea } = screen.getDisplayMatching(bounds)
    const { x, y } = getPopupPosition(bounds, workArea, SIZE)
    popup.setPosition(x, y)
    popup.show()
    popup.focus()
  })

  return popup
}
