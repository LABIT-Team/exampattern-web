import Reveal from '../../shared/layout/Reveal.jsx'
import InfoTip from '../InfoTip.jsx'
import { Glyph, PageHead } from '../StudentParts.jsx'

export default function SourcesPage({
  sources, activeTopic, year, hasFilters, setTopicId, setYear, go,
}) {
  const clear = () => { setTopicId(''); setYear('') }

  return (
    <main className="ep-dash">
      <PageHead
        kicker="Source questions"
        title="Trace every count"
        highlight="to its paper"
        sub="The original paper, question ID, and page behind every count in this dashboard."
      >
        <button type="button" className="ep-btn ep-btn--ghost" onClick={() => go('topics')}>
          Topic breakdown <Glyph name="arrow" />
        </button>
      </PageHead>

      <Reveal as="section" className="ep-card ep-sources" delay={100}>
        <header className="ep-card-head">
          <div>
            <h2>Source questions <InfoTip text="The original paper, question ID, and page behind every count in this dashboard." /></h2>
            <p>Trace every count back to the published paper and page it came from.</p>
          </div>
          <div className="ep-filter-chips">
            {activeTopic && (
              <span className="ep-chip" style={{ '--topic-color': activeTopic.color }}>
                <i />{activeTopic.label}
              </span>
            )}
            {year && <span className="ep-chip ep-chip--year">{year}</span>}
            {hasFilters && (
              <button type="button" className="ep-link-btn" onClick={clear}>
                <Glyph name="clear" /> Clear filters
              </button>
            )}
          </div>
        </header>

        {sources.length === 0 ? (
          <div className="ep-empty">
            <span className="ep-empty-icon"><Glyph name="papers" /></span>
            <h3>No published questions match</h3>
            <p>Choose another topic or year, or clear the active filters to see all catalogued questions.</p>
            {hasFilters && (
              <button type="button" className="ep-btn ep-btn--ghost" onClick={clear}>
                Show all questions
              </button>
            )}
          </div>
        ) : (
          <div className="ep-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Year</th>
                  <th>Paper</th>
                  <th>Question</th>
                  <th>Page</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((s, idx) => (
                  <tr key={s.question_id + s.paper_id} style={{ '--delay': `${idx * 45}ms` }}>
                    <td><span className="ep-cell-topic"><i style={{ background: s.color }} />{s.label}</span></td>
                    <td><span className="ep-year-tag">{s.year}</span></td>
                    <td className="ep-mono">{s.paper_id}</td>
                    <td className="ep-mono ep-question-id">{s.question_id}</td>
                    <td><span className="ep-page-tag">p. {s.page}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Reveal>
    </main>
  )
}
