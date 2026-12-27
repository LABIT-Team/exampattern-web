import Tilt from './Tilt.jsx'
import './SidebarEmblem.css'

const SLICES = [-6, -4, -2, 0, 2, 4, 6]

/** Small 3D brand medallion that floats in the sidebar footer. */
export default function SidebarEmblem({ variant = 'student' }) {
  return (
    <Tilt max={12} className={`ep-emblem-card ep-emblem-card--${variant}`}>
      <div className="ep-emblem-scene" aria-hidden="true">
        <div className="ep-emblem-aura" />
        <div className="ep-emblem-orbit">
          <span className="ep-emblem-dot ep-emblem-dot--a" />
          <span className="ep-emblem-dot ep-emblem-dot--b" />
        </div>
        <div className="ep-emblem-coin">
          {SLICES.map((z) => (
            <span key={z} className="ep-emblem-slice" style={{ '--z': `${z}px` }} />
          ))}
          <span className="ep-emblem-face ep-emblem-face--front">EP</span>
          <span className="ep-emblem-face ep-emblem-face--back">{variant === 'instructor' ? '✓' : '✦'}</span>
        </div>
        <span className="ep-emblem-caption">{variant === 'instructor' ? 'REVIEW' : 'INSIGHT'}</span>
      </div>
      <div className="ep-emblem-meta">
        <strong>ExamPattern <em>AI</em></strong>
        <small>{variant === 'instructor' ? 'Instructor edition' : 'Study edition'} · v1.0</small>
      </div>
    </Tilt>
  )
}
