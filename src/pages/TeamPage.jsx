// ✅ ГОТОВО. Наша команда — кожен учасник має свій файл src/data/team/<github>.json
// (окремі файли — щоб ваші pull request-и не конфліктували). Файли з _ на початку — приклади.
import { config } from '../config'

const files = import.meta.glob('../data/team/*.json', { eager: true, import: 'default' })
const team = Object.entries(files)
  .filter(([path]) => !path.split('/').pop().startsWith('_'))
  .map(([, member]) => member)

// ✏️ [activity] import Activity from '../features/activity/Activity'

export default function TeamPage() {
  return (
    <section>
      <div className="hero">
        <h1>Наша команда</h1>
        <p>{config.TEAM_NAME} · {team.length} учасників</p>
      </div>
      <div className="team">
        {team.length === 0 && <p className="muted">Поки нікого — додайте свій файл у src/data/team/ ✏️</p>}
        {team.map((m) => (
          <div className="member card" key={m.github}>
            <div className="avatar">{m.emoji}</div>
            <h3>{m.name}</h3>
            <span className="badge">{m.role}</span>
            <p className="muted">{m.about}</p>
            <a href={`https://github.com/${m.github}`} target="_blank" rel="noreferrer">@{m.github}</a>
          </div>
        ))}
      </div>

      {/* ✏️ [activity] <Activity /> */}
    </section>
  )
}
