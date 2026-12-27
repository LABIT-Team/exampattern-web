import Link from '../../shared/login/Links.jsx'
import Reveal from '../../shared/layout/Reveal.jsx'
import Tilt from '../../shared/motion/Tilt.jsx'
import InstructorScanner from '../../shared/motion/InstructorScanner.jsx'
import PipelineStrip from '../../student/PipelineStrip.jsx'
import { ripple } from '../../student/useRipple.js'
import { Glyph, StatCard } from '../InstructorParts.jsx'

export default function OverviewPage({ user, counts, queue, syllabus, activity, topicName, go }) {
  const pending = queue.filter((q) => q.review_status === 'Pending Review')

  return (
    <main className="ep-dash ep-instructor">
      {/* ---------- Hero ---------- */}
      <section className="ep-hero ep-inst-hero">
        <div className="ep-hero-copy">
          <div className="ep-eyebrow">
            <Glyph name="spark" />
            <span>Instructor workspace</span>
            <span className="ep-eyebrow-dot" />
            <span>Review &amp; publishing</span>
          </div>
          <h1>Review before it <em>reaches students.</em></h1>
          <p className="ep-hero-sub">
            Upload exam PDFs or paste questions, verify AI topic suggestions, and publish only approved questions.
            Only approved questions appear in student analytics.{' '}
            <span className="ep-inline-note">Showing sample instructor data.</span>{' '}
            {user?.name && <strong>Signed in as {user.name}.</strong>}
          </p>
          <div className="ep-inst-actions">
            <button type="button" className="ep-btn ep-btn--primary" onClick={(e) => { ripple(e); go('upload') }}>
              Upload &amp; analyze PDF <Glyph name="upload" />
            </button>
            <button type="button" className="ep-btn ep-btn--ghost" onClick={(e) => { ripple(e); go('review') }}>
              Review {counts.pending} pending <Glyph name="arrow" />
            </button>
            <Link to="/" className="ep-btn ep-btn--ghost">Student view</Link>
          </div>
        </div>
        <InstructorScanner />
      </section>

      <Reveal delay={60}><PipelineStrip sample /></Reveal>

      <Reveal className="ep-context" delay={100}>
        <p className="ep-takeaway">
          <Glyph name="check" />
          <span>
            <strong>Queue status:</strong> <b>{counts.pending} draft{counts.pending === 1 ? '' : 's'}</b> awaiting approval,
            {' '}<b>{counts.approved} published</b> in this session, and <b>{counts.jobs} upload job{counts.jobs === 1 ? '' : 's'}</b> still running.
            Approving a draft publishes it immediately to student analytics.
          </span>
        </p>
      </Reveal>

      {/* ---------- KPI row ---------- */}
      <Reveal as="section" className="ep-stats" aria-label="Instructor metrics" delay={140}>
        <StatCard
          label="Awaiting review"
          value={counts.pending}
          icon="clock"
          tone="amber"
          delay={0}
          hint="Draft questions with AI topic suggestions that need instructor approval before publishing."
          foot="Pending Review status"
        />
        <StatCard
          label="Published in session"
          value={counts.approved}
          icon="check"
          tone="teal"
          delay={70}
          hint="Questions you approved during this session. Published questions are visible to students."
          foot="Approved & visible to students"
        />
        <StatCard
          label="Active syllabus topics"
          value={counts.topics}
          icon="book"
          tone="indigo"
          delay={140}
          hint="Topics currently enabled for AI classification. Questions outside the syllabus stay unclassified."
          foot={`${syllabus.length} total in syllabus`}
        />
        <StatCard
          label="Running upload jobs"
          value={counts.jobs}
          icon="layers"
          tone="rose"
          delay={210}
          hint="Papers currently queued or being processed (PDF extraction, OCR, and topic classification)."
          foot="Queued or Processing"
        />
      </Reveal>

      {/* ---------- Overview preview grid ---------- */}
      <div className="ep-grid">
        <Reveal as="section" className="ep-card ep-preview" delay={180}>
          <header className="ep-card-head">
            <div>
              <h2>Ready for your approval</h2>
              <p>First drafts in the review queue. Confirm or correct the suggested topic.</p>
            </div>
            <button type="button" className="ep-link-btn" onClick={() => go('review')}>
              Open queue <Glyph name="arrow" />
            </button>
          </header>
          {pending.length === 0 ? (
            <div className="ep-empty ep-empty--compact">
              <span className="ep-empty-icon"><Glyph name="check" /></span>
              <h3>Queue is clear</h3>
              <p>All draft questions have been reviewed.</p>
            </div>
          ) : (
            <div className="ep-preview-list">
              {pending.slice(0, 3).map((q) => (
                <Tilt key={q.id} className="ep-preview-row">
                  <div className="ep-preview-info">
                    <span className="ep-mono ep-question-id">{q.question_id}</span>
                    <strong>{topicName(q.topic_id)}</strong>
                    <small>{Math.round(q.confidence * 100)}% confidence · {q.year} · p. {q.page}</small>
                  </div>
                  <button type="button" className="ep-mini-approve" onClick={(e) => { ripple(e); go('review') }}>
                    <Glyph name="check" /> Review
                  </button>
                </Tilt>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal as="section" className="ep-card ep-activity" delay={240}>
          <header className="ep-card-head">
            <div><h2>Recent activity</h2><p>Decisions and syllabus changes</p></div>
            <button type="button" className="ep-link-btn" onClick={() => go('uploads')}>
              Job monitor <Glyph name="arrow" />
            </button>
          </header>
          <ol className="ep-activity-list">
            {activity.map((a, i) => (
              <li key={i} className={`ep-activity-item ep-activity-item--${a.tone}`} style={{ '--i': i }}>
                <span className="ep-activity-dot" />
                <div><strong>{a.text}</strong><small>{a.time}</small></div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      {/* ---------- Guide ---------- */}
      <Reveal as="details" className="ep-guide" delay={300}>
        <summary>
          <span className="ep-guide-icon"><Glyph name="book" /></span>
          <strong>Instructor permissions &amp; workflow</strong>
          <span className="ep-guide-hint">How review, syllabus, and publishing fit together</span>
        </summary>
        <div className="ep-guide-body">
          <div><h3>1. Upload &amp; extract</h3><p>Papers are queued with a job ID. Extraction runs OCR on scanned pages and splits the paper into questions.</p></div>
          <div><h3>2. AI topic labeling</h3><p>Questions are matched against active syllabus topics only. Anything outside the syllabus stays unclassified.</p></div>
          <div><h3>3. Review &amp; publish</h3><p>Instructors and admins approve or reject drafts. Staff uploads can be auto-approved; student uploads require review.</p></div>
          <div><h3>4. Student analytics</h3><p>Only published questions feed concept frequency, coverage, and historical trend views. Counts are never predictions.</p></div>
        </div>
      </Reveal>
    </main>
  )
}
