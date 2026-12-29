// ✅ ГОТОВО. Одне віконце календаря.
import { Link } from 'react-router'
import { isOpen, openDate, formatDate } from '../lib/dates'

// ✏️ [progress] import { useProgress } from '../features/progress/useProgress'

export default function DayCard({ day }) {
  const open = isOpen(day.id)

  // ✏️ [progress] const { isSeen } = useProgress()

  if (!open) {
    return (
      <div className="day locked" title={`Відкриється ${formatDate(openDate(day.id))}`}>
        <span className="num">{day.id}</span>
        <span className="lock">🔒</span>
        <span className="when">{formatDate(openDate(day.id))}</span>
      </div>
    )
  }

  return (
    <Link to={`/day/${day.id}`} className={'day open type-' + day.type}>
      <span className="num">{day.id}</span>
      <span className="emoji">{day.emoji}</span>
      <span className="title">{day.title}</span>

      {/* ✏️ [progress] {isSeen(day.id) && <span className="seen" title="Уже відкривали">✅</span>} */}
    </Link>
  )
}
