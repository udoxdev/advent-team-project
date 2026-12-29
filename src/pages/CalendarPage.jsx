// ✅ ГОТОВО. Головна: сітка віконець. Місця ✏️ — для завдань.
import days from '../data/days.json'
import DayCard from '../components/DayCard'
import { config } from '../config'

// ✏️ [countdown] import Countdown from '../features/countdown/Countdown'

// ✏️ [progress] import ProgressBar from '../features/progress/ProgressBar'

// ✏️ [filter] import { useState } from 'react'
// ✏️ [filter] import TypeFilter from '../features/filter/TypeFilter'

// ✏️ [search] import SearchBox from '../features/search/SearchBox'
// ✏️ [search] import { useSearch } from '../features/search/useSearch'

export default function CalendarPage() {
  let shown = days

  // ✏️ [filter] const [type, setType] = useState('all')
  // ✏️ [filter] if (type !== 'all') shown = shown.filter((d) => d.type === type)

  // ✏️ [search] const { query, setQuery, debounced } = useSearch()
  // ✏️ [search] if (debounced) shown = shown.filter((d) => (d.title + ' ' + d.text).toLowerCase().includes(debounced.toLowerCase()))

  return (
    <section>
      <div className="hero">
        <h1>Адвент-календар</h1>
        <p>{config.TEAM_NAME} · нове віконце щодня</p>

        {/* ✏️ [countdown] <Countdown /> */}

        {/* ✏️ [progress] <ProgressBar total={days.length} /> */}
      </div>

      <div className="tools">
        {/* ✏️ [filter] <TypeFilter value={type} onChange={setType} /> */}

        {/* ✏️ [search] <SearchBox value={query} onChange={setQuery} /> */}
      </div>

      {shown.length === 0 && <p className="muted center">Нічого не знайдено 🙈</p>}
      <div className="grid">
        {shown.map((day) => (
          <DayCard key={day.id} day={day} />
        ))}
      </div>
    </section>
  )
}
