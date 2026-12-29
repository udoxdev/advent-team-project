// ✅ ГОТОВО. Кожне завдання розкоментовує СВІЙ рядок ✏️ — так ви не заважаєте одне одному.
import { Routes, Route } from 'react-router'
import Header from './components/Header'
import CalendarPage from './pages/CalendarPage'
import DayPage from './pages/DayPage'
import TeamPage from './pages/TeamPage'

// ✏️ [snow] import Snow from './features/snow/Snow'

// ✏️ [favorites] import FavoritesPage from './features/favorites/FavoritesPage'

// ✏️ [wishes] import WishesPage from './features/wishes/WishesPage'

// ✏️ [login] import LoginPage from './features/login/LoginPage'
// ✏️ [login] import ProfilePage from './features/login/ProfilePage'
// ✏️ [login] import ProtectedRoute from './features/login/ProtectedRoute'

// ✏️ [nav404] import NotFound from './features/nav404/NotFound'

export default function App() {
  return (
    <>
      <Header />

      {/* ✏️ [snow] <Snow /> */}

      <main className="page">
        <Routes>
          <Route path="/" element={<CalendarPage />} />
          <Route path="/day/:id" element={<DayPage />} />
          <Route path="/team" element={<TeamPage />} />

          {/* ✏️ [favorites] <Route path="/favorites" element={<FavoritesPage />} /> */}

          {/* ✏️ [wishes] <Route path="/wishes" element={<WishesPage />} /> */}

          {/* ✏️ [login] <Route path="/login" element={<LoginPage />} /> */}
          {/* ✏️ [login] <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} /> */}

          {/* ✏️ [nav404] <Route path="*" element={<NotFound />} /> */}
        </Routes>
      </main>
      <footer className="footer">Зроблено командою з ❤️ · Creator IT Academy</footer>
    </>
  )
}
