import { useCallback, useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { apiRequest } from '../../shared/api-client/api'
import '../styles/instructor.css'

function getResponseData(response) {
  if (response?.ok === false) {
    throw new Error(response.error || 'The backend request failed.')
  }

  return response?.data
}

function getCourses(response) {
  const data = getResponseData(response)

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.courses)) return data.courses

  return []
}

export default function Dashboard({ onNavigate }) {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCourses = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await apiRequest('/courses')
      setCourses(getCourses(response))
    } catch (err) {
      setError(err.message || 'Unable to load dashboard information.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCourses()
  }, [loadCourses])

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="dashboard" onNavigate={onNavigate} />

      <main className="dashboard">
        <header className="dashboard-header">
          <div className="topbar">
            <div className="breadcrumb">
              <span>Pages</span>
              <span>/</span>
              <strong>Dashboard</strong>
            </div>

            <div className="topbar-actions">
              <div className="profile">
                <div className="profile-avatar">IN</div>

                <div>
                  <strong>Instructor</strong>
                  <small>Academic Staff</small>
                </div>
              </div>
            </div>
          </div>

          <div className="welcome-section">
            <div>
              <h1>Instructor Dashboard</h1>
              <p>
                Manage your courses, examination papers, and question reviews.
              </p>
            </div>

            <button
              type="button"
              className="upload-button"
              onClick={() => onNavigate('courses')}
            >
              + Upload Exam Paper
            </button>
          </div>
        </header>

        {error && (
          <div className="upload-error" role="alert">
            <p>{error}</p>

            <button
              type="button"
              className="secondary-button"
              onClick={loadCourses}
              disabled={loading}
            >
              Try Again
            </button>
          </div>
        )}

        <section className="overview-section">
          <h2>Overview</h2>

          <div className="overview-cards">
            <div className="card">
              <h3>Total Courses</h3>

              <p>
                {loading ? '...' : error ? 'Unavailable' : courses.length}
              </p>

              <small>Courses assigned to your account</small>
            </div>

            <div className="card">
              <h3>Uploaded Papers</h3>
              <p>Not available</p>
              <small>Paper summary endpoint not confirmed</small>
            </div>

            <div className="card">
              <h3>Pending Reviews</h3>
              <p>Not available</p>
              <small>Review summary endpoint not confirmed</small>
            </div>

            <div className="card">
              <h3>Approved Papers</h3>
              <p>Not available</p>
              <small>Publication summary endpoint not confirmed</small>
            </div>
          </div>
        </section>

        <section className="recent-papers">
          <div className="section-heading">
            <div>
              <h2>Recent Exam Papers</h2>
              <p>
                Monitor uploaded and reviewed examination papers.
              </p>
            </div>

            <button
              type="button"
              className="view-all-button"
              onClick={() => onNavigate('courses')}
            >
              View Courses
            </button>
          </div>

          {loading ? (
            <div className="upload-notice" role="status">
              Loading your course information...
            </div>
          ) : error ? (
            <div className="upload-notice">
              <strong>Course information is unavailable.</strong>
              <p>
                Resolve the loading error before viewing your assigned courses.
              </p>
            </div>
          ) : courses.length === 0 ? (
            <div className="upload-notice">
              <strong>No courses assigned yet.</strong>
              <p>
                Your assigned courses will appear here when they become
                available through the backend.
              </p>
            </div>
          ) : (
            <div className="upload-notice">
              <strong>Paper activity is not available yet.</strong>
              <p>
                The current backend integration does not provide an endpoint
                for listing all uploaded papers. Your course information
                is available, but paper activity cannot be displayed yet.
              </p>

              <button
                type="button"
                className="secondary-button"
                onClick={() => onNavigate('courses')}
              >
                Go to Courses
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}