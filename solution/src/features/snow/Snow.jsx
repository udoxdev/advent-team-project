// ❄️ Сніг на сторінці + кнопка, щоб його вимкнути
import { useState } from 'react'
import './snow.css'

// 40 сніжинок з випадковим місцем, розміром і швидкістю — рахуємо один раз
const FLAKES = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  size: 8 + Math.random() * 14,
  duration: 6 + Math.random() * 8,
  delay: -Math.random() * 10
}))

export default function Snow() {
  const [on, setOn] = useState(true)

  return (
    <>
      {on && (
        <div className="snow" aria-hidden="true">
          {FLAKES.map((f) => (
            <span
              key={f.id}
              style={{ left: f.left + '%', fontSize: f.size, animationDuration: f.duration + 's', animationDelay: f.delay + 's' }}
            >
              ❄
            </span>
          ))}
        </div>
      )}
      <button className="snow-toggle" onClick={() => setOn(!on)} title="Сніг">
        {on ? '❄️ Сніг: так' : '☀️ Сніг: ні'}
      </button>
    </>
  )
}
