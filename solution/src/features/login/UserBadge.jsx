import { Link } from 'react-router'
import { useAuth } from './AuthContext'

export default function UserBadge() {
  const { user } = useAuth()
  return user ? <Link to="/profile">👤 {user.firstName}</Link> : <Link to="/login">Увійти</Link>
}
