import { useRef, useState } from 'react'
import StatusPill from './StatusPill.jsx'
import InfoTip from '../student/InfoTip.jsx'
import { ripple } from '../student/useRipple.js'
import './UploadPaper.css'

const MAX_BYTES = 10 * 1024 * 1024
const YEARS = ['2026', '2025', '2024', '2023', '2022']

function Glyph({ name }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  switch (name) {
    case 'upload': return <svg {...common}><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg>
    case 'pdf': return <svg {...common}><path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M14 3v5h5" /><path d="M8.5 15h1.2a1.2 1.2 0 0 0 0-2.4H8.5v5M13 12.6v5h1.4a1.3 1.3 0 0 0 0-2.6h-1.4" /></svg>
    case 'text': return <svg {...common}><path d="M5 6h14M5 11h14M5 16h9M5 21h6" /></svg>
    case 'arrow': return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    case 'check': return <svg {...common}><path d="M20 6L9 17l-5-5" /></svg>
    case 'lock': return <svg {...common}><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
    default: return null
  }
}

function parseQuestions(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*\d+[.)]\s*/, '').trim())
    .filter((line) => line.length > 4)
}

function prettyTitle(filename) {
  return filename
    .replace(/\.pdf$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function UploadPaper({ user, uploads, onStart, onGoReview }) {
  const [mode, setMode] = useState('file')
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [year, setYear] = useState('2025')
  const [text, setText] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [lastJob, setLastJob] = useState(null)
  const inputRef = useRef(null)

  const questions = parseQuestions(text)

  const pickFile = (f) => {
    setError('')
    if (!f) return
    if (!/\.pdf$/i.test(f.name)) {
      setError('Only PDF files are supported right now.')
      return
    }
    if (f.size > MAX_BYTES) {
      setError('File exceeds the 10 MB limit.')
      return
    }
    setFile(f)
    if (!title.trim()) setTitle(prettyTitle(f.name))
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    pickFile(e.dataTransfer.files?.[0])
  }

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!title.trim()) { setError('Give this paper a title so you can find it later.'); return }
    if (mode === 'file' && !file) { setError('Choose a PDF file or drop it into the box.'); return }
    if (mode === 'paste' && questions.length === 0) {
      setError('Enter at least one question (one per line).')
      return
    }
    setBusy(true)
    const jobId = onStart({
      mode,
      filename: mode === 'file' ? file.name : `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`,
      title: title.trim(),
      year,
      uploader: user?.name || 'Instructor',
      role: user?.role || 'instructor',
      prompts: mode === 'paste' ? questions : [],
      pages: mode === 'file' ? Math.max(1, Math.min(50, Math.ceil(file.size / 60000))) : 1,
    })
    setLastJob(jobId)
    setFile(null)
    setTitle('')
    setText('')
    if (inputRef.current) inputRef.current.value = ''
    setBusy(false)
  }

  const recent = uploads.slice(0, 3)

  return (
    <section id="upload" className="ep-card ep-upload-box">
      <header className="ep-card-head">
        <div>
          <h2>Upload &amp; analyze a paper <InfoTip text="Drop a PDF or paste question text. The job gets a status (Queued → Processing → Completed), AI suggests syllabus topics, and new draft questions appear in the Review queue for your approval." /></h2>
          <p>Start a new analysis job here. Submitted questions become drafts you can review and publish.</p>
        </div>
        <span className="ep-mini-tag"><Glyph name="lock" /> Authorized papers only</span>
      </header>

      <div className="ep-up-steps" aria-hidden="true">
        <span><b>1</b> Submit PDF / text</span>
        <i><em /></i>
        <span><b>2</b> Extract questions</span>
        <i><em /></i>
        <span><b>3</b> Suggest topics</span>
        <i><em /></i>
        <span><b>4</b> Review &amp; publish</span>
      </div>

      <div className="ep-up-tabs" role="tablist" aria-label="Analysis input type">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'file'}
          className={`ep-up-tab ${mode === 'file' ? 'is-active' : ''}`}
          onClick={(e) => { ripple(e); setMode('file'); setError('') }}
        >
          <Glyph name="pdf" /> Upload PDF file
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'paste'}
          className={`ep-up-tab ${mode === 'paste' ? 'is-active' : ''}`}
          onClick={(e) => { ripple(e); setMode('paste'); setError('') }}
        >
          <Glyph name="text" /> Paste exam questions
        </button>
      </div>

      <form className="ep-up-form" onSubmit={submit} noValidate>
        {mode === 'file' ? (
          <div
            className={`ep-dropzone ${dragOver ? 'is-drag' : ''} ${file ? 'has-file' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => pickFile(e.target.files?.[0])}
              className="ep-file-input"
              id="ep-pdf-input"
            />
            <span className="ep-drop-icon"><Glyph name="upload" /></span>
            {file ? (
              <>
                <strong className="ep-drop-name">{file.name}</strong>
                <small>{(file.size / 1024).toFixed(0)} KB · ready to analyze</small>
                <button type="button" className="ep-link-btn" onClick={() => inputRef.current?.click()}>Choose another PDF</button>
              </>
            ) : (
              <>
                <strong>Drop an exam PDF here, or <label htmlFor="ep-pdf-input">browse files</label></strong>
                <small>PDF only · up to 10 MB · max 50 pages (scanned pages use OCR)</small>
              </>
            )}
          </div>
        ) : (
          <div className="ep-paste-box">
            <label className="ep-paste-label" htmlFor="ep-questions-input">
              <strong>Question text</strong>
              <span>One question per line — numbering is optional and stripped automatically</span>
            </label>
            <textarea
              id="ep-questions-input"
              rows={6}
              placeholder={'1. Explain the difference between a stack and a queue.\n2. Implement binary search on a sorted array.\n3. Describe Dijkstra’s shortest path algorithm.'}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="ep-paste-count">
              <strong>{questions.length}</strong> {questions.length === 1 ? 'question' : 'questions'} detected
            </div>
          </div>
        )}

        <div className="ep-up-meta">
          <label>
            <span>Paper title</span>
            <input
              type="text"
              placeholder="e.g. Data Structures Final Exam 2025"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>
          <label>
            <span>Exam year</span>
            <select value={year} onChange={(e) => setYear(e.target.value)}>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
          <button type="submit" className="ep-btn ep-btn--primary ep-up-submit" disabled={busy}>
            {busy ? <span className="ep-spinner" aria-hidden="true" /> : <Glyph name="upload" />}
            {busy ? 'Starting…' : 'Start analysis'}
          </button>
        </div>

        <p className="ep-up-hint">
          Demo mode: PDF text extraction is simulated. To test exact question text, use <b>Paste exam questions</b> — those lines are classified against your active syllabus.
        </p>

        {error && <div className="ep-auth-alert ep-up-error" role="alert">{error}</div>}
        {lastJob && (
          <div className="ep-up-success" role="status">
            <Glyph name="check" />
            <span>
              Job <b className="ep-mono">{lastJob}</b> queued. Watch its progress below or in <b>Paper uploads</b>.
            </span>
            <button type="button" className="ep-link-btn" onClick={onGoReview}>Go to review queue <Glyph name="arrow" /></button>
          </div>
        )}
      </form>

      <div className="ep-up-recent">
        <h3>Latest analysis jobs</h3>
        {recent.length === 0 ? (
          <p className="ep-card-caption">No jobs yet. Submit a paper above to get started.</p>
        ) : (
          <div className="ep-up-recent-list">
            {recent.map((u) => (
              <div key={u.job_id} className="ep-up-recent-row">
                <div className="ep-up-recent-info">
                  <strong>{u.filename}</strong>
                  <small><span className="ep-mono">{u.job_id}</span> · {u.uploaded_by} · {u.year}</small>
                </div>
                <div className="ep-progress ep-up-progress">
                  <span className="ep-progress-track"><i style={{ width: `${u.progress}%` }} /></span>
                  <small>{u.progress}%</small>
                </div>
                <StatusPill status={u.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
