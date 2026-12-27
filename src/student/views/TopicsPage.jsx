import Reveal from '../../shared/layout/Reveal.jsx'
import InfoTip from '../InfoTip.jsx'
import CoverageRing from '../CoverageRing.jsx'
import { ripple } from '../useRipple.js'
import { Glyph, PageHead, pct } from '../StudentParts.jsx'

export default function TopicsPage({
  data, topicId, setTopicId, themedTopics, sortedTopics, go,
}) {
  return (
    <main className="ep-dash">
      <PageHead
        kicker="Topic breakdown"
        title="Which topics appeared"
        highlight="most often"
        sub="Bar length shows each topic's share of all catalogued questions in this view. Click a topic to inspect its source questions."
      >
        <button type="button" className="ep-btn ep-btn--ghost" onClick={() => go('sources')}>
          View source questions <Glyph name="arrow" />
        </button>
        {topicId && (
          <button type="button" className="ep-btn ep-btn--primary" onClick={() => setTopicId('')}>
            <Glyph name="clear" /> Clear topic
          </button>
        )}
      </PageHead>

      <div className="ep-grid">
        <Reveal as="section" className="ep-card ep-topics" delay={80}>
          <header className="ep-card-head">
            <div>
              <h2>Topic breakdown <InfoTip text="Bar length shows each topic's share of all catalogued questions in this view. Click a topic to filter the source questions page." /></h2>
              <p>Share of catalogued questions by syllabus topic. Select a topic to inspect its source questions.</p>
            </div>
            {topicId && (
              <button type="button" className="ep-link-btn" onClick={() => setTopicId('')}>
                <Glyph name="clear" /> Clear topic
              </button>
            )}
          </header>

          <ol className="ep-topic-list">
            {sortedTopics.map((t, idx) => {
              const selected = topicId === t.topic_id
              const share = t.question_share || 0
              return (
                <li key={t.topic_id}>
                  <button
                    type="button"
                    className={`ep-topic-row ${selected ? 'is-selected' : ''} ${t.question_count === 0 ? 'is-empty' : ''}`}
                    style={{ '--topic-color': t.color, '--delay': `${idx * 70}ms` }}
                    aria-pressed={selected}
                    onClick={(e) => { ripple(e); setTopicId(selected ? '' : t.topic_id) }}
                  >
                    <span className="ep-topic-rank">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="ep-topic-main">
                      <span className="ep-topic-head">
                        <strong>{t.label}</strong>
                        <span className="ep-topic-pills">
                          {t.recent_count > 0 && (
                            <span className="ep-pill ep-pill--recent">{t.recent_count} in recent {data.recent_years.length}y</span>
                          )}
                          {t.question_count === 0 && <span className="ep-pill ep-pill--none">Not observed</span>}
                        </span>
                      </span>
                      <span className="ep-topic-bar" aria-hidden="true">
                        <span className="ep-topic-bar-fill" style={{ width: `${share * 100}%` }} />
                      </span>
                      <span className="ep-topic-meta">
                        <strong>{t.question_count}</strong> {t.question_count === 1 ? 'question' : 'questions'}
                        <span className="ep-dot-sep">·</span> {pct(share)} share
                        <span className="ep-dot-sep">·</span> in {t.paper_count} of {data.paper_total} {data.paper_total === 1 ? 'paper' : 'papers'}
                      </span>
                    </span>
                    <span className="ep-topic-share">{pct(share)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <p className="ep-card-caption">
            Bar = share of questions · “Recent” = last {data.recent_years.length} available years ({data.recent_years.join(', ')}) · Paper spread = how many papers included the topic.
          </p>
        </Reveal>

        <Reveal as="aside" className="ep-card ep-snapshot" delay={160}>
          <header className="ep-card-head">
            <div>
              <h2>Coverage snapshot <InfoTip text="The outer ring is the share of syllabus topics seen at least once. The inner colored ring shows how questions are split between topics." /></h2>
              <p>Syllabus topics seen in selected papers</p>
            </div>
            <span className="ep-mini-tag">Observed / Total</span>
          </header>

          <CoverageRing coverage={data.coverage} topics={themedTopics} questionTotal={data.question_total} />

          <div className="ep-snapshot-list">
            {themedTopics.map((t) => (
              <button
                key={t.topic_id}
                type="button"
                className={`ep-snapshot-item ${topicId === t.topic_id ? 'is-selected' : ''}`}
                onClick={(e) => { ripple(e); setTopicId(topicId === t.topic_id ? '' : t.topic_id) }}
              >
                <span className="ep-legend-dot" style={{ background: t.color }} />
                <span className="ep-snapshot-name">{t.label}</span>
                <span className="ep-snapshot-count">{t.question_count}</span>
              </button>
            ))}
          </div>
        </Reveal>
      </div>
    </main>
  )
}
