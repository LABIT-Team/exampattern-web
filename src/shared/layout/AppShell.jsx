import { useEffect, useState } from 'react'
import Link from '../login/Links.jsx'
import { signOut } from '../login/auth.js'
import { navigate } from '../api-client/router.js'
import SidebarEmblem from '../motion/SidebarEmblem.jsx'
import './AppShell.css'

const NAV_BY_VARIANT = {
  student: [
    { id: 'overview', label: 'Overview', icon: 'grid', hint: 'Key metrics' },
    { id: 'topics', label: 'Topic breakdown', icon: 'bars', hint: 'Syllabus share' },
    { id: 'trends', label: 'Year-by-year', icon: 'trend', hint: 'Historical spread' },
    { id: 'sources', label: 'Source questions', icon: 'doc', hint: 'Paper trail' },
  ],
  instructor: [
    { id: 'overview', label: 'Overview', icon: 'grid', hint: 'Workspace pulse' },
    { id: 'upload', label: 'Upload & analyze', icon: 'upload', hint: 'Submit a paper' },
    { id: 'review', label: 'Review queue', icon: 'check', hint: 'Approve drafts' },
    { id: 'syllabus', label: 'Syllabus manager', icon: 'book', hint: 'Topic labels' },
    { id: 'uploads', label: 'Paper uploads', icon: 'layers', hint: 'Job monitor' },
    { id: 'coverage', label: 'Coverage view', icon: 'trend', hint: 'Published data' },
  ],
}

function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  switch (name) {
    case 'grid':
      return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>
    case 'bars':
      return <svg {...common}><path d="M4 7h11M4 12h16M4 17h7" /><circle cx="19" cy="7" r="2" /><circle cx="15" cy="17" r="2" /></svg>
    case 'trend':
      return <svg {...common}><path d="M3 17l5-5 4 3 6-7" /><path d="M15 8h3v3" /><path d="M3 21h18" /></svg>
    case 'doc':
      return <svg {...common}><path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></svg>
    case 'check':
      return <svg {...common}><path d="M9 12l2 2 4-4" /><rect x="3" y="3" width="18" height="18" rx="4" /></svg>
    case 'book':
      return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5z" /><path d="M8 8h8M8 12h6" /></svg>
    case 'upload':
      return <svg {...common}><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg>
    case 'layers':
      return <svg {...common}><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5M3 17l9 5 9-5" /></svg>
    case 'sun':
      return <svg {...common}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg>
    case 'moon':
      return <svg {...common}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
    case 'menu':
      return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
    case 'close':
      return <svg {...common}><path d="M6 6l12 12M18 6L6 18" /></svg>
    case 'out':
      return <svg {...common}><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></svg>
    default:
      return null
  }
}

