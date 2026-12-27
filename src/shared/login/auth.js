/**
 * Demo authentication backed by localStorage.
 * Replace these helpers with real API calls once the shared login (Role 1) lands.
 */

const SESSION_KEY = 'ep-session'
const USERS_KEY = 'ep-users'

export const DEMO_ACCOUNTS = [
  {
    id: 'U-INST',
    name: 'Selam Bekele',
    email: 'instructor@aastu.edu.et',
    password: 'demo1234',
    role: 'instructor',
  },
  {
    id: 'U-STUD',
    name: 'Aman Tadesse',
    email: 'student@aastu.edu.et',
    password: 'demo1234',
    role: 'student',
  },
]

const readUsers = () => {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') } catch { return [] }
}

const publicUser = ({ id, name, email, role }) => ({ id, name, email, role })

export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function roleHome(role) {
  return role === 'instructor' || role === 'admin' ? '/instructor' : '/student'
}

export function signIn(email, password) {
  const all = [...DEMO_ACCOUNTS, ...readUsers()]
  const user = all.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase())
  if (!user || user.password !== password) {
    throw new Error('Incorrect email or password. Try the demo accounts below.')
  }
  const session = { ...publicUser(user), token: `demo-${user.id}` }
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)) } catch { /* ignore */ }
  return session
}

export function register({ name, email, password, role }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanName = String(name || '').trim()
  if (cleanName.length < 2) throw new Error('Please enter your full name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Please enter a valid email address.')
  if (password.length < 8) throw new Error('Password must be at least 8 characters.')
  const all = [...DEMO_ACCOUNTS, ...readUsers()]
  if (all.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email already exists. Try signing in.')
  }
  const user = {
    id: `U-${Date.now().toString(36).toUpperCase()}`,
    name: cleanName,
    email: cleanEmail,
    password,
    role,
  }
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify([...readUsers(), user]))
  } catch { /* ignore */ }
  const session = { ...publicUser(user), token: `demo-${user.id}` }
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)) } catch { /* ignore */ }
  return session
}

export function signOut() {
  try { localStorage.removeItem(SESSION_KEY) } catch { /* ignore */ }
}
