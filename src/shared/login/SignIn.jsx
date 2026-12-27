import { useState } from 'react'
import AuthLayout from './AuthLayout.jsx'
import Link from './Links.jsx'
import { DEMO_ACCOUNTS, roleHome, signIn } from './auth.js'
import { navigate } from '../api-client/router.js'

export default function SignIn({ onAuth, next, reason }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(reason || '')

  const submit = (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.')
      return
    }
    setBusy(true)
    // Small delay makes the loading state visible and matches async API behavior.
    setTimeout(() => {
      try {
        const user = signIn(email, password)
        onAuth?.(user)
        const staff = user.role === 'instructor' || user.role === 'admin'
        const target = next && next !== '/signin' && !(next.startsWith('/instructor') && !staff)
          ? next
          : roleHome(user.role)
        navigate(target)
      } catch (err) {
        setError(err.message)
      } finally {
        setBusy(false)
      }
    }, 380)
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to review papers, manage the syllabus, or explore past exam coverage."
      footer={<>New to ExamPattern AI? <Link to="/register">Create an account</Link></>}
    >
      {error && <div className="ep-auth-alert" role="alert">{error}</div>}
      {notice && <div className="ep-auth-notice" role="status">{notice}</div>}

      <form className="ep-auth-form" onSubmit={submit} noValidate>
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

        <label className="ep-input-group">
          <span className="ep-input-label-row">
            Password
            <button
              type="button"
              className="ep-inline-link"
              onClick={() => setNotice('Password reset will be available once the backend login service is connected.')}
            >
              Forgot password?
            </button>
          </span>
          <span className="ep-password-wrap">
            <input
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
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
        </label>

        <button type="submit" className="ep-auth-submit" disabled={busy}>
          {busy && <span className="ep-spinner" aria-hidden="true" />}
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="ep-auth-divider"><span>or use a demo account</span></div>

      <div className="ep-demo-grid">
        {DEMO_ACCOUNTS.map((acc) => (
          <button
            key={acc.id}
            type="button"
            className="ep-demo-btn"
            onClick={() => {
              setEmail(acc.email)
              setPassword(acc.password)
              setError('')
              setNotice(`Filled ${acc.role} demo credentials — click Sign in.`)
            }}
          >
            <span className="ep-demo-role">{acc.role === 'instructor' ? 'Instructor' : 'Student'}</span>
            <strong>{acc.name}</strong>
            <small>{acc.email}</small>
          </button>
        ))}
      </div>
    </AuthLayout>
  )
}