function BrandMark() {
  return (
    <svg className="ep-brand-mark" viewBox="0 0 44 44" aria-hidden="true">
      <defs>
        <linearGradient id="ep-logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="40" height="40" rx="13" fill="url(#ep-logo-grad)" opacity="0.14" />
      <rect x="2.5" y="2.5" width="39" height="39" rx="12.5" fill="none" stroke="url(#ep-logo-grad)" strokeWidth="1.2" opacity="0.45" />
      <path d="M13 30V17l5.5 4.5L24 14l7 6.5V30" fill="none" stroke="url(#ep-logo-grad)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 30h18" stroke="url(#ep-logo-grad)" strokeWidth="2.6" strokeLinecap="round" />
      <circle className="ep-logo-dot" cx="24" cy="14" r="2.6" fill="var(--accent)" />
    </svg>
  )
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('ep-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* storage unavailable */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function AppShell({
  children,
  sample = false,
  courseName = '',
  variant = 'student',
  user = null,
  view = 'overview',
  onNavigate,
}) {
  const nav = NAV_BY_VARIANT[variant] || NAV_BY_VARIANT.student
  const [theme, setTheme] = useState(getInitialTheme)
  const [menuOpen, setMenuOpen] = useState(false)
  const active = nav.some((n) => n.id === view) ? view : 'overview'
  const activeItem = nav.find((n) => n.id === active)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('ep-theme', theme) } catch { /* storage unavailable */ }
  }, [theme])

  const go = (id) => {
    setMenuOpen(false)
    if (onNavigate) onNavigate(id)
    else document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }

  const initials = (user?.name || 'G').split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase()
  const roleLabel = variant === 'instructor' ? 'Instructor workspace' : 'Student workspace'

  return (
    <div className={`ep-app ep-app--${variant}`}>
      <div className="ep-ambient" aria-hidden="true">
        <span className="ep-ambient-a" />
        <span className="ep-ambient-b" />
        <span className="ep-ambient-grid" />
        <span className="ep-ambient-rings" />
        <span className="ep-ambient-scan" />
      </div>

      <button
        type="button"
        className="ep-mobile-toggle"
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((v) => !v)}
      >
        <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
      </button>

      {menuOpen && (
        <button
          type="button"
          className="ep-backdrop"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`ep-sidebar ${menuOpen ? 'is-open' : ''}`}>
        <div className="ep-brand">
          <BrandMark />
          <div className="ep-brand-text">
            <div className="ep-brand-name">ExamPattern <span>AI</span></div>
            <div className="ep-brand-sub">Assessment intelligence</div>
          </div>
        </div>

        <div className="ep-sidebar-body">
          <div className="ep-nav-label">{roleLabel}</div>
          <nav className="ep-nav" aria-label="Dashboard pages">
            {nav.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={`ep-nav-item ${active === item.id ? 'is-active' : ''}`}
                style={{ '--delay': `${i * 55}ms` }}
                onClick={() => go(item.id)}
                aria-current={active === item.id ? 'page' : undefined}
              >
                <span className="ep-nav-icon"><Icon name={item.icon} /></span>
                <span className="ep-nav-text">
                  <strong>{item.label}</strong>
                  <small>{item.hint}</small>
                </span>
              </button>
            ))}
          </nav>

          <div className="ep-sidebar-note">
            <div className="ep-sidebar-note-head">
              <span className="ep-status-dot" aria-hidden="true" />
              {sample ? 'Sample workspace' : 'Connected workspace'}
            </div>
            {courseName && <p className="ep-sidebar-course">{courseName}</p>}
            <p>
              {variant === 'instructor'
                ? 'Upload papers, review AI topic labels, and publish only approved questions.'
                : 'Historical counts from published papers only. Never future exam predictions.'}
            </p>
          </div>
        </div>

        <div className="ep-sidebar-foot">
          <SidebarEmblem variant={variant} />
          {user && (
            <button
              type="button"
              className="ep-sidebar-signout"
              onClick={() => { signOut(); navigate('/signin') }}
            >
              <Icon name="out" size={16} />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </aside>

      <div className="ep-main">
        <header className="ep-topbar">
          <div className="ep-crumb">
            <span>{variant === 'instructor' ? 'Instructor' : 'Analytics'}</span>
            <span className="ep-crumb-sep" aria-hidden="true">/</span>
            <strong>{activeItem?.label || 'Overview'}</strong>
            {courseName && <span className="ep-crumb-course">{courseName}</span>}
          </div>
          <div className="ep-topbar-actions">
            {sample && <span className="ep-sample-badge"><span className="ep-sample-dot" />Sample data</span>}
            {user ? (
              <div className="ep-user-menu">
                <span className="ep-avatar" aria-hidden="true">{initials}</span>
                <div className="ep-user-meta">
                  <strong>{user.name}</strong>
                  <small>{user.role === 'instructor' || user.role === 'admin' ? 'Instructor' : 'Student'}</small>
                </div>
              </div>
            ) : (
              <div className="ep-auth-links">
                <Link to="/signin" className="ep-top-signin">Sign in</Link>
                <Link to="/register" className="ep-top-register">Create account</Link>
              </div>
            )}
            <button
              type="button"
              className="ep-icon-btn"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
            </button>
          </div>
        </header>

        <div className="ep-view-stage">
          <div className={`ep-view ep-view--${variant}`} key={`${variant}-${active}`}>
            <div className="ep-content">{children}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
