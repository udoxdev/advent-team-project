// 🏷 Кнопки-фільтри за типом віконця
import './filter.css'
const TYPES = [
  ['all', '🎄 Усі'],
  ['quote', '💬 Цитати'],
  ['recipe', '🍪 Рецепти'],
  ['tip', '💡 Поради'],
  ['game', '🎮 Ігри'],
  ['story', '📖 Історії']
]

export default function TypeFilter({ value, onChange }) {
  return (
    <div className="type-filter">
      {TYPES.map(([type, label]) => (
        <button
          key={type}
          className={'btn ' + (value === type ? '' : 'ghost')}
          onClick={() => onChange(type)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
