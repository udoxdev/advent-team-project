// 🎮 «Злови сніжинку»: 20 секунд, клікай по сніжинці, що стрибає
import { useEffect, useState } from 'react'
import './game.css'

const KEY = 'advent-best'
const randomPlace = () => ({ x: 5 + Math.random() * 85, y: 5 + Math.random() * 80 })

export default function CatchSnow() {
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(20)
  const [score, setScore] = useState(0)
  const [pos, setPos] = useState(randomPlace)
  const [best, setBest] = useState(() => Number(localStorage.getItem(KEY)) || 0)

  useEffect(() => {
    if (!playing) return
    if (time === 0) {
      setPlaying(false)
      if (score > best) {
        setBest(score)
        localStorage.setItem(KEY, score)
      }
      return
    }
    const t = setTimeout(() => setTime(time - 1), 1000)
    return () => clearTimeout(t)
  }, [playing, time, score, best])

  // сніжинка сама перестрибує щосекунди
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setPos(randomPlace()), 900)
    return () => clearInterval(t)
  }, [playing])

  function start() {
    setScore(0)
    setTime(20)
    setPlaying(true)
  }

  function hit() {
    setScore((s) => s + 1)
    setPos(randomPlace())
  }

  return (
    <div className="game">
      <div className="game-bar">
        <span>⏱ {time} с</span> <span>❄️ {score}</span> <span>🏆 рекорд {best}</span>
      </div>
      <div className="field">
        {playing ? (
          <button className="flake" style={{ left: pos.x + '%', top: pos.y + '%' }} onClick={hit}>❄️</button>
        ) : (
          <button className="btn" onClick={start}>{time === 0 ? `Ще раз! (рахунок ${score})` : '▶ Грати'}</button>
        )}
      </div>
    </div>
  )
}
