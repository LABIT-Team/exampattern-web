import Tilt from '../shared/motion/Tilt.jsx'
import StudentOrbit from '../shared/motion/StudentOrbit.jsx'
import InfoTip from './InfoTip.jsx'
import useCountUp from './useCountUp.js'

export const pct = (v) => (v === null || v === undefined ? 'No data' : `${Math.round(v * 100)}%`)

export function Glyph({ name }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  switch (name) {
    case 'papers':
      return <svg {...common}><path d="M6 3h8l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M14 3v4h4M8 12h7M8 16h5" /></svg>
    case 'questions':
      return <svg {...common}><path d="M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.4" /><circle cx="12" cy="17.5" r="0.9" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="9" /></svg>
    case 'coverage':
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><circle cx="12" cy="12" r="2.5" /></svg>
    case 'unclassified':
      return <svg {...common}><path d="M12 3.5L2.8 19.5a1 1 0 0 0 .9 1.5h16.6a1 1 0 0 0 .9-1.5L12 3.5z" /><path d="M12 9v5M12 17.4v.2" /></svg>
    case 'clear':
      return <svg {...common}><path d="M6 6l12 12M18 6L6 18" /></svg>
    case 'spark':
      return <svg {...common}><path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2z" /></svg>
    case 'retry':
      return <svg {...common}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
    case 'book':
      return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5z" /><path d="M8 8h8M8 12h6" /></svg>
    case 'arrow':
      return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    default:
      return null
  }
}

export function StatCard({ label, value, suffix = '', foot, hint, icon, tone, delay }) {
  const animated = useCountUp(typeof value === 'number' ? value : 0)
  const shown = typeof value === 'number' ? Math.round(animated) : value
  return (
    <Tilt as="article" max={7} className={`ep-stat ep-stat--${tone}`} style={{ '--delay': `${delay}ms` }}>
      <div className="ep-stat-top">
        <span className="ep-stat-icon"><Glyph name={icon} /></span>
        <span className="ep-stat-glow" aria-hidden="true" />
      </div>
      <div className="ep-stat-value">
        {shown}<span className="ep-stat-suffix">{suffix}</span>
      </div>
      <div className="ep-stat-label">
        {label} <InfoTip text={hint} />
      </div>
      <div className="ep-stat-foot">{foot}</div>
    </Tilt>
  )
}

export function PageHead({ kicker, title, highlight, sub, children }) {
  return (
    <section className="ep-hero ep-pagehead">
      <div className="ep-hero-copy">
        <div className="ep-eyebrow">
          <Glyph name="spark" />
          <span>{kicker}</span>
        </div>
        <h1>{title} {highlight && <em>{highlight}</em>}</h1>
        <p className="ep-hero-sub">{sub}</p>
        {children && <div className="ep-pagehead-actions">{children}</div>}
      </div>
      <StudentOrbit />
    </section>
  )
}
