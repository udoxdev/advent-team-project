// 📜 Останні зміни в репозиторії команди — з GitHub API
import { useEffect, useState } from 'react'
import { config } from '../../config'
import './activity.css'

export default function Activity() {
  const [commits, setCommits] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    fetch(`https://api.github.com/repos/${config.REPO}/commits?per_page=10`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Репозиторій не знайдено — перевірте REPO в config.js'))))
      .then((list) => !ignore && setCommits(list))
      .catch((e) => !ignore && setError(e.message))
    return () => {
      ignore = true
    }
  }, [])

  return (
    <section className="card activity">
      <h2>📜 Що нового в проєкті</h2>
      {error && <p className="error">{error}</p>}
      {commits.map((c) => (
        <a key={c.sha} className="commit" href={c.html_url} target="_blank" rel="noreferrer">
          <b>{c.commit.message.split('\n')[0]}</b>
          <span className="muted">{c.author ? '@' + c.author.login : c.commit.author.name} · {new Date(c.commit.author.date).toLocaleDateString('uk-UA')}</span>
        </a>
      ))}
    </section>
  )
}
