import Time from './pages/Time'

// Małe okienko otwierane kliknięciem w ikonę w zasobniku.
function TrayPopup() {
  return (
    <div className="popup">
      <main className="popup-body">
        <Time compact />
      </main>
      <footer className="popup-footer">
        <button type="button" className="btn-primary" onClick={() => window.api.openMain()}>
          Otwórz WorkFlow
        </button>
      </footer>
    </div>
  )
}

export default TrayPopup
