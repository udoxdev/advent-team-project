import './search.css'
export default function SearchBox({ value, onChange }) {
  return (
    <input
      className="search"
      type="search"
      placeholder="🔍 Пошук віконця…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}
