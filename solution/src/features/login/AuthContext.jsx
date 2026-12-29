// 🔐 Хто увійшов — як в уроці 8, але сервер — DummyJSON
import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)
const KEY = 'advent-token'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(KEY))
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(Boolean(token))

  useEffect(() => {
    if (!token) return
    let ignore = false
    fetch('https://dummyjson.com/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((me) => !ignore && setUser(me))
      .catch(() => !ignore && logout())
      .finally(() => !ignore && setChecking(false))
    return () => {
      ignore = true
    }
  }, [token])

  async function login(username, password) {
    const r = await fetch('https://dummyjson.com/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    const data = await r.json()
    if (!r.ok) throw new Error(data.message || 'Невірний логін або пароль')
    localStorage.setItem(KEY, data.accessToken)
    setUser(data)
    setToken(data.accessToken)
  }

  function logout() {
    localStorage.removeItem(KEY)
    setToken(null)
    setUser(null)
    setChecking(false)
  }

  return <AuthContext value={{ user, token, checking, login, logout }}>{children}</AuthContext>
}

export const useAuth = () => useContext(AuthContext)
