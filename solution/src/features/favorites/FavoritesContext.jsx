// ⭐ Обрані віконця — спільно для всього застосунку
import { createContext, useContext, useEffect, useState } from 'react'

const FavoritesContext = createContext(null)
const KEY = 'advent-favorites'

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(ids))
  }, [ids])

  function toggle(id) {
    setIds((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]))
  }

  return <FavoritesContext value={{ ids, toggle, has: (id) => ids.includes(id) }}>{children}</FavoritesContext>
}

export const useFavorites = () => useContext(FavoritesContext)
