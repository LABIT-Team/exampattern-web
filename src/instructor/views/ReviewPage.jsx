import Reveal from '../../shared/layout/Reveal.jsx'
import Tilt from '../../shared/motion/Tilt.jsx'
import InfoTip from '../../student/InfoTip.jsx'
import { ripple } from '../../student/useRipple.js'
import StatusPill from '../StatusPill.jsx'
import { Glyph, PageHead } from '../InstructorParts.jsx'

const REVIEW_TABS = ['Pending Review', 'Approved', 'Rejected', 'All']

export default function ReviewPage({
  queue, syllabus, filteredQueue, reviewTab, setReviewTab, reviewSearch, setReviewSearch,
  decide, undo, changeTopic, go,
}) {
  return (
    <main className="ep-dash ep-instructor">
      <PageHead
        kicker="Review queue"
        title="Approve before"
        highlight="publishing"
        sub="Confirm or correct each AI topic suggestion. Approved questions are published immediately; rejected drafts stay out of student analytics."
      >
        <button type="button" className="ep-btn ep-btn--ghost" onClick={() => go('upload')}>
          Upload a paper <Glyph name="upload" />
        </button>
      </PageHead>

      <Reveal as="section" className="ep-card ep-review" delay={100}>
        <header className="ep-card-head">
          <div>
            <h2>Review queue <InfoTip text="AI suggests a syllabus topic for each extracted question. Approve publishes it (draft → published); reject keeps it out of student analytics. You can correct the topic before approving." /></h2>
            <p>Confirm or correct each AI topic suggestion. Approved questions are published immediately.</p>
          </div>
        </header>

        <div className="ep-toolbar">
          <div className="ep-tabs" role="tablist" aria-label="Filter review queue">
            {REVIEW_TABS.map((tab) => {
              const n = tab === 'All' ? queue.length : queue.filter((q) => q.review_status === tab).length
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={reviewTab === tab}
                  className={`ep-tab ${reviewTab === tab ? 'is-active' : ''}`}
                  onClick={(e) => { ripple(e); setReviewTab(tab) }}
                >
                  {tab} <span>{n}</span>
                </button>
              )
            })}
          </div>
          <label className="ep-search">
            <Glyph name="search" />
            <input
              type="search"
              placeholder="Search questions, papers, uploaders…"
              value={reviewSearch}
              onChange={(e) => setReviewSearch(e.target.value)}
              aria-label="Search review queue"
            />
          </label>
        </div>

        {filteredQueue.length === 0 ? (
          <div className="ep-empty">
            <span className="ep-empty-icon"><Glyph name="check" /></span>
            <h3>Nothing here</h3>
            <p>No questions match this filter. Try another tab or clear the search.</p>
          </div>
        ) : (
          <div className="ep-review-list">
            {filteredQueue.map((q) => {
              const approved = q.review_status === 'Approved'
              const rejected = q.review_status === 'Rejected'
              return (
                <Tilt key={q.id} max={5} className={`ep-review-card ${approved ? 'is-approved' : ''} ${rejected ? 'is-rejected' : ''}`}>
                  <div className="ep-review-top">
                    <div className="ep-review-ident">
                      <span className="ep-mono ep-question-id">{q.question_id}</span>
                      <span className="ep-dot-sep">·</span>
                      <strong>{q.paper_title}</strong>
                      <span className="ep-year-tag">{q.year}</span>
                      <span className="ep-page-tag">p. {q.page}</span>
                    </div>
                    <StatusPill status={q.review_status} />
                  </div>

                  <p className="ep-review-prompt">“{q.prompt}”</p>

                  <div className="ep-review-bottom">
                    <div className="ep-review-topic">
                      <label>
                        <span>Suggested topic</span>
                        <select
                          value={q.topic_id || ''}
                          disabled={approved || rejected}
                          onChange={(e) => changeTopic(q.id, e.target.value)}
                        >
                          <option value="">Unclassified</option>
                          {syllabus.filter((t) => t.active).map((t) => (
                            <option key={t.id} value={t.id}>{t.label}</option>
                          ))}
                        </select>
                      </label>
                      <span className="ep-confidence">
                        AI confidence <strong>{Math.round(q.confidence * 100)}%</strong>
                      </span>
                      <span className="ep-review-uploader">
                        Uploaded by {q.uploader} ({q.uploader_role})
                      </span>
                    </div>

                    <div className="ep-review-actions">
                      {approved || rejected ? (
                        <button type="button" className="ep-btn ep-btn--ghost" onClick={(e) => { ripple(e); undo(q.id) }}>
                          <Glyph name="undo" /> Undo
                        </button>
                      ) : (
                        <>
                          <button type="button" className="ep-btn ep-btn--reject" onClick={(e) => { ripple(e); decide(q.id, 'Rejected') }}>
                            <Glyph name="x" /> Reject
                          </button>
                          <button type="button" className="ep-btn ep-btn--primary" onClick={(e) => { ripple(e); decide(q.id, 'Approved') }}>
                            <Glyph name="check" /> Approve &amp; publish
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </Tilt>
              )
            })}
          </div>
        )}
      </Reveal>
    </main>
  )
}
