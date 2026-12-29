// ⏳ Зворотний відлік до свята: оновлюється щосекунди
import { useEffect, useState } from 'react'
import { config } from '../../config'
import './countdown.css'

function left() {
  const ms = Math.max(0, new Date(config.TARGET_DATE) - new Date())
  return {
    days: Math.floor(ms / 86400000),
    hours: Math.floor(ms / 3600000) % 24,
    minutes: Math.floor(ms / 60000) % 60,
    seconds: Math.floor(ms / 1000) % 60
  }
}

export default function Countdown() {
  const [time, setTime] = useState(left)

  useEffect(() => {
    const timer = setInterval(() => setTime(left()), 1000)
    return () => clearInterval(timer) // прибираємо таймер, коли компонент зникає
  }, [])

  return (
    <div className="countdown">
      <span>До {config.TARGET_TITLE}:</span>
      <b>{time.days}</b> дн <b>{time.hours}</b> год <b>{time.minutes}</b> хв <b>{time.seconds}</b> с
    </div>
  )
}
