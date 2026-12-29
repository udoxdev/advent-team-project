// ✅ ГОТОВО. Шапка з меню. Місця ✏️ — для завдань.
import { NavLink } from 'react-router'
import { config } from '../config'

// ✏️ [weather] import Weather from '../features/weather/Weather'

// ✏️ [login] import UserBadge from '../features/login/UserBadge'

export default function Header() {
  return (
    <header className="header">
      <NavLink to="/" className="logo">
        🎄 <span>{config.TEAM_NAME}</span>
      </NavLink>
      <nav>
        <NavLink to="/" end>Календар</NavLink>

        {/* ✏️ [favorites] <NavLink to="/favorites">⭐ Обране</NavLink> */}

        {/* ✏️ [wishes] <NavLink to="/wishes">💌 Побажання</NavLink> */}

        <NavLink to="/team">Команда</NavLink>
      </nav>
      <div className="header-right">
        {/* ✏️ [weather] <Weather /> */}

        {/* ✏️ [login] <UserBadge /> */}
      </div>
    </header>
  )
}
