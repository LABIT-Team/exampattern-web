import { useEffect, useMemo, useRef, useState } from 'react'
import AppShell from '../shared/layout/AppShell.jsx'
import { navigate, viewPath } from '../shared/api-client/router.js'
import mock from '../mocks/instructor.json'
import analyticsMock from '../mocks/analytics.json'
import '../student/Dashboard.css'
import './InstructorDashboard.css'
import { Glyph } from './InstructorParts.jsx'
import OverviewPage from './views/OverviewPage.jsx'
import UploadPage from './views/UploadPage.jsx'
import ReviewPage from './views/ReviewPage.jsx'
import SyllabusPage from './views/SyllabusPage.jsx'
import UploadsPage from './views/UploadsPage.jsx'
import CoveragePage from './views/CoveragePage.jsx'

const PALETTE = ['#14b8a6', '#6366f1', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6']
const VALID_VIEWS = ['overview', 'upload', 'review', 'syllabus', 'uploads', 'coverage']

function guessTopic(prompt, activeTopics) {
  const rules = [
    [/\b(array|matrix|index|indexing|rotate)\b/i, 'Arrays'],
    [/\b(queue|fifo|enqueue|dequeue|circular)\b/i, 'Queues'],
    [/\b(tree|binary|bst|traversal|node)\b/i, 'Trees'],
    [/\b(graph|dijkstra|bfs|dfs|shortest path|adjacency)\b/i, 'Graphs'],
    [/\b(stack|lifo|push|pop)\b/i, 'Stacks'],
  ]
  for (const [re, label] of rules) {
    if (re.test(prompt)) {
      const match = activeTopics.find((t) => t.label.toLowerCase() === label.toLowerCase())
      if (match) return { topic_id: match.id, confidence: 0.86 }
    }
  }
  return { topic_id: '', confidence: 0.52 }
}

export default function InstructorDashboard({ user, view = 'overview' }) {
  const activeView = VALID_VIEWS.includes(view) ? view : 'overview'
  const [queue, setQueue] = useState(() => mock.reviewQueue.map((q) => ({ ...q, topic_id: q.suggested_topic_id })))
  const [syllabus, setSyllabus] = useState(() => mock.syllabus.map((t) => ({ ...t })))
  const [uploads, setUploads] = useState(() => mock.uploads.map((u) => ({ ...u })))
  const [activity, setActivity] = useState([
    { text: '5 draft questions ready for review', time: 'Just now', tone: 'amber' },
    { text: '2 papers approved and published', time: '2 days ago', tone: 'teal' },
    { text: 'Syllabus v1 published for Data Structures', time: '1 week ago', tone: 'indigo' },
  ])
  const [reviewTab, setReviewTab] = useState('Pending Review')
  const [reviewSearch, setReviewSearch] = useState('')
  const [uploadTab, setUploadTab] = useState('All')
  const [uploadSearch, setUploadSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [newTopic, setNewTopic] = useState({ code: '', label: '', description: '' })
  const [topicError, setTopicError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState('')
  const [toast, setToast] = useState(null)
  const timersRef = useRef([])

  const go = (next) => navigate(viewPath('instructor', next))
  const goReview = () => go('review')
  const goUpload = () => go('upload')

  const notify = (message, tone = 'teal') => setToast({ message, tone, id: Date.now() })
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3400)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => () => {
    timersRef.current.forEach((id) => { clearTimeout(id); clearInterval(id) })
  }, [])

  // Simulated live progress for seeded processing jobs (mock mode only).
  useEffect(() => {
    const timer = setInterval(() => {
      setUploads((prev) => prev.map((u) => {
        if (u.status !== 'Processing' || u.demoSimulated) return u
        const next = Math.min(100, u.progress + 3)
        return next >= 100
          ? { ...u, progress: 100, status: 'Completed' }
          : { ...u, progress: next }
      }))
    }, 2400)
    return () => clearInterval(timer)
  }, [])

  const counts = useMemo(() => ({
    pending: queue.filter((q) => q.review_status === 'Pending Review').length,
    approved: queue.filter((q) => q.review_status === 'Approved').length,
    rejected: queue.filter((q) => q.review_status === 'Rejected').length,
    topics: syllabus.filter((t) => t.active).length,
    jobs: uploads.filter((u) => u.status === 'Queued' || u.status === 'Processing').length,
  }), [queue, syllabus, uploads])

  const filteredQueue = useMemo(() => queue.filter((q) => {
    const tabOk = reviewTab === 'All' || q.review_status === reviewTab
    const s = reviewSearch.trim().toLowerCase()
    const searchOk = !s || [q.prompt, q.question_id, q.paper_title, q.uploader]
      .some((v) => String(v).toLowerCase().includes(s))
    return tabOk && searchOk
  }), [queue, reviewTab, reviewSearch])

  const filteredUploads = useMemo(() => uploads.filter((u) => {
    const tabOk = uploadTab === 'All' || u.status === uploadTab
    const s = uploadSearch.trim().toLowerCase()
    const searchOk = !s || [u.filename, u.job_id, u.paper_id, u.uploaded_by]
      .some((v) => String(v).toLowerCase().includes(s))
    return tabOk && searchOk
  }), [uploads, uploadTab, uploadSearch])

  const topicName = (id) => syllabus.find((t) => t.id === id)?.label || 'Unclassified'

  const startAnalysis = ({ filename, title, year, uploader, role, prompts, pages }) => {
    const jobId = `J-${Date.now().toString().slice(-5)}`
    const paperId = `P${Date.now().toString(36).slice(-4).toUpperCase()}`
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const activeTopics = syllabus.filter((t) => t.active)
    const sourcePrompts = prompts.length > 0 ? prompts : [
      `Explain how ${activeTopics[0]?.label || 'this syllabus topic'} is represented and state the time complexity of its core operations.`,
      `Compare two approaches from ${title} and give an example of when each is appropriate.`,
    ]
    const drafts = sourcePrompts.slice(0, 6).map((prompt, i) => {
      const guess = guessTopic(prompt, activeTopics)
      return {
        id: `${jobId}-${i + 1}`,
        paper_id: paperId,
        paper_title: title,
        question_id: `${paperId}-Q${i + 1}`,
        page: Math.min(pages, i + 1),
        year: Number(year),
        prompt,
        suggested_topic_id: guess.topic_id,
        confidence: guess.confidence,
        uploader,
        uploader_role: role,
        submitted_at: now.slice(0, 10),
        status: 'draft',
        review_status: 'Pending Review',
        demoGenerated: true,
      }
    })

    setUploads((prev) => [{
      job_id: jobId,
      paper_id: paperId,
      filename,
      uploaded_by: uploader,
      role,
      year: Number(year),
      pages,
      questions: 0,
      status: 'Queued',
      review_status: 'Pending Review',
      progress: 0,
      submitted_at: now,
      demoSimulated: true,
    }, ...prev])
    notify(`Job ${jobId} queued for analysis`, 'amber')
    setActivity((prev) => [{ text: `Paper submitted for analysis: ${title}`, time: 'Just now', tone: 'amber' }, ...prev].slice(0, 6))

    timersRef.current.push(setTimeout(() => {
      setUploads((prev) => prev.map((u) => u.job_id === jobId ? { ...u, status: 'Processing', progress: 12 } : u))
    }, 700))

    let p = 12
    const interval = setInterval(() => {
      p = Math.min(100, p + 22)
      setUploads((prev) => prev.map((u) => {
        if (u.job_id !== jobId || u.status !== 'Processing') return u
        return p >= 100
          ? { ...u, progress: 100, status: 'Completed', questions: drafts.length }
          : { ...u, progress: p }
      }))
      if (p >= 100) {
        clearInterval(interval)
        setQueue((prev) => [...drafts, ...prev])
        notify(`Analysis complete: ${drafts.length} draft questions added to Review queue`)
        setActivity((prev) => [{ text: `${drafts.length} draft questions from ${title} ready for review`, time: 'Just now', tone: 'teal' }, ...prev].slice(0, 6))
      }
    }, 900)
    timersRef.current.push(interval)

    return jobId
  }

  const decide = (id, decision) => {
    setQueue((prev) => prev.map((q) => q.id === id
      ? { ...q, review_status: decision, status: decision === 'Approved' ? 'published' : 'draft' }
      : q))
    const item = queue.find((q) => q.id === id)
    const msg = decision === 'Approved'
      ? `${item.question_id} approved and published`
      : `${item.question_id} rejected — kept out of student analytics`
    notify(msg, decision === 'Approved' ? 'teal' : 'rose')
    setActivity((prev) => [{ text: msg, time: 'Just now', tone: decision === 'Approved' ? 'teal' : 'rose' }, ...prev].slice(0, 6))
  }

  const undo = (id) => {
    setQueue((prev) => prev.map((q) => q.id === id
      ? { ...q, review_status: 'Pending Review', status: 'draft' }
      : q))
    notify('Moved back to pending review', 'amber')
  }

  const changeTopic = (id, topicId) => {
    setQueue((prev) => prev.map((q) => q.id === id ? { ...q, topic_id: topicId } : q))
  }

  const addTopic = (e) => {
    e.preventDefault()
    const label = newTopic.label.trim()
    const code = newTopic.code.trim().toUpperCase()
    if (label.length < 2) { setTopicError('Topic name must be at least 2 characters.'); return }
    if (syllabus.some((t) => t.label.toLowerCase() === label.toLowerCase())) {
      setTopicError('That topic already exists in the syllabus.')
      return
    }
    const id = `T${Date.now().toString(36).toUpperCase()}`
    setSyllabus((prev) => [...prev, {
      id,
      code: code || `DS-${String(prev.length + 1).padStart(2, '0')}`,
      label,
      description: newTopic.description.trim() || 'Added to the course syllabus',
      active: true,
      questions_mapped: 0,
    }])
    setNewTopic({ code: '', label: '', description: '' })
    setShowAdd(false)
    setTopicError('')
    notify(`Added “${label}” to the syllabus`)
    setActivity((prev) => [{ text: `Syllabus topic added: ${label}`, time: 'Just now', tone: 'indigo' }, ...prev].slice(0, 6))
  }

  const toggleTopic = (id) => {
    setSyllabus((prev) => prev.map((t) => t.id === id ? { ...t, active: !t.active } : t))
    const t = syllabus.find((x) => x.id === id)
    notify(`“${t.label}” ${t.active ? 'deactivated' : 'activated'}`, 'amber')
  }

  const removeTopic = (id) => {
    const t = syllabus.find((x) => x.id === id)
    setSyllabus((prev) => prev.filter((x) => x.id !== id))
    setConfirmDelete('')
    notify(`Removed “${t.label}” from the syllabus`, 'rose')
    setActivity((prev) => [{ text: `Syllabus topic removed: ${t.label}`, time: 'Just now', tone: 'rose' }, ...prev].slice(0, 6))
  }

  const allAnalytics = analyticsMock.all
  const coloredTopics = useMemo(
    () => allAnalytics.topics.map((t, i) => ({ ...t, color: PALETTE[i % PALETTE.length] })),
    []
  )
  const trendRows = ['2023', '2024', '2025'].map((y) => ({
    year: Number(y),
    total: analyticsMock[y].question_total,
    topics: analyticsMock[y].topics.map((t, i) => ({ ...t, color: PALETTE[i % PALETTE.length] })),
  }))

  const shared = {
    user, counts, queue, syllabus, uploads, activity, topicName, go, goReview, goUpload,
    startAnalysis, decide, undo, changeTopic, addTopic, toggleTopic, removeTopic,
    filteredQueue, reviewTab, setReviewTab, reviewSearch, setReviewSearch,
    filteredUploads, uploadTab, setUploadTab, uploadSearch, setUploadSearch,
    showAdd, setShowAdd, newTopic, setNewTopic, topicError, confirmDelete, setConfirmDelete,
    allAnalytics, coloredTopics, trendRows,
  }

  return (
    <AppShell variant="instructor" user={user} sample courseName={mock.course} view={activeView} onNavigate={go}>
      {activeView === 'upload' ? (
        <UploadPage {...shared} />
      ) : activeView === 'review' ? (
        <ReviewPage {...shared} />
      ) : activeView === 'syllabus' ? (
        <SyllabusPage {...shared} />
      ) : activeView === 'uploads' ? (
        <UploadsPage {...shared} />
      ) : activeView === 'coverage' ? (
        <CoveragePage {...shared} />
      ) : (
        <OverviewPage {...shared} />
      )}

      {toast && (
        <div key={toast.id} className={`ep-toast ep-toast--${toast.tone}`} role="status" aria-live="polite">
          <Glyph name={toast.tone === 'rose' ? 'x' : 'check'} />
          <span>{toast.message}</span>
        </div>
      )}
    </AppShell>
  )
}
