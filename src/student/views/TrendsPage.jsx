import Reveal from '../../shared/layout/Reveal.jsx'
import InfoTip from '../InfoTip.jsx'
import TrendChart from '../TrendChart.jsx'
import { Glyph, PageHead } from '../StudentParts.jsx'

export default function TrendsPage({ year, setYear, themedTopics, trendWithColors, go }) {
  return (
    <main className="ep-dash">
      <PageHead
        kicker="Year-by-year"
        title="How topics spread"
        highlight="over time"
        sub="Each stacked bar shows how many questions appeared in that year, colored by topic. Select a year bar to filter the whole student view."
      >
        <button type="button" className="ep-btn ep-btn--ghost" onClick={() => go('sources')}>
          Source questions <Glyph name="arrow" />
        </button>
      </PageHead>

      <Reveal as="section" className="ep-card ep-trend-card" delay={100}>
        <header className="ep-card-head">
          <div>
            <h2>Question distribution by year <InfoTip text="Each stacked bar shows how many questions appeared in that year, colored by topic. Hover for exact values; click a bar to filter the dashboard to that year." /></h2>
            <p>How catalogued questions were spread across syllabus topics in each available year. Select a year bar to filter the dashboard.</p>
          </div>
          <div className="ep-trend-legend">
            {themedTopics.map((t) => (
              <span key={t.topic_id}><i style={{ background: t.color }} />{t.label}</span>
            ))}
          </div>
        </header>

        {trendWithColors.length > 1 ? (
          <TrendChart rows={trendWithColors} selectedYear={year} onSelectYear={setYear} />
        ) : (
          <p className="ep-empty-inline">Year-by-year comparison needs approved papers from at least two different years.</p>
        )}
      </Reveal>

      <Reveal className="ep-context" delay={160}>
        <p className="ep-takeaway">
          <Glyph name="spark" />
          <span>
            <strong>Reading the chart:</strong> bar height is the number of catalogued questions in that exam year,
            and each color is a syllabus topic. Active filter: <b>{year || 'All years'}</b>.
            These are historical observations from published papers only — not predictions of upcoming exams.
          </span>
        </p>
      </Reveal>
    </main>
  )
}
