// Projekt nie używa PropTypes.
/* eslint-disable react/prop-types */
import { toHours } from '../../../core/hours'
import { getDisplayName } from '../../../core/aliases'
import './ProgramList.css'

// Lista programów z paskiem udziału w sumie. items: [{ label, seconds }].
function ProgramList({ items, aliases }) {
  const total = items.reduce((sum, item) => sum + item.seconds, 0)

  return (
    <ul className="program-list">
      {items.map((item) => {
        const percent = total > 0 ? (item.seconds / total) * 100 : 0
        return (
          <li key={item.label} className="program-row">
            <span className="program-name">{getDisplayName(item.label, aliases)}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${percent}%` }} />
            </div>
            <span className="program-percent">{Math.round(percent)}%</span>
            <span className="program-time">{toHours(item.seconds)}</span>
          </li>
        )
      })}
    </ul>
  )
}

export default ProgramList
