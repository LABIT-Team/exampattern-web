import { useEffect, useState } from 'react'
import { courses, getAnalytics, usingMocks } from './api.js'
import './Dashboard.css'

const pct = (v) => (v === null ? 'no data' : `${Math.round(v * 100)}%`)

export default function Dashboard({ token }) {
  const [courseId, setCourseId] = useState(courses[0].id)
  const [year, setYear] = useState('')
  const [topicId, setTopicId] = useState('')
  const [result, setResult] = useState({})

  useEffect(() => {
    let live = true
    getAnalytics(courseId, year, token)
      .then((data) => live && setResult({ data }))
      .catch((e) => live && setResult({ error: e.message }))
    return () => { live = false }
  }, [courseId, year, token])

  const { data, error } = result
  if (error) return <main className="dash" role="alert">Couldn’t load analytics: {error}. Reload to try again.</main>
  if (!data) return <main className="dash">Loading…</main>

  const sources = data.topics.filter((t) => !topicId || t.topic_id === topicId)
    .flatMap((t) => t.sources.map((s) => ({ ...s, label: t.label })))

  return (
    <main className="dash">
      <h1>What past exams covered</h1>
      <p>Counts from published papers. They don’t predict future questions.{usingMocks && ' Showing sample data.'}</p>
      <div className="filters">
        <label>Course <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></label>
        <label>Year <select value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">All years</option>
          {data.available_years.map((y) => <option key={y}>{y}</option>)}
        </select></label>
      </div>
      <p><strong>{data.question_total}</strong> questions from <strong>{data.paper_total}</strong> papers.
        {' '}Coverage {pct(data.coverage.share)} ({data.coverage.observed} of {data.coverage.total} topics).
        {' '}{data.unclassified_count} unclassified.</p>
      <h2>Topics</h2>
      {data.topics.map((t) => (
        <button key={t.topic_id} className="topic" aria-pressed={topicId === t.topic_id}
          onClick={() => setTopicId(topicId === t.topic_id ? '' : t.topic_id)}>
          <strong>{t.label}</strong>
          <span className="bar"><span style={{ width: `${(t.question_share || 0) * 100}%` }} /></span>
          <small>{t.question_count} of {data.question_total} questions ({pct(t.question_share)}), in {t.paper_count} of {data.paper_total} papers ({pct(t.paper_share)}). {t.recent_count} in the latest {data.recent_years.length} years.</small>
        </button>
      ))}
      <h2>Source questions</h2>
      {sources.length === 0 ? <p>No published questions match. Choose another topic or year.</p> : (
        <div className="scroll"><table>
          <thead><tr><th>Topic</th><th>Year</th><th>Paper</th><th>Question</th><th>Page</th></tr></thead>
          <tbody>{sources.map((s) => (
            <tr key={s.question_id + s.paper_id}><td>{s.label}</td><td>{s.year}</td><td>{s.paper_id}</td><td>{s.question_id}</td><td>{s.page}</td></tr>
          ))}</tbody>
        </table></div>
      )}
    </main>
  )
}
