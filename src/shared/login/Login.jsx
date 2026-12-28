import { useState } from 'react'
import { signInUser } from './auth'
import './login.css'

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await signInUser(username, password)

      if (result.isSignedIn) {
        onLogin()
      } else {
        setError(
          `Additional authentication required: ${result.nextStep.signInStep}`
        )
      }
    } catch (err) {
      setError(err.message || 'Sign-in failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand">
          <div className="login-brand-mark">EP</div>
          <span>ExamPattern <strong>AI</strong></span>
        </div>

        <div className="login-brand-content">
          <span className="login-eyebrow">ASSESSMENT INTELLIGENCE</span>
          <h1>Smarter insights.<br />Better assessments.</h1>
          <p>
            A centralized workspace for managing examination papers,
            reviewing questions, and understanding assessment patterns.
          </p>

          <div className="login-feature-list">
            <div><span>01</span> Examination paper management</div>
            <div><span>02</span> Intelligent question review</div>
            <div><span>03</span> Assessment insights</div>
          </div>
        </div>

        <div className="login-brand-footer">
          ExamPattern AI · Instructor Workspace
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-container">
          <div className="login-mobile-brand">
            <div className="login-brand-mark">EP</div>
            <span>ExamPattern <strong>AI</strong></span>
          </div>

          <span className="login-welcome-label">INSTRUCTOR PORTAL</span>
          <h2>Welcome back</h2>
          <p className="login-subtitle">
            Sign in to access your academic workspace.
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="username">Username or email</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username or email"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />

            {error && <div className="login-error" role="alert">{error}</div>}

            <button type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <span aria-hidden="true"> →</span>}
            </button>
          </form>

          <p className="login-security-note">
            <span>●</span> Secure instructor authentication
          </p>
        </div>

        <div className="login-copyright">
          © 2026 ExamPattern AI. All rights reserved.
        </div>
      </section>
    </main>
  )
}