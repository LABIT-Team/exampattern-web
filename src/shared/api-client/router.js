import { useEffect, useState } from 'react'

export function currentPath() {
  return window.location.pathname || '/'
}

export function navigate(path, { replace = false } = {}) {
  if (path === currentPath()) return
  if (replace) window.history.replaceState({}, '', path)
  else window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo({ top: 0, behavior: 'instant' })
}

export function useRoute() {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    const onChange = () => setPath(currentPath())
    window.addEventListener('popstate', onChange)
    return () => window.removeEventListener('popstate', onChange)
  }, [])
  return path
}

export function viewPath(section, view) {
  if (section === 'instructor') return view === 'overview' ? '/instructor' : `/instructor/${view}`
  return view === 'overview' ? '/' : `/student/${view}`
}

export function parseRoute(path) {
  const parts = (path || '/').replace(/\/+$/, '').split('/').filter(Boolean)
  const head = parts[0] || ''
  if (head === 'signin') return { page: 'signin', view: 'overview' }
  if (head === 'register') return { page: 'register', view: 'overview' }
  if (head === 'instructor') return { page: 'instructor', view: parts[1] || 'overview' }
  if (head === 'student') return { page: 'student', view: parts[1] || 'overview' }
  return { page: 'student', view: 'overview' }
}
