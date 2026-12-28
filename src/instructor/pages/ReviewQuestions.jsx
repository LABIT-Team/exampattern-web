
import { useEffect, useState, useCallback } from 'react'
import Sidebar from '../components/Sidebar'
import { apiRequest } from '../../shared/api-client/api'
import '../styles/instructor.css'

function getResponseData(response) {
  if (response?.ok === false) {
    throw new Error(response.error || 'The backend request failed.')
  }

  return response?.data
}

function getArray(data, property) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.[property])) return data[property]
  if (Array.isArray(data?.data)) return data.data
  return []
}

export default function ReviewQuestions({ onNavigate, selectedPaper }) {
  const paperId = selectedPaper?.paper_id || selectedPaper?.id
  const courseId = selectedPaper?.course_id

  const [questions, setQuestions] = useState([])
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState('all')
  const [edits, setEdits] = useState({})

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      if (!paperId) {
        throw new Error(
          'No paper selected. Please upload or select a paper first.'
        )
      }

      const questionResponse = await apiRequest(
        `/papers/${encodeURIComponent(paperId)}/questions`
      )

      const questionData = getResponseData(questionResponse)

      const loadedQuestions = getArray(questionData, 'questions')

      console.log('Questions API response:', questionResponse)
      console.log('Loaded questions:', loadedQuestions)

      let loadedTopics = []

      if (courseId) {
        const syllabusResponse = await apiRequest(
          `/courses/${encodeURIComponent(courseId)}/syllabi`
        )

        const syllabusData = getResponseData(syllabusResponse)
        const syllabi = getArray(syllabusData, 'syllabi')

        const approvedSyllabi = syllabi.filter(
          syllabus =>
            String(syllabus.status).toLowerCase() === 'approved'
        )

        const topicResponses = await Promise.all(
          approvedSyllabi.map(syllabus =>
            apiRequest(
              `/syllabi/${encodeURIComponent(syllabus.id)}/topics`
            )
          )
        )

        loadedTopics = topicResponses.flatMap(response => {
          const data = getResponseData(response)
          return getArray(data, 'topics')
        })
      }

      setQuestions(loadedQuestions)
      setTopics(loadedTopics)
      setEdits({})
    } catch (err) {
      setError(err.message || 'Unable to load review data.')
    } finally {
      setLoading(false)
    }
  }, [paperId, courseId])

  useEffect(() => {
    loadData()
  }, [loadData])

  function updateEdit(questionId, field, value) {
    setEdits(previous => ({
      ...previous,
      [questionId]: {
        ...previous[questionId],
        [field]: value,
      },
    }))
  }

  function getQuestionValue(question, field) {
    if (
      Object.prototype.hasOwnProperty.call(
        edits[question.id] || {},
        field
      )
    ) {
      return edits[question.id][field]
    }

    return question[field] ?? ''
  }

  function hasChanges(question) {
    const prompt = getQuestionValue(question, 'prompt')
    const topicId = getQuestionValue(question, 'topic_id')

    return (
      prompt !== (question.prompt ?? '') ||
      String(topicId ?? '') !== String(question.topic_id ?? '')
    )
  }

  async function saveCorrection(question) {
    const prompt = getQuestionValue(question, 'prompt')
    const topicId = getQuestionValue(question, 'topic_id')

    if (!prompt.trim()) {
      setError('Question text cannot be empty.')
      return
    }

    const payload = {}

    if (prompt !== (question.prompt ?? '')) {
      payload.prompt = prompt.trim()
    }

    if (String(topicId ?? '') !== String(question.topic_id ?? '')) {
      payload.topic_id = topicId || null
    }

    if (Object.keys(payload).length === 0) return

    setSavingId(question.id)
    setError('')
    setMessage('')

    try {
      const response = await apiRequest(
        `/questions/${encodeURIComponent(question.id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      )

      const updatedQuestion = getResponseData(response)

      setQuestions(previous =>
        previous.map(item =>
          item.id === question.id
            ? { ...item, ...updatedQuestion }
            : item
        )
      )

      setEdits(previous => {
        const next = { ...previous }
        delete next[question.id]
        return next
      })

      setMessage('Question correction saved.')
    } catch (err) {
      setError(err.message || 'Unable to save the correction.')
    } finally {
      setSavingId(null)
    }
  }

  async function publishQuestions() {
    const drafts = questions.filter(
      question =>
        String(question.status).toLowerCase() === 'draft'
    )

    if (drafts.length === 0) {
      setMessage('There are no draft questions to publish.')
      return
    }

    if (questions.some(hasChanges)) {
      setError('Save all question corrections before publishing.')
      return
    }

    if (
      !window.confirm(
        `Publish all ${drafts.length} draft questions for this paper?`
      )
    ) {
      return
    }

    setPublishing(true)
    setError('')
    setMessage('')

    try {
      const response = await apiRequest(
        `/papers/${encodeURIComponent(paperId)}/publish`,
        {
          method: 'POST',
          body: JSON.stringify({ approved: true }),
        }
      )

      const result = getResponseData(response)
      const publishedIds = result?.published_question_ids

      if (!Array.isArray(publishedIds)) {
        throw new Error(
          'Publishing response did not include published question IDs. Refresh to verify the status.'
        )
      }

      setQuestions(previous =>
        previous.map(question =>
          publishedIds.some(
            id => String(id) === String(question.id)
          )
            ? { ...question, status: 'published' }
            : question
        )
      )

      setMessage(
        `${publishedIds.length} question(s) published successfully.`
      )
    } catch (err) {
      setError(err.message || 'Unable to publish questions.')
    } finally {
      setPublishing(false)
    }
  }

  const draftCount = questions.filter(
    question =>
      String(question.status).toLowerCase() === 'draft'
  ).length

  const publishedCount = questions.filter(
    question =>
      String(question.status).toLowerCase() === 'published'
  ).length

  const visibleQuestions = questions
    .map((question, index) => ({ ...question, originalIndex: index }))
    .filter(({ status }) => {
      const normalizedStatus = String(status).toLowerCase()

      if (filter === 'draft') return normalizedStatus === 'draft'
      if (filter === 'published') return normalizedStatus === 'published'

      return true
    })

  return (
    <div className="dashboard-layout">
      <Sidebar onNavigate={onNavigate} activePage="review" />

      <main className="dashboard review-page">
        <header className="review-page-header">
          <div>
            <div className="page-breadcrumb">
              Pages / <strong>Review Questions</strong>
            </div>

            <h1>Review Questions</h1>

            <p>
              Review extracted questions, correct their topic assignments,
              and approve them before publication.
            </p>
          </div>

          <button
            className="review-back-button"
            onClick={() => onNavigate('upload')}
          >
            ← Back to Upload
          </button>
        </header>

        <section className="review-summary-grid">
          <article className="review-summary-card">
            <span>Total Questions</span>
            <strong>{loading ? '—' : questions.length}</strong>
            <small>Retrieved from this paper</small>
          </article>

          <article className="review-summary-card draft-summary">
            <span>Draft Questions</span>
            <strong>{loading ? '—' : draftCount}</strong>
            <small>Awaiting instructor review</small>
          </article>

          <article className="review-summary-card published-summary">
            <span>Published Questions</span>
            <strong>{loading ? '—' : publishedCount}</strong>
            <small>Available after publication</small>
          </article>
        </section>

        <section className="review-paper-info">
          <div>
            <span className="review-info-label">CURRENT PAPER</span>
            <h2>{selectedPaper?.filename || 'Exam paper review'}</h2>
            <p>Paper ID: {paperId || 'Not selected'}</p>
          </div>

          <div className="review-paper-course">
            <span>Course ID</span>
            <strong>{courseId || 'Not available'}</strong>
          </div>
        </section>

        {error && (
          <div className="review-alert review-alert-error" role="alert">
            <strong>Something needs attention</strong>
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="review-alert review-alert-success" role="status">
            <strong>Update</strong>
            <p>{message}</p>
          </div>
        )}

        <section className="review-content-panel">
          <div className="review-content-header">
            <div>
              <h2>Extracted Questions</h2>
              <p>
                Check the question text and assign the correct syllabus topic.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                className="review-back-button"
                onClick={loadData}
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Refresh'}
              </button>

              <button
                className="review-publish-button"
                onClick={publishQuestions}
                disabled={
                  publishing ||
                  loading ||
                  draftCount === 0 ||
                  !paperId ||
                  questions.some(hasChanges)
                }
              >
                {publishing
                  ? 'Publishing...'
                  : `Publish ${draftCount} Drafts`}
              </button>
            </div>
          </div>

          <div className="review-filter-bar">
            <div className="review-filter-buttons">
              {[
                { value: 'all', label: 'All Questions', count: questions.length },
                { value: 'draft', label: 'Drafts', count: draftCount },
                { value: 'published', label: 'Published', count: publishedCount },
              ].map(option => (
                <button
                  key={option.value}
                  className={`review-filter-button ${
                    filter === option.value ? 'active' : ''
                  }`}
                  onClick={() => setFilter(option.value)}
                >
                  {option.label}
                  <span>{option.count}</span>
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="review-empty-state">
              <h3>Loading questions</h3>
              <p>Please wait while the review data is retrieved.</p>
            </div>
          ) : !paperId ? (
            <div className="review-empty-state">
              <div className="review-empty-icon">▤</div>
              <h3>No paper selected</h3>
              <p>
                Select or upload an exam paper before reviewing its extracted
                questions.
              </p>
              <button
                className="review-empty-button"
                onClick={() => onNavigate('upload')}
              >
                Go to Upload
              </button>
            </div>
          ) : visibleQuestions.length === 0 ? (
            <div className="review-empty-state">
              <div className="review-empty-icon">✓</div>
              <h3>No questions found</h3>
              <p>
                {filter === 'all'
                  ? 'No questions are currently returned by the questions endpoint. Processing may still be pending or extraction may not have run.'
                  : `There are no ${filter} questions for this paper.`}
              </p>
              <button
                className="review-empty-button"
                onClick={loadData}
                disabled={loading}
              >
                Check Again
              </button>
            </div>
          ) : (
            <div className="review-list">
              {visibleQuestions.map(question => {
                const isDraft =
                  String(question.status).toLowerCase() === 'draft'

                const status = String(
                  question.status || 'unknown'
                ).toLowerCase()

                return (
                  <article className="review-card" key={question.id}>
                    <div className="review-card-header">
                      <div className="review-question-heading">
                        <span className="question-number">
                          QUESTION {question.originalIndex + 1}
                        </span>

                        {question.page_number && (
                          <span className="review-page-number">
                            Page {question.page_number}
                          </span>
                        )}
                      </div>

                      <span className={`review-status ${status}`}>
                        {question.status || 'Unknown'}
                      </span>
                    </div>

                    <label className="review-field">
                      <span>Question text</span>
                      <textarea
                        value={getQuestionValue(question, 'prompt')}
                        onChange={event =>
                          updateEdit(
                            question.id,
                            'prompt',
                            event.target.value
                          )
                        }
                        disabled={!isDraft || savingId === question.id}
                        rows={4}
                      />
                    </label>

                    <label className="review-field">
                      <span>Syllabus topic</span>
                      <select
                        value={getQuestionValue(question, 'topic_id')}
                        onChange={event =>
                          updateEdit(
                            question.id,
                            'topic_id',
                            event.target.value
                          )
                        }
                        disabled={!isDraft || savingId === question.id}
                      >
                        <option value="">Unassigned</option>

                        {topics.map(topic => (
                          <option key={topic.id} value={topic.id}>
                            {topic.code ? `${topic.code} - ` : ''}
                            {topic.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    {isDraft && (
                      <div className="review-card-actions">
                        <span className="review-edit-hint">
                          {hasChanges(question)
                            ? 'You have unsaved changes.'
                            : 'Review the text and topic before publishing.'}
                        </span>

                        <button
                          className="review-save-button"
                          onClick={() => saveCorrection(question)}
                          disabled={
                            !hasChanges(question) ||
                            savingId === question.id
                          }
                        >
                          {savingId === question.id
                            ? 'Saving...'
                            : 'Save Correction'}
                        </button>
                      </div>
                    )}

                    {!isDraft && (
                      <p className="review-published-note">
                        This question has been published and can no longer
                        be edited here.
                      </p>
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
