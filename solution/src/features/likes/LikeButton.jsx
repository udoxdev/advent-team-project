// ❤️ Лайк віконця з useOptimistic: серце змінюється одразу, запит іде у фоні
import { useOptimistic, useState, startTransition } from 'react'
import './likes.css'

const KEY = 'advent-likes'
const readLikes = () => JSON.parse(localStorage.getItem(KEY) || '{}')

export default function LikeButton({ id }) {
  const [liked, setLiked] = useState(() => Boolean(readLikes()[id]))
  const [optimistic, setOptimistic] = useOptimistic(liked)
  const [error, setError] = useState('')

  function toggle() {
    const next = !optimistic
    setError('')
    startTransition(async () => {
      setOptimistic(next) // одразу на екрані
      try {
        // DummyJSON лише імітує збереження — нам важливо, що запит пройшов
        const r = await fetch('https://dummyjson.com/posts/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: `like day ${id}`, userId: 1 })
        })
        if (!r.ok) throw new Error()
        const all = readLikes()
        all[id] = next
        localStorage.setItem(KEY, JSON.stringify(all))
        setLiked(next)
      } catch {
        setError('Не вдалося — спробуйте ще') // optimistic сам повернеться до liked
      }
    })
  }

  return (
    <>
      <button className="btn ghost" onClick={toggle}>{optimistic ? '❤️ Подобається' : '🤍 Подобається?'}</button>
      {error && <small className="error">{error}</small>}
    </>
  )
}
