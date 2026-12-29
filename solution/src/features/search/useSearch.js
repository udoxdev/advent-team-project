// 🔍 Пошук з затримкою (debounce): фільтруємо, коли користувач перестав друкувати
import { useEffect, useState } from 'react'

export function useSearch(delay = 300) {
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), delay)
    return () => clearTimeout(t)
  }, [query, delay])

  return { query, setQuery, debounced }
}
