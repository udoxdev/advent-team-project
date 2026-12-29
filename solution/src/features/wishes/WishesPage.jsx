// 💌 Стіна побажань: форма з валідацією, список у localStorage
import { useEffect, useState } from 'react'
import { validateWish } from './validate'
import './wishes.css'

const KEY = 'advent-wishes'
const EMOJI = ['🎄', '🎁', '⭐', '❄️', '🦌', '🍪']

export default function WishesPage() {
  const [wishes, setWishes] = useState(() => JSON.parse(localStorage.getItem(KEY) || '[]'))
  const [form, setForm] = useState({ name: '', text: '', emoji: '🎄' })
  const [touched, setTouched] = useState({})

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(wishes)), [wishes])

  const errors = validateWish(form)
  const show = (k) => touched[k] && errors[k]
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const blur = (e) => setTouched({ ...touched, [e.target.name]: true })

  function submit(e) {
    e.preventDefault()
    setTouched({ name: true, text: true })
    if (Object.keys(errors).length) return
    setWishes([{ ...form, id: Date.now() }, ...wishes])
    setForm({ name: '', text: '', emoji: form.emoji })
    setTouched({})
  }

  return (
    <section className="wishes">
      <div className="hero"><h1>💌 Стіна побажань</h1></div>
      <form className="card" onSubmit={submit} noValidate>
        <input name="name" placeholder="Ваше імʼя" value={form.name} onChange={change} onBlur={blur} />
        {show('name') && <small className="error">{errors.name}</small>}
        <textarea name="text" rows="3" placeholder="Побажання команді…" value={form.text} onChange={change} onBlur={blur} />
        <small className="muted">{form.text.length} / 200</small>
        {show('text') && <small className="error">{errors.text}</small>}
        <div className="emoji-pick">
          {EMOJI.map((em) => (
            <button type="button" key={em} className={form.emoji === em ? 'on' : ''} onClick={() => setForm({ ...form, emoji: em })}>{em}</button>
          ))}
        </div>
        <button className="btn">Надіслати</button>
      </form>
      <div className="wish-list">
        {wishes.map((w) => (
          <div className="card wish" key={w.id}><span className="avatar">{w.emoji}</span><p>{w.text}</p><b>— {w.name}</b></div>
        ))}
      </div>
    </section>
  )
}
