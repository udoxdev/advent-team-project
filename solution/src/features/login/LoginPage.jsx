import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from './AuthContext'
import './login.css'

export default function LoginPage() {
  const [form, setForm] = useState({ username: 'emilys', password: 'emilyspass' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  async function submit(e) {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      await login(form.username, form.password)
      navigate(location.state?.from || '/profile', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="card day-page" onSubmit={submit}>
      <h1>🔐 Вхід</h1>
      <p className="muted">Тестовий акаунт DummyJSON: emilys / emilyspass</p>
      <input placeholder="Логін" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
      <input type="password" placeholder="Пароль" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={sending}>{sending ? 'Входимо…' : 'Увійти'}</button>
    </form>
  )
}
