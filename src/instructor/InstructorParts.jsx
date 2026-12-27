import Tilt from '../shared/motion/Tilt.jsx'
import InstructorScanner from '../shared/motion/InstructorScanner.jsx'
import InfoTip from '../student/InfoTip.jsx'
import useCountUp from '../student/useCountUp.js'

export function Glyph({ name }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  switch (name) {
    case 'check': return <svg {...common}><path d="M20 6L9 17l-5-5" /></svg>
    case 'x': return <svg {...common}><path d="M18 6L6 18M6 6l12 12" /></svg>
    case 'undo': return <svg {...common}><path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></svg>
    case 'plus': return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>
    case 'search': return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
    case 'clock': return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
    case 'book': return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5z" /><path d="M8 8h8M8 12h6" /></svg>
    case 'layers': return <svg {...common}><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5M3 17l9 5 9-5" /></svg>
    case 'spark': return <svg {...common}><path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2z" /></svg>
    case 'trash': return <svg {...common}><path d="M4 7h16M10 4h4M6 7l1 13h10l1-13M10 11v6M14 11v6" /></svg>
    case 'arrow': return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    case 'upload': return <svg {...common}><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg>
    default: return null
  }
}

export function StatCard({ label, value, foot, hint, icon, tone, delay }) {
  const animated = useCountUp(value)
  return (
    <Tilt as="article" max={7} className={`ep-istat ep-istat--${tone}`} style={{ '--delay': `${delay}ms` }}>
      <div className="ep-istat-top">
        <span className="ep-istat-icon"><Glyph name={icon} /></span>
        <span className="ep-istat-glow" aria-hidden="true" />
      </div>
      <div className="ep-istat-value">{Math.round(animated)}</div>
      <div className="ep-istat-label">{label} <InfoTip text={hint} /></div>
      <div className="ep-istat-foot">{foot}</div>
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
      <InstructorScanner />
    </section>
  )
}
