import { useState } from 'react'

export default function TrendChart({ rows, selectedYear, onSelectYear }) {
  const [hovered, setHovered] = useState(null)
  const max = Math.max(1, ...rows.map((r) => r.total))
  const ticks = [max, Math.round(max / 2), 0]

  return (
    <div className="ep-trend">
      <div className="ep-trend-plot">
        <div className="ep-trend-axis" aria-hidden="true">
          {ticks.map((t, i) => (
            <span key={i} className="ep-trend-tick">{t}</span>
          ))}
        </div>

        <div className="ep-trend-grid" aria-hidden="true">
          <span /><span /><span />
        </div>

        <div className="ep-trend-cols">
          {rows.map((row, idx) => {
            const isSelected = String(selectedYear) === String(row.year)
            return (
              <button
                key={row.year}
                type="button"
                className={`ep-trend-col ${isSelected ? 'is-selected' : ''}`}
                style={{ '--delay': `${idx * 90}ms` }}
                onClick={() => onSelectYear(isSelected ? '' : String(row.year))}
                onMouseEnter={() => setHovered(row.year)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(row.year)}
                onBlur={() => setHovered(null)}
                aria-label={`${row.year}: ${row.total} questions${isSelected ? ', filter active' : ''}. Click to filter by year.`}
              >
                <span className="ep-trend-stack">
                  {row.topics.filter((t) => t.question_count > 0).map((t) => (
                    <span
                      key={t.topic_id}
                      className="ep-trend-seg"
                      style={{
                        height: `${(t.question_count / max) * 100}%`,
                        background: t.color,
                        '--seg-delay': `${idx * 90 + 120}ms`,
                      }}
                    />
                  ))}
                </span>
                <span className="ep-trend-total">{row.total}</span>
                <span className="ep-trend-year">{row.year}</span>

                {hovered === row.year && (
                  <span className="ep-trend-tip" role="tooltip">
                    <strong>{row.year} · {row.total} questions</strong>
                    {row.topics.filter((t) => t.question_count > 0).map((t) => (
                      <span key={t.topic_id}>
                        <i style={{ background: t.color }} />{t.label}: {t.question_count}
                      </span>
                    ))}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
