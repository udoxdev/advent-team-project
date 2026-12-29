import { useFavorites } from './FavoritesContext'

export default function StarButton({ id }) {
  const { has, toggle } = useFavorites()
  return (
    <button className="btn ghost" onClick={() => toggle(id)}>
      {has(id) ? '⭐ В обраному' : '☆ В обране'}
    </button>
  )
}
