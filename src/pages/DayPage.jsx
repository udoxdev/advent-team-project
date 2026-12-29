// ✅ ГОТОВО. Сторінка одного віконця. Місця ✏️ — для завдань.
import { useParams, Link } from 'react-router'
import days from '../data/days.json'
import { isOpen, openDate, formatDate } from '../lib/dates'

// ✏️ [progress] import { useMarkSeen } from '../features/progress/useProgress'

// ✏️ [favorites] import StarButton from '../features/favorites/StarButton'

// ✏️ [quote] import QuoteOfDay from '../features/quote/QuoteOfDay'

// ✏️ [game] import CatchSnow from '../features/game/CatchSnow'

// ✏️ [likes] import LikeButton from '../features/likes/LikeButton'

// ✏️ [nav404] import DayNav from '../features/nav404/DayNav'

export default function DayPage() {
  const { id } = useParams()
  const day = days.find((d) => d.id === Number(id))

  // ✏️ [progress] useMarkSeen(day && isOpen(day.id) ? day.id : null)

  if (!day) {
    return (
      <section className="card center">
        <h1>Такого віконця немає 🤔</h1>
        <Link to="/" className="btn">До календаря</Link>
      </section>
    )
  }

  if (!isOpen(day.id)) {
    return (
      <section className="card center">
        <div className="big-emoji">🔒</div>
        <h1>Ще рано!</h1>
        <p>Віконце №{day.id} відкриється {formatDate(openDate(day.id))}.</p>
        <Link to="/" className="btn">До календаря</Link>
      </section>
    )
  }

  return (
    <section className={'card day-page type-' + day.type}>
      <div className="day-top">
        <span className="badge">Віконце №{day.id}</span>

        {/* ✏️ [favorites] <StarButton id={day.id} /> */}
      </div>
      <div className="big-emoji">{day.emoji}</div>
      <h1>{day.title}</h1>
      {day.text ? <p className="day-text">{day.text}</p> : <p className="muted">Тут поки порожньо — це віконце ще чекає на свою людину ✏️</p>}

      {/* ✏️ [quote] {day.type === 'quote' && <QuoteOfDay />} */}

      {/* ✏️ [game] {day.type === 'game' && <CatchSnow />} */}

      <div className="day-actions">
        {/* ✏️ [likes] <LikeButton id={day.id} /> */}

        <Link to="/" className="btn ghost">← До календаря</Link>
      </div>

      {/* ✏️ [nav404] <DayNav id={day.id} total={days.length} /> */}
    </section>
  )
}
