import { useProgress } from './useProgress'
import './progress.css'

export default function ProgressBar({ total }) {
  const { seen } = useProgress()
  const percent = Math.round((seen.length / total) * 100)
  return (
    <div className="progress" title={`${percent}%`}>
      <div className="progress-line"><i style={{ width: percent + '%' }} /></div>
      <span>Відкрито {seen.length} з {total}</span>
    </div>
  )
}
