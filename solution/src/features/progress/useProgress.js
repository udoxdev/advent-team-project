// ✅ Які віконця вже відкривали — зберігаємо в localStorage
import { useEffect, useState } from 'react'

const KEY = 'advent-seen'
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

export function useProgress() {
  const [seen] = useState(read)
  return { seen, isSeen: (id) => seen.includes(id) }
}

// викликаємо на сторінці дня: позначає віконце як відкрите
export function useMarkSeen(id) {
  useEffect(() => {
    if (id == null) return
    const seen = read()
    if (!seen.includes(id)) localStorage.setItem(KEY, JSON.stringify([...seen, id]))
  }, [id])
}
