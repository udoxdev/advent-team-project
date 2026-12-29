import days from '../../data/days.json'
import DayCard from '../../components/DayCard'
import { useFavorites } from './FavoritesContext'

export default function FavoritesPage() {
  const { ids } = useFavorites()
  const list = days.filter((d) => ids.includes(d.id))
  return (
    <section>
      <div className="hero"><h1>⭐ Обране</h1></div>
      {list.length === 0 ? <p className="muted center">Поки порожньо — натисніть ☆ на сторінці віконця</p> : (
        <div className="grid">{list.map((d) => <DayCard key={d.id} day={d} />)}</div>
      )}
    </section>
  )
}
