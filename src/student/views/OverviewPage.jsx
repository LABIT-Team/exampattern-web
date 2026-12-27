import Reveal from '../../shared/layout/Reveal.jsx'
import StudentOrbit from '../../shared/motion/StudentOrbit.jsx'
import CoverageRing from '../CoverageRing.jsx'
import PipelineStrip from '../PipelineStrip.jsx'
import { ripple } from '../useRipple.js'
import { Glyph, StatCard, pct } from '../StudentParts.jsx'

export default function OverviewPage({
  data, year, setYear, courseId, setCourseId, courses, usingMocks,
  topicId, setTopicId, themedTopics, sortedTopics, activeTopic, hasFilters,
  topTopic, unseen, go,
}) {
  const reset = () => { setTopicId(''); setYear('') }

  return (
    <main className="ep-dash">
      {/* ---------- Hero & controls ---------- */}
      <section className="ep-hero">
        <div className="ep-hero-copy">
          <div className="ep-eyebrow">
            <Glyph name="spark" />
            <span>Course intelligence</span>
            <span className="ep-eyebrow-dot" />
            <span>{year ? `Year ${year}` : 'All published years'}</span>
          </div>
          <h1>What past exams <em>covered</em></h1>
          <p className="ep-hero-sub">
            Historical counts from published papers — which topics appeared, how often,
            and where each question came from. <strong>These are not predictions.</strong>
            {usingMocks && <span className="ep-inline-note">Showing sample data.</span>}
          </p>
        </div>

        <div className="ep-hero-side">
          <div className="ep-controls">
            <label className="ep-field">
              <span>Course</span>
              <div className="ep-select-wrap">
                <select value={courseId} onChange={(e) => { setCourseId(e.target.value); setTopicId('') }}>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </label>

            <div className="ep-field">
              <span>Year</span>
              <div className="ep-segments" role="group" aria-label="Filter by exam year">
                <button
                  type="button"
                  className={`ep-seg ${year === '' ? 'is-active' : ''}`}
                  aria-pressed={year === ''}
                  onClick={(e) => { ripple(e); setYear('') }}
                >
                  All
                </button>
                {(data.available_years || []).map((y) => (
                  <button
                    key={y}
                    type="button"
                    className={`ep-seg ${year === String(y) ? 'is-active' : ''}`}
                    aria-pressed={year === String(y)}
                    onClick={(e) => { ripple(e); setYear(String(y)) }}
                  >
                    {y}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <StudentOrbit />
        </div>
      </section>

      <Reveal delay={60}>
        <PipelineStrip sample={usingMocks} />
      </Reveal>

      {/* ---------- Context + quick takeaway ---------- */}
      <Reveal className="ep-context" delay={100}>
        <div className="ep-context-line" aria-live="polite">
          <span className="ep-context-label">Current view</span>
          <strong>{year ? year : `All ${data.available_years?.length || 0} years`}</strong>
          <span className="ep-context-sep">·</span>
          <strong>{activeTopic ? activeTopic.label : 'All topics'}</strong>
          <span className="ep-context-sep">·</span>
          <span>{data.paper_total} {data.paper_total === 1 ? 'paper' : 'papers'}, {data.question_total} {data.question_total === 1 ? 'question' : 'questions'}</span>
          {hasFilters && (
            <button type="button" className="ep-link-btn ep-context-reset" onClick={reset}>
              <Glyph name="clear" /> Reset
            </button>
          )}
        </div>
        {topTopic && topTopic.question_count > 0 && (
          <p className="ep-takeaway">
            <Glyph name="spark" />
            <span>
              <strong>Historical highlight:</strong> <b>{topTopic.label}</b> appeared in
              {' '}<b>{topTopic.question_count} of {data.question_total}</b> questions ({pct(topTopic.question_share)})
              across {topTopic.paper_count} {topTopic.paper_count === 1 ? 'paper' : 'papers'}.
              {unseen.length > 0 && <> No questions mapped to {unseen.map((t) => t.label).join(' or ')} in this view.</>}
              {' '}This describes past papers, not what comes next.
            </span>
          </p>
        )}
      </Reveal>

      {/* ---------- KPI row ---------- */}
      <Reveal as="section" className="ep-stats" aria-label="Key metrics" delay={140}>
        <StatCard
          label="Published papers"
          value={data.paper_total}
          icon="papers"
          tone="teal"
          delay={0}
          hint="Exam papers approved for analysis. Student uploads stay pending until an instructor approves them."
          foot="Approved & included in counts"
        />
        <StatCard
          label="Questions catalogued"
          value={data.question_total}
          icon="questions"
          tone="indigo"
          delay={70}
          hint="Total questions extracted from the selected published papers."
          foot="Mapped to syllabus topics"
        />
        <StatCard
          label="Syllabus coverage"
          value={data.coverage.share === null ? '—' : Math.round(data.coverage.share * 100)}
          suffix={data.coverage.share === null ? '' : '%'}
          icon="coverage"
          tone="amber"
          delay={140}
          hint="Share of syllabus topics that appeared at least once in the selected papers (observed ÷ total topics)."
          foot={`${data.coverage.observed} of ${data.coverage.total} topics observed`}
        />
        <StatCard
          label="Unclassified"
          value={data.unclassified_count}
          icon="unclassified"
          tone="rose"
          delay={210}
          hint="Questions that could not be matched to a syllabus topic yet. They are excluded from topic shares."
          foot="Excluded from topic shares"
        />
      </Reveal>

      {/* ---------- Quick preview ---------- */}
      <div className="ep-grid">
        <Reveal as="section" className="ep-card ep-topics" delay={180}>
          <header className="ep-card-head">
            <div>
              <h2>Topics at a glance</h2>
              <p>Share of catalogued questions by syllabus topic.</p>
            </div>
            <button type="button" className="ep-link-btn" onClick={() => go('topics')}>
              Full breakdown <Glyph name="arrow" />
            </button>
          </header>

          <ol className="ep-topic-list">
            {sortedTopics.slice(0, 4).map((t, idx) => {
              const share = t.question_share || 0
              return (
                <li key={t.topic_id}>
                  <button
                    type="button"
                    className={`ep-topic-row ${topicId === t.topic_id ? 'is-selected' : ''} ${t.question_count === 0 ? 'is-empty' : ''}`}
                    style={{ '--topic-color': t.color, '--delay': `${idx * 70}ms` }}
                    aria-pressed={topicId === t.topic_id}
                    onClick={(e) => { ripple(e); setTopicId(topicId === t.topic_id ? '' : t.topic_id) }}
                  >
                    <span className="ep-topic-rank">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="ep-topic-main">
                      <span className="ep-topic-head"><strong>{t.label}</strong></span>
                      <span className="ep-topic-bar" aria-hidden="true">
                        <span className="ep-topic-bar-fill" style={{ width: `${share * 100}%` }} />
                      </span>
                      <span className="ep-topic-meta">
                        <strong>{t.question_count}</strong> {t.question_count === 1 ? 'question' : 'questions'}
                        <span className="ep-dot-sep">·</span> in {t.paper_count} of {data.paper_total} papers
                      </span>
                    </span>
                    <span className="ep-topic-share">{pct(share)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </Reveal>

        <Reveal as="aside" className="ep-card ep-snapshot" delay={240}>
          <header className="ep-card-head">
            <div>
              <h2>Coverage snapshot</h2>
              <p>Syllabus topics seen in selected papers</p>
            </div>
            <span className="ep-mini-tag">Observed / Total</span>
          </header>
          <CoverageRing coverage={data.coverage} topics={themedTopics} questionTotal={data.question_total} />
          <button type="button" className="ep-link-btn ep-snapshot-link" onClick={() => go('topics')}>
            Explore topic breakdown <Glyph name="arrow" />
          </button>
        </Reveal>
      </div>

      {/* ---------- Plain-language guide ---------- */}
      <Reveal as="details" className="ep-guide" delay={300}>
        <summary>
          <span className="ep-guide-icon"><Glyph name="book" /></span>
          <strong>How to read this dashboard</strong>
          <span className="ep-guide-hint">Plain-language guide to the numbers</span>
        </summary>
        <div className="ep-guide-body">
          <div>
            <h3>Question share</h3>
            <p>How many of all catalogued questions in the current view belong to a topic. It answers “what appeared most often before?”</p>
          </div>
          <div>
            <h3>Paper spread</h3>
            <p>How many different papers contained that topic. A high spread means the topic recurred across multiple exam years.</p>
          </div>
          <div>
            <h3>Syllabus coverage</h3>
            <p>The percentage of syllabus topics seen at least once. “Unclassified” questions are awaiting topic matching and are not included in shares.</p>
          </div>
          <div>
            <h3>Important limit</h3>
            <p>Only approved papers are counted. These figures describe past exams and are never predictions of future questions.</p>
          </div>
        </div>
      </Reveal>
    </main>
  )
}
