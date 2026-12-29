// ✅ ГОТОВО. Головна: сітка віконець. Місця ✏️ — для завдань.
import days from '../data/days.json'
import DayCard from '../components/DayCard'
import { config } from '../config'

import Countdown from '../features/countdown/Countdown'

import ProgressBar from '../features/progress/ProgressBar'

import { useState } from 'react'
import TypeFilter from '../features/filter/TypeFilter'

import SearchBox from '../features/search/SearchBox'
import { useSearch } from '../features/search/useSearch'

export default function CalendarPage() {
  let shown = days

  const [type, setType] = useState('all')
  if (type !== 'all') shown = shown.filter((d) => d.type === type)

  const { query, setQuery, debounced } = useSearch()
  if (debounced) shown = shown.filter((d) => (d.title + ' ' + d.text).toLowerCase().includes(debounced.toLowerCase()))

  return (
    <section>
      <div className="hero">
        <h1>Адвент-календар</h1>
        <p>{config.TEAM_NAME} · нове віконце щодня</p>

        <Countdown />

        <ProgressBar total={days.length} />
      </div>

      <div className="tools">
        <TypeFilter value={type} onChange={setType} />

        <SearchBox value={query} onChange={setQuery} />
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
