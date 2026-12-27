import { useMemo, useState } from 'react'
import AuthLayout from './AuthLayout.jsx'
import Link from './Links.jsx'
import { register, roleHome } from './auth.js'
import { navigate } from '../api-client/router.js'

const ROLES = [
  { id: 'student', label: 'Student / Tutor', text: 'Upload papers and view topic coverage & trends' },
  { id: 'instructor', label: 'Instructor / Admin', text: 'Also manage syllabus and approve published questions' },
]

export default function Register({ onAuth }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('student')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const strength = useMemo(() => {
    let score = 0
    if (password.length >= 8) score++
    if (password.length >= 12) score++
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++
    return score
  }, [password])

  const strengthLabel = ['Too short', 'Weak', 'Fair', 'Strong', 'Excellent'][strength]

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    setTimeout(() => {
      try {
        const user = register({ name, email, password, role })
        onAuth?.(user)
        navigate(roleHome(user.role))
      } catch (err) {
        setError(err.message)
      } finally {
        setBusy(false)
      }
    }, 380)
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join your course workspace to analyze past exam papers."
      footer={<>Already have an account? <Link to="/signin">Sign in</Link></>}
    >
      {error && <div className="ep-auth-alert" role="alert">{error}</div>}

      <form className="ep-auth-form" onSubmit={submit} noValidate>
        <label className="ep-input-group">
          <span>Full name</span>
          <input
            type="text"
            autoComplete="name"
            placeholder="e.g. Selam Bekele"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>

        <label className="ep-input-group">
          <span>Email address</span>
          <input
            type="email"
            autoComplete="email"
            placeholder="you@aastu.edu.et"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <div className="ep-input-group">
          <span>Account type</span>
          <div className="ep-role-grid" role="radiogroup" aria-label="Account type">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={role === r.id}
                className={`ep-role-card ${role === r.id ? 'is-active' : ''}`}
                onClick={() => setRole(r.id)}
              >
                <span className="ep-role-radio" />
                <strong>{r.label}</strong>
                <small>{r.text}</small>
              </button>
            ))}
          </div>
          <p className="ep-role-note">Staff roles are verified by an administrator before approval in production.</p>
        </div>

        <label className="ep-input-group">
          <span>Password</span>
          <span className="ep-password-wrap">
            <input
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="ep-eye"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow((v) => !v)}
            >
              {show ? 'Hide' : 'Show'}
            </button>
          </span>
          {password && (
            <span className="ep-strength">
              <span className="ep-strength-bars">
                {[0, 1, 2, 3].map((i) => (
                  <i key={i} className={i < strength ? `is-on is-level-${strength}` : ''} />
                ))}
              </span>
              <small>{strengthLabel}</small>
            </span>
          )}
        </label>

        <label className="ep-input-group">
          <span>Confirm password</span>
          <input
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </label>

        <button type="submit" className="ep-auth-submit" disabled={busy}>
          {busy && <span className="ep-spinner" aria-hidden="true" />}
          {busy ? 'Creating account…' : 'Create account'}
        </button>
        <p className="ep-auth-terms">
          By creating an account you agree to use only authorized exam papers. Counts describe
          past papers and are not predictions of future questions.
        </p>
      </form>
    </AuthLayout>
  )
}
