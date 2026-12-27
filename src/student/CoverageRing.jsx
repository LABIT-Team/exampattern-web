import useCountUp from './useCountUp.js'

const SIZE = 224
const CENTER = SIZE / 2
const OUTER_R = 92
const INNER_R = 72

export default function CoverageRing({ coverage, topics, questionTotal }) {
  const displayPct = useCountUp(coverage.share === null ? 0 : coverage.share * 100, 900)
  const circumference = 2 * Math.PI * OUTER_R
  const offset = circumference * (1 - (coverage.share || 0))

  const innerCircumference = 2 * Math.PI * INNER_R
  let cursor = 0
  const segments = topics
    .filter((t) => t.question_share > 0)
    .map((t) => {
      const length = innerCircumference * t.question_share
      const seg = { ...t, dash: `${Math.max(0, length - 3)} ${innerCircumference}`, offset: -cursor }
      cursor += length
      return seg
    })

  return (
    <div className="ep-ring-wrap">
      <svg
        className="ep-ring-svg"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={`${Math.round((coverage.share || 0) * 100)} percent syllabus coverage: ${coverage.observed} of ${coverage.total} topics observed`}
      >
        <defs>
          <linearGradient id="ep-ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-2)" />
          </linearGradient>
        </defs>

        <circle
          className="ep-ring-orbit"
          cx={CENTER}
          cy={CENTER}
          r="106"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1"
          strokeDasharray="3 9"
          opacity="0.65"
        />

        <circle
          cx={CENTER}
          cy={CENTER}
          r={OUTER_R}
          fill="none"
          stroke="var(--surface-3)"
          strokeWidth="11"
        />
        <circle
          className="ep-ring-progress"
          cx={CENTER}
          cy={CENTER}
          r={OUTER_R}
          fill="none"
          stroke="url(#ep-ring-grad)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />

        <circle
          cx={CENTER}
          cy={CENTER}
          r={INNER_R}
          fill="none"
          stroke="var(--surface-3)"
          strokeWidth="7"
          opacity="0.7"
        />
        {segments.map((s) => (
          <circle
            key={s.topic_id}
            className="ep-ring-segment"
            cx={CENTER}
            cy={CENTER}
            r={INNER_R}
            fill="none"
            stroke={s.color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={s.dash}
            strokeDashoffset={s.offset}
            transform={`rotate(-90 ${CENTER} ${CENTER})`}
          />
        ))}

        <text x={CENTER} y={CENTER - 2} className="ep-ring-value" textAnchor="middle">
          {coverage.share === null ? '—' : `${Math.round(displayPct)}%`}
        </text>
        <text x={CENTER} y={CENTER + 20} className="ep-ring-label" textAnchor="middle">
          syllabus covered
        </text>
      </svg>

      <div className="ep-ring-caption">
        <strong>{coverage.observed} of {coverage.total}</strong> topics observed
        <span>·</span>
        <strong>{questionTotal}</strong> questions mapped
      </div>
    </div>
  )
}
