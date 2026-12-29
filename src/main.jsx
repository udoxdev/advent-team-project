// ✅ ГОТОВО. Рядки ✏️ розкоментовують ті, хто виконує відповідне завдання.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import './styles.css'

// ✏️ [favorites] import { FavoritesProvider } from './features/favorites/FavoritesContext'

// ✏️ [login] import { AuthProvider } from './features/login/AuthContext'

let app = <App />

// ✏️ [favorites] app = <FavoritesProvider>{app}</FavoritesProvider>

// ✏️ [login] app = <AuthProvider>{app}</AuthProvider>

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>{app}</BrowserRouter>
  </StrictMode>
)
