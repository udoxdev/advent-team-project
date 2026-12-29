// ✅ ГОТОВО. Кожне завдання розкоментовує СВІЙ рядок ✏️ — так ви не заважаєте одне одному.
import { Routes, Route } from 'react-router'
import Header from './components/Header'
import CalendarPage from './pages/CalendarPage'
import DayPage from './pages/DayPage'
import TeamPage from './pages/TeamPage'

import Snow from './features/snow/Snow'

import FavoritesPage from './features/favorites/FavoritesPage'

import WishesPage from './features/wishes/WishesPage'

import LoginPage from './features/login/LoginPage'
import ProfilePage from './features/login/ProfilePage'
import ProtectedRoute from './features/login/ProtectedRoute'

import NotFound from './features/nav404/NotFound'

export default function App() {
  return (
    <>
      <Header />

      <Snow />

      <main className="page">
        <Routes>
          <Route path="/" element={<CalendarPage />} />
          <Route path="/day/:id" element={<DayPage />} />
          <Route path="/team" element={<TeamPage />} />

          <Route path="/favorites" element={<FavoritesPage />} />

          <Route path="/wishes" element={<WishesPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">Зроблено командою з ❤️ · Creator IT Academy</footer>
    </>
  )
}
