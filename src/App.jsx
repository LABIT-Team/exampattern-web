
import { useEffect, useState } from 'react'

import Dashboard from './instructor/pages/Dashboard'
import UploadPaper from './instructor/pages/UploadPaper'
import Courses from './instructor/pages/Courses'
import Syllabus from './instructor/pages/Syllabus'
import ReviewQuestions from './instructor/pages/ReviewQuestions'

import Login from './shared/login/Login'
import { getAccessToken, signOutUser } from './shared/login/auth'
import { checkBackendHealth } from './shared/api-client/api'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [activePage, setActivePage] = useState('dashboard')
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [selectedPaper, setSelectedPaper] = useState(null)
  const [backendStatus, setBackendStatus] = useState('Not tested')

  const isPreviewMode =
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get('preview') === 'true'

  useEffect(() => {
    async function checkSession() {
      try {
        await getAccessToken()
        setIsAuthenticated(true)
      } catch {
        setIsAuthenticated(false)
      } finally {
        setCheckingSession(false)
      }
    }

    checkSession()
  }, [])

  const handleNavigate = (page, context = null) => {
    setActivePage(page)

    if (page === 'review' && context) {
      const paper = {
        ...context,
        id: context.id || context.paper_id,
        paper_id: context.paper_id || context.id,
        course_id:
          context.course_id ||
          selectedCourse?.course_id ||
          selectedCourse?.id ||
          null,
      }

      setSelectedPaper(paper)
      console.log('Selected paper for review:', paper)
    } else if (page !== 'review' && context) {
      setSelectedCourse(context)
    }
  }

  const handleUploadComplete = (paper) => {
    const normalizedPaper = {
      ...paper,
      id: paper.id || paper.paper_id,
      paper_id: paper.paper_id || paper.id,
      course_id:
        paper.course_id ||
        selectedCourse?.course_id ||
        selectedCourse?.id ||
        null,
      upload_status: 'uploaded',
    }

    setSelectedPaper(normalizedPaper)
    console.log('Upload completed. Selected paper:', normalizedPaper)
  }

  const handleLogout = async () => {
    try {
      await signOutUser()
      setIsAuthenticated(false)
      setActivePage('dashboard')
      setSelectedCourse(null)
      setSelectedPaper(null)
      setBackendStatus('Not tested')
    } catch (error) {
      console.error('Sign-out failed:', error)
    }
  }

  const testBackend = async () => {
    setBackendStatus('Checking...')

    try {
      const result = await checkBackendHealth()
      setBackendStatus('Connected: ' + result.status)
    } catch (error) {
      setBackendStatus('Connection failed: ' + error.message)
    }
  }

  if (!isPreviewMode && checkingSession) {
    return <p>Checking authentication...</p>
  }

  if (!isAuthenticated && !isPreviewMode) {
    return <Login onLogin={() => setIsAuthenticated(true)} />
  }

  return (
    <>
      {isPreviewMode && (
        <div
          style={{
            padding: '10px 16px',
            background: '#fff4d6',
            color: '#765500',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          DEVELOPMENT PREVIEW MODE — Authentication is bypassed locally.
        </div>
      )}

      <div style={{ padding: '12px', background: '#f3f4f6' }}>
        <button onClick={testBackend}>
          Test Backend Connection
        </button>

        <span style={{ marginLeft: '12px' }}>
          {backendStatus}
        </span>

        {!isPreviewMode && (
          <button
            onClick={handleLogout}
            style={{ marginLeft: '12px' }}
          >
            Sign Out
          </button>
        )}
      </div>

      {activePage === 'dashboard' && (
        <Dashboard onNavigate={handleNavigate} />
      )}

      {activePage === 'upload' && (
        <UploadPaper
          onNavigate={handleNavigate}
          selectedCourse={selectedCourse}
          selectedPaper={selectedPaper}
          onUploadComplete={handleUploadComplete}
        />
      )}

      {activePage === 'courses' && (
        <Courses onNavigate={handleNavigate} />
      )}

      {activePage === 'syllabus' && (
        <Syllabus onNavigate={handleNavigate} />
      )}

      {activePage === 'review' && (
        <ReviewQuestions
          onNavigate={handleNavigate}
          selectedPaper={selectedPaper}
        />
      )}
    </>
  )
}

export default App
