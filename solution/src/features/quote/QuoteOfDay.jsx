// 💬 Випадкова цитата з DummyJSON
import { useEffect, useState } from 'react'
import './quote.css'

export default function QuoteOfDay() {
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(true)

  function load() {
    setLoading(true)
    fetch('https://dummyjson.com/quotes/random')
      .then((r) => r.json())
      .then(setQuote)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <blockquote className="quote">
      {loading ? 'Шукаємо цитату…' : quote && (
        <>
          <p>«{quote.quote}»</p>
          <footer>— {quote.author}</footer>
        </>
      )}
      <button className="btn ghost" onClick={load} disabled={loading}>🔄 Ще цитату</button>
    </blockquote>
  )
}
