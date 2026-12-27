import { useEffect, useMemo, useState } from 'react'
import AppShell from '../shared/layout/AppShell.jsx'
import { courses, getAnalytics, usingMocks } from './api.js'
import { navigate, viewPath } from '../shared/api-client/router.js'
import { Glyph } from './StudentParts.jsx'
import OverviewPage from './views/OverviewPage.jsx'
import TopicsPage from './views/TopicsPage.jsx'
import TrendsPage from './views/TrendsPage.jsx'
import SourcesPage from './views/SourcesPage.jsx'
import './Dashboard.css'

const PALETTE = ['#14b8a6', '#6366f1', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6', '#22c55e', '#f43f5e']
const VALID_VIEWS = ['overview', 'topics', 'trends', 'sources']

function LoadingView() {
  return (
    <main className="ep-dash" aria-busy="true" aria-live="polite">
      <div className="ep-hero">
        <div className="ep-skeleton" style={{ width: 140, height: 12, marginBottom: 16 }} />
        <div className="ep-skeleton" style={{ width: 'min(520px, 85%)', height: 46, marginBottom: 12 }} />
        <div className="ep-skeleton" style={{ width: 'min(420px, 70%)', height: 16 }} />
      </div>
      <div className="ep-stats">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="ep-stat">
            <div className="ep-skeleton" style={{ width: 40, height: 40, borderRadius: 12 }} />
            <div className="ep-skeleton" style={{ width: 72, height: 38, marginTop: 18 }} />
            <div className="ep-skeleton" style={{ width: 110, height: 13, marginTop: 10 }} />
            <div className="ep-skeleton" style={{ width: 140, height: 11, marginTop: 8 }} />
          </div>
        ))}
      </div>
      <div className="ep-grid">
        <div className="ep-card ep-skeleton" style={{ height: 340 }} />
        <div className="ep-card ep-skeleton" style={{ height: 340 }} />
      </div>
    </main>
  )
}

export default function Dashboard({ token, user, view = 'overview' }) {
  const activeView = VALID_VIEWS.includes(view) ? view : 'overview'
  const [courseId, setCourseId] = useState(courses[0].id)
  const [year, setYear] = useState('')
  const [topicId, setTopicId] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({})
  const [trendRows, setTrendRows] = useState([])

  useEffect(() => {
    let live = true
    setResult({})
    setTrendRows([])
    getAnalytics(courseId, year, token)
      .then(async (data) => {
        if (!live) return
        setResult({ data })
        const years = data.available_years || []
        if (years.length > 1) {
          try {
            const perYear = await Promise.all(
              years.map((y) => getAnalytics(courseId, String(y), token))
            )
            if (live) {
              setTrendRows(perYear.map((d, i) => ({
                year: years[i],
                total: d.question_total,
                topics: d.topics,
              })))
            }
          } catch { /* trend chart is supplementary; main view stays usable */ }
        }
      })
      .catch((e) => live && setResult({ error: e.message }))
    return () => { live = false }
  }, [courseId, year, token, reloadKey])

  const { data, error } = result
  const courseName = courses.find((c) => c.id === courseId)?.name || 'Course'
  const go = (next) => navigate(viewPath('student', next))

  const colorOf = useMemo(() => {
    const ids = data?.topics?.map((t) => t.topic_id) || []
    return (id) => PALETTE[Math.max(0, ids.indexOf(id)) % PALETTE.length]
  }, [data])

  const themedTopics = useMemo(
    () => (data?.topics || []).map((t) => ({ ...t, color: colorOf(t.topic_id) })),
    [data, colorOf]
  )

  const trendWithColors = useMemo(
    () => trendRows.map((r) => ({
      ...r,
      topics: r.topics.map((t, i) => ({ ...t, color: colorOf(t.topic_id) || PALETTE[i % PALETTE.length] })),
    })),
    [trendRows, colorOf]
  )

  const sortedTopics = useMemo(
    () => [...themedTopics].sort((a, b) => b.question_count - a.question_count || a.label.localeCompare(b.label)),
    [themedTopics]
  )

  const sources = useMemo(
    () => themedTopics
      .filter((t) => !topicId || t.topic_id === topicId)
      .flatMap((t) => t.sources.map((s) => ({ ...s, label: t.label, color: t.color })))
      .sort((a, b) => b.year - a.year || a.question_id.localeCompare(b.question_id)),
    [themedTopics, topicId]
  )

  const activeTopic = themedTopics.find((t) => t.topic_id === topicId)
  const hasFilters = Boolean(topicId || year)
  const topTopic = sortedTopics[0]
  const unseen = themedTopics.filter((t) => t.question_count === 0)

  const shared = {
    data, year, setYear, courseId, setCourseId, courses, usingMocks,
    topicId, setTopicId, themedTopics, sortedTopics, trendWithColors,
    activeTopic, hasFilters, topTopic, unseen, sources, go,
  }

  return (
    <AppShell
      sample={usingMocks}
      courseName={courseName}
      variant="student"
      user={user}
      view={activeView}
      onNavigate={go}
    >
      {error ? (
        <main className="ep-dash" role="alert">
          <div className="ep-error">
            <span className="ep-error-icon"><Glyph name="unclassified" /></span>
            <h1>Couldn’t load analytics</h1>
            <p>{error}. Check your connection or API configuration, then try again.</p>
            <button type="button" className="ep-btn" onClick={() => setReloadKey((k) => k + 1)}>
              <Glyph name="retry" /> Try again
            </button>
          </div>
        </main>
      ) : !data ? (
        <LoadingView />
      ) : activeView === 'topics' ? (
        <TopicsPage {...shared} />
      ) : activeView === 'trends' ? (
        <TrendsPage {...shared} />
      ) : activeView === 'sources' ? (
        <SourcesPage {...shared} />
      ) : (
        <OverviewPage {...shared} />
      )}
    </AppShell>
  )
}
