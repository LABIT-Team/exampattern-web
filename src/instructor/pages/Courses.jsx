import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { apiRequest } from '../../shared/api-client/api'
import '../styles/instructor.css'

function Courses({ onNavigate }) {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadCourses() {
      try {
        setLoading(true)
        setError('')

        const response = await apiRequest('/courses')

        const courseList = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.courses)
            ? response.data.courses
            : null

        if (!courseList) {
          throw new Error(
            'Unexpected courses response. Please verify the backend response schema.'
          )
        }

        if (isMounted) {
          setCourses(courseList)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load courses.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadCourses()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="courses" onNavigate={onNavigate} />

      <main className="dashboard">
        <header className="upload-page-header">
          <div className="page-breadcrumb">
            Pages / <strong>Courses</strong>
          </div>

          <h1>My Courses</h1>
          <p>
            Manage your assigned courses and monitor examination materials.
          </p>
        </header>

        <section className="course-summary">
          <div className="card">
            <h3>Total Courses</h3>
            <p>{loading ? '...' : courses.length}</p>
            <small>Courses returned by the backend</small>
          </div>
        </section>

        <section className="courses-container">
          <div className="section-heading">
            <div>
              <h2>Course List</h2>
              <p>Your assigned academic courses.</p>
            </div>
          </div>

          {loading && <p>Loading your courses...</p>}

          {error && (
            <div className="upload-error" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && courses.length === 0 && (
            <p>No courses are currently assigned to your account.</p>
          )}

          {!loading && !error && courses.length > 0 && (
            <div className="courses-grid">
              {courses.map((course, index) => {
                const courseId = course.course_id || course.id

                return (
                  <article
                    className="course-card"
                    key={courseId || `course-${index}`}
                  >
                    <div className="course-card-top">
                      <span className="course-code">
                        {course.code || course.course_code || courseId || 'Course ID unavailable'}
                      </span>

                      <span className="course-status">
                        {course.status || 'Assigned'}
                      </span>
                    </div>

                    <h3>
                      {course.name ||
                        course.course_name ||
                        course.title ||
                        'Course details unavailable'}
                    </h3>

                    {course.department && (
                      <p className="course-department">
                        {course.department}
                      </p>
                    )}

                    {course.year && (
                      <div className="course-details">
                        <div>
                          <span>Academic Year</span>
                          <strong>{course.year}</strong>
                        </div>
                      </div>
                    )}

                    <button
                      className="course-view-button"
                      disabled={!courseId}
                      onClick={() => onNavigate('upload', course)}
                    >
                      View Exam Papers →
                    </button>

                    {!courseId && (
                      <small>
                        This course cannot be opened because its ID is missing.
                      </small>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default Courses