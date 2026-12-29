import { Link } from 'react-router'
import './nav.css'

export default function DayNav({ id, total }) {
  return (
    <div className="day-nav">
      {id > 1 ? <Link className="btn ghost" to={`/day/${id - 1}`}>← Віконце {id - 1}</Link> : <span />}
      {id < total && <Link className="btn ghost" to={`/day/${id + 1}`}>Віконце {id + 1} →</Link>}
    </div>
  )
}
