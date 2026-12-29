import { Navigate, useLocation } from 'react-router'
import { useAuth } from './AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, checking } = useAuth()
  const location = useLocation()
  if (checking) return <p className="muted center">Перевіряємо вхід…</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}
