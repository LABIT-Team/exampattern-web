import { useState } from 'react'
import { parseRoute, useRoute } from './shared/api-client/router.js'
import { getSession } from './shared/login/auth.js'
import SignIn from './shared/login/SignIn.jsx'
import Register from './shared/login/Register.jsx'
import Dashboard from './student/Dashboard.jsx'
import InstructorDashboard from './instructor/InstructorDashboard.jsx'
import './shared/motion/Motion3D.css'

export default function App() {
  const path = useRoute()
  const [user, setUser] = useState(getSession)
  const { page, view } = parseRoute(path)
  const isStaff = user && (user.role === 'instructor' || user.role === 'admin')

  if (page === 'signin') {
    const next = new URLSearchParams(window.location.search).get('next')
    return <SignIn onAuth={setUser} next={next} />
  }

  if (page === 'register') {
    return <Register onAuth={setUser} />
  }

  if (page === 'instructor') {
    if (!isStaff) {
      return (
        <SignIn
          onAuth={setUser}
          next={view === 'overview' ? '/instructor' : `/instructor/${view}`}
          reason="Sign in with an instructor or admin account to open the instructor workspace. Use the instructor demo account below."
        />
      )
    }
    return <InstructorDashboard user={user} view={view} />
  }

  // '/' and '/student' show the student analytics dashboard (demo mode when signed out).
  return <Dashboard token={user?.token} user={user} view={view} />
}
