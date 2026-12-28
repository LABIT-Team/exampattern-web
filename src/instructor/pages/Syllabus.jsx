
import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { apiRequest } from '../../shared/api-client/api'
import '../styles/instructor.css'

function getResponseData(response) {
  if (response?.ok === false) {
    throw new Error(response.error || 'The backend request failed.')
  }

  return response?.data
}

function Syllabus({ onNavigate }) {
  const [syllabi, setSyllabi] = useState([])
  const [courses, setCourses] = useState([])
  const [selectedSyllabus, setSelectedSyllabus] = useState(null)
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)
  const [topicsLoading, setTopicsLoading] = useState(false)
  const [error, setError] = useState('')
  const [topicsError, setTopicsError] = useState('')

  useEffect(() => {
    async function loadSyllabi() {
      setLoading(true)
      setError('')

      try {
        const courseResponse = await apiRequest('/courses')
        const courseData = getResponseData(courseResponse)

        const courseList = Array.isArray(courseData)
          ? courseData
          : courseData?.courses || []

        setCourses(courseList)

        const syllabusResults = await Promise.all(
          courseList.map(async course => {
            const courseId = course.course_id || course.id

            if (!courseId) return []

            const response = await apiRequest(
              `/courses/${encodeURIComponent(courseId)}/syllabi`
            )

            const data = getResponseData(response)

            const courseSyllabi = Array.isArray(data)
              ? data
              : []

            return courseSyllabi.map(syllabus => ({
              ...syllabus,
              course_name:
                course.name ||
                course.course_name ||
                course.title ||
                'Unnamed course',
              course_code:
                course.code ||
                course.course_code ||
                '',
              topics: [],
              topics_loaded: false,
              topics_error: false,
            }))
          })
        )

        setSyllabi(syllabusResults.flat())
      } catch (err) {
        setError(err.message || 'Unable to load course syllabi.')
      } finally {
        setLoading(false)
      }
    }

    loadSyllabi()
  }, [])

  async function handleViewTopics(syllabus) {
    setSelectedSyllabus(syllabus)
    setTopics([])
    setTopicsError('')
    setTopicsLoading(true)

    try {
      const response = await apiRequest(
        `/syllabi/${encodeURIComponent(syllabus.id)}/topics`
      )

      const data = getResponseData(response)

      setTopics(Array.isArray(data) ? data : [])
    } catch (err) {
      setTopicsError(err.message || 'Unable to load syllabus topics.')
    } finally {
      setTopicsLoading(false)
    }
  }

  const totalTopics = syllabi.reduce(
    (total, syllabus) => total + syllabus.topics.length,
    0
  )

  const draftCount = syllabi.filter(
    syllabus => syllabus.status === 'draft'
  ).length

  const selectedCourse = courses.find(
    course =>
      (course.course_id || course.id) ===
      selectedSyllabus?.course_id
  )

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="syllabus" onNavigate={onNavigate} />

      <main className="dashboard">
        <header className="upload-page-header">
          <div className="page-breadcrumb">
            Pages / <strong>Syllabus</strong>
          </div>

          <h1>Syllabus Management</h1>
          <p>
            View course syllabi and inspect their approved topic records.
          </p>
        </header>

        <section className="course-summary">
          <div className="card">
            <h3>Total Syllabi</h3>
            <p>{syllabi.length}</p>
            <small>Records retrieved from the backend</small>
          </div>

          <div className="card">
            <h3>Topics Loaded</h3>
            <p>{totalTopics}</p>
            <small>Topics retrieved from syllabus records</small>
          </div>

          <div className="card">
            <h3>Draft Syllabi</h3>
            <p>{draftCount}</p>
            <small>Syllabi currently marked as draft</small>
          </div>
        </section>

        <section className="upload-container">
          <div className="upload-information">
            <h2>Syllabus Documents</h2>
            <p>
              Syllabus records can be viewed here. PDF uploading
              is not yet supported by the backend.
            </p>
          </div>

          <div className="upload-notice">
            <strong>Upload unavailable</strong>
            <p>
              A dedicated syllabus PDF upload endpoint has not
              yet been implemented. You can still inspect existing
              syllabus records and their topics.
            </p>
          </div>
        </section>

        <section className="courses-container">
          <div className="section-heading">
            <div>
              <h2>Course Syllabi</h2>
              <p>
                Select a syllabus to retrieve its associated topics.
              </p>
            </div>
          </div>

          {loading && <p>Loading course syllabi...</p>}

          {error && (
            <div className="upload-error">
              {error}
            </div>
          )}

          {!loading && !error && syllabi.length === 0 && (
            <p className="empty-review">
              No syllabus records were found for these courses.
            </p>
          )}

          {!loading && !error && (
            <div className="syllabus-list">
              {syllabi.map(syllabus => (
                <article
                  className="syllabus-card"
                  key={syllabus.id}
                >
                  <div className="syllabus-info">
                    {syllabus.course_code && (
                      <span className="course-code">
                        {syllabus.course_code}
                      </span>
                    )}

                    <h3>{syllabus.name}</h3>

                    <p>{syllabus.course_name}</p>

                    <p>
                      {syllabus.topics_loaded
                        ? `${syllabus.topics.length} topics`
                        : 'Topics not loaded'}
                    </p>
                  </div>

                  <span
                    className={`syllabus-status ${
                      syllabus.status === 'draft'
                        ? 'not-uploaded'
                        : 'uploaded'
                    }`}
                  >
                    {syllabus.status || 'Unknown'}
                  </span>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => handleViewTopics(syllabus)}
                  >
                    View Topics
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {selectedSyllabus && (
          <section className="courses-container">
            <div className="section-heading">
              <div>
                <h2>{selectedSyllabus.name} — Topics</h2>
                <p>
                  {selectedCourse?.name ||
                    selectedCourse?.course_name ||
                    selectedSyllabus.course_name}
                </p>
              </div>
            </div>

            {topicsLoading && <p>Loading syllabus topics...</p>}

            {topicsError && (
              <div className="upload-error">
                {topicsError}
              </div>
            )}

            {!topicsLoading && !topicsError && topics.length === 0 && (
              <p className="empty-review">
                No topics are currently available for this syllabus.
              </p>
            )}

            {!topicsLoading && !topicsError && topics.length > 0 && (
              <div className="review-list">
                {topics.map(topic => (
                  <article
                    className="review-card"
                    key={topic.id}
                  >
                    <div className="review-card-header">
                      <span className="question-number">
                        {topic.code || topic.id}
                      </span>
                    </div>

                    <h3>{topic.name}</h3>

                    {topic.description && (
                      <p>{topic.description}</p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  )
}

export default Syllabus
