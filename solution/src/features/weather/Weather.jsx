// 🌤 Погода в місті команди з Open-Meteo (без ключа)
import { useEffect, useState } from 'react'
import { config } from '../../config'
import './weather.css'

const ICON = (code) => (code === 0 ? '☀️' : code <= 3 ? '⛅' : code <= 48 ? '🌫' : code <= 67 ? '🌧' : code <= 77 ? '❄️' : code <= 82 ? '🌦' : '⛈')

export default function Weather() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let ignore = false
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${config.LAT}&longitude=${config.LON}&current=temperature_2m,weather_code`)
      .then((r) => r.json())
      .then((j) => !ignore && setData(j.current))
      .catch(() => !ignore && setError(true))
    return () => {
      ignore = true
    }
  }, [])

  if (error) return null
  if (!data) return <span className="weather muted">…</span>
  return (
    <span className="weather" title={config.CITY}>
      {ICON(data.weather_code)} {Math.round(data.temperature_2m)}° {config.CITY}
    </span>
  )
}
