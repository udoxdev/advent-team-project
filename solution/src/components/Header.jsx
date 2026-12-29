// ✅ ГОТОВО. Шапка з меню. Місця ✏️ — для завдань.
import { NavLink } from 'react-router'
import { config } from '../config'

import Weather from '../features/weather/Weather'

import UserBadge from '../features/login/UserBadge'

export default function Header() {
  return (
    <header className="header">
      <NavLink to="/" className="logo">
        🎄 <span>{config.TEAM_NAME}</span>
      </NavLink>
      <nav>
        <NavLink to="/" end>Календар</NavLink>

        <NavLink to="/favorites">⭐ Обране</NavLink>

        <NavLink to="/wishes">💌 Побажання</NavLink>

        <NavLink to="/team">Команда</NavLink>
      </nav>
      <div className="header-right">
        <Weather />

        <UserBadge />
      </div>
    </header>
  )
}
