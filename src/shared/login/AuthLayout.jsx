import { useEffect, useState } from 'react'
import Link from './Links.jsx'
import './AuthLayout.css'

function ThemeButton() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  return (
    <button
      type="button"
      className="ep-auth-theme"
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
    >
      {theme === 'dark' ? '☀' : '☾'}
    </button>
  )
}

function BrandMark() {
  return (
    <svg className="ep-auth-mark" viewBox="0 0 44 44" aria-hidden="true">
      <defs>
        <linearGradient id="ep-auth-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="40" height="40" rx="13" fill="url(#ep-auth-grad)" opacity="0.16" />
      <path d="M13 30V17l5.5 4.5L24 14l7 6.5V30" fill="none" stroke="url(#ep-auth-grad)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 30h18" stroke="url(#ep-auth-grad)" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="24" cy="14" r="2.6" fill="var(--accent)" />
    </svg>
  )
}

const FEATURES = [
  { title: 'See what exams repeated', text: 'Topic frequency and paper spread across years.' },
  { title: 'Trace every single count', text: 'Jump straight to the paper, question, and page.' },
  { title: 'Review before publishing', text: 'Instructors approve or correct AI topic labels.' },
]

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="ep-auth">
      <section className="ep-auth-story" aria-label="About ExamPattern AI">
        <div className="ep-auth-story-bg" aria-hidden="true">
          <span className="ep-auth-orb ep-auth-orb-a" />
          <span className="ep-auth-orb ep-auth-orb-b" />
          <span className="ep-auth-grid" />
        </div>

        <div className="ep-auth-brand">
          <BrandMark />
          <div>
            <div className="ep-auth-brand-name">ExamPattern <span>AI</span></div>
            <div className="ep-auth-brand-sub">Assessment intelligence</div>
          </div>
        </div>

        <div className="ep-auth-pitch">
          <div className="ep-auth-kicker"><span /> Historical insight, not prediction</div>
          <h1>Turn past papers into <em>clear patterns.</em></h1>
          <p>
            Understand which syllabus topics appeared before, how often, and where every
            question came from — for students preparing and instructors reviewing coverage.
          </p>

          <div className="ep-auth-features">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="ep-auth-feature" style={{ '--i': i }}>
                <span className="ep-auth-feature-num">0{i + 1}</span>
                <div><strong>{f.title}</strong><span>{f.text}</span></div>
              </div>
            ))}
          </div>
        </div>

        <div className="ep-auth-visual" aria-hidden="true">
          <div className="ep-vis-card ep-vis-card-a">
            <span className="ep-vis-dot" style={{ background: '#14b8a6' }} />
            <div><strong>Queues</strong><small>50% of questions · 2 papers</small></div>
            <span className="ep-vis-bar"><i style={{ width: '50%', background: '#14b8a6' }} /></span>
          </div>
          <div className="ep-vis-card ep-vis-card-b">
            <span className="ep-vis-dot" style={{ background: '#6366f1' }} />
            <div><strong>Arrays</strong><small>16% of questions · 1 paper</small></div>
            <span className="ep-vis-bar"><i style={{ width: '17%', background: '#6366f1' }} /></span>
          </div>
          <div className="ep-vis-ring">
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="48" fill="none" stroke="var(--border)" strokeWidth="9" />
              <circle className="ep-vis-ring-arc" cx="60" cy="60" r="48" fill="none" stroke="var(--accent)" strokeWidth="9" strokeLinecap="round" strokeDasharray="226" strokeDashoffset="56" transform="rotate(-90 60 60)" />
            </svg>
            <strong>75%</strong>
            <small>coverage</small>
          </div>
        </div>

        <div className="ep-auth-foot">Addis Ababa Science and Technology University · Capstone</div>
      </section>

      <section className="ep-auth-panel">
        <div className="ep-auth-panel-top">
          <Link to="/" className="ep-auth-back">← Back to dashboard</Link>
          <ThemeButton />
        </div>

        <div className="ep-auth-card">
          <div className="ep-auth-card-head">
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          {children}
        </div>

        <div className="ep-auth-panel-foot">{footer}</div>
      </section>
    </div>
  )
}
