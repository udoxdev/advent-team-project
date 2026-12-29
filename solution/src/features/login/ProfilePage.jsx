import { useNavigate } from 'react-router'
import { useAuth } from './AuthContext'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <section className="card day-page center">
      {user.image && <img src={user.image} alt="" width="96" height="96" style={{ borderRadius: "50%" }} />}
      <h1>{user.firstName} {user.lastName}</h1>
      <p className="muted">@{user.username} · {user.email}</p>
      <button className="btn ghost" onClick={() => { logout(); navigate('/login') }}>Вийти</button>
    </section>
  )
}
