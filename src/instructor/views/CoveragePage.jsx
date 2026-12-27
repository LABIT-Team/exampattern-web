import Link from '../../shared/login/Links.jsx'
import Reveal from '../../shared/layout/Reveal.jsx'
import CoverageRing from '../../student/CoverageRing.jsx'
import TrendChart from '../../student/TrendChart.jsx'
import InfoTip from '../../student/InfoTip.jsx'
import { Glyph, PageHead } from '../InstructorParts.jsx'

export default function CoveragePage({ allAnalytics, coloredTopics, trendRows }) {
  return (
    <main className="ep-dash ep-instructor">
      <PageHead
        kicker="Coverage view"
        title="What students"
        highlight="currently see"
        sub="How published questions are distributed across the syllabus in sample data. Approving or rejecting drafts changes what eventually appears here."
      >
        <Link to="/" className="ep-btn ep-btn--ghost">
          Full student analytics <Glyph name="arrow" />
        </Link>
      </PageHead>

      <Reveal as="section" className="ep-card ep-coverage" delay={100}>
        <header className="ep-card-head">
          <div>
            <h2>Published coverage <InfoTip text="This view reflects currently published sample questions. Approving or rejecting drafts in the queue changes what students eventually see after analytics refresh." /></h2>
            <p>How published questions are distributed across the syllabus in sample data.</p>
          </div>
          <Link to="/" className="ep-link-btn">Student view <Glyph name="arrow" /></Link>
        </header>

        <div className="ep-coverage-grid">
          <div className="ep-coverage-ring-box">
            <CoverageRing coverage={allAnalytics.coverage} topics={coloredTopics} questionTotal={allAnalytics.question_total} />
            <div className="ep-snapshot-list">
              {coloredTopics.map((t) => (
                <div key={t.topic_id} className="ep-snapshot-item ep-snapshot-static">
                  <span className="ep-legend-dot" style={{ background: t.color }} />
                  <span className="ep-snapshot-name">{t.label}</span>
                  <span className="ep-snapshot-count">{t.question_count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="ep-coverage-chart">
            <h3>Questions by year and topic</h3>
            <TrendChart rows={trendRows} selectedYear="" onSelectYear={() => {}} />
            <p className="ep-card-caption">Historical counts from published papers only — not forecasts of future exam questions.</p>
          </div>
        </div>
      </Reveal>
    </main>
  )
}
