// ✅ ГОТОВО. Рядки ✏️ розкоментовують ті, хто виконує відповідне завдання.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import './styles.css'

import { FavoritesProvider } from './features/favorites/FavoritesContext'

import { AuthProvider } from './features/login/AuthContext'

let app = <App />

app = <FavoritesProvider>{app}</FavoritesProvider>

app = <AuthProvider>{app}</AuthProvider>

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>{app}</BrowserRouter>
  </StrictMode>
)
