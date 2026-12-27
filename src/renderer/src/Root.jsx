import App from './App'
import TrayPopup from './TrayPopup'

// To samo okno aplikacji i okienko przy zasobniku różnią się tylko adresem.
function Root() {
  return window.location.hash === '#tray' ? <TrayPopup /> : <App />
}

export default Root
