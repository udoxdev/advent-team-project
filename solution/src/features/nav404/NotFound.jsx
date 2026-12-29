import { Link } from 'react-router'

export default function NotFound() {
  return (
    <section className="card center day-page">
      <div className="big-emoji">🦌</div>
      <h1>404 — олень заблукав</h1>
      <p className="muted">Такої сторінки немає. Повернімося до календаря?</p>
      <Link to="/" className="btn">До календаря</Link>
    </section>
  )
}
