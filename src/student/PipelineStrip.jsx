const STEPS = [
  { title: 'Published papers', detail: 'Approved papers only', icon: '01' },
  { title: 'Questions mapped', detail: 'Classified to syllabus topics', icon: '02' },
  { title: 'Coverage & sources', detail: 'Every count traceable to a page', icon: '03' },
]

export default function PipelineStrip({ sample }) {
  return (
    <div className="ep-pipeline" aria-label="How these counts are produced">
      {STEPS.map((step, i) => (
        <div className="ep-pipe-step" key={step.icon} style={{ '--i': i }}>
          <span className="ep-pipe-node"><span className="ep-pipe-num">{step.icon}</span></span>
          <div className="ep-pipe-text">
            <strong>{step.title}</strong>
            <span>{step.detail}</span>
          </div>
          {i < STEPS.length - 1 && (
            <span className="ep-pipe-link" aria-hidden="true"><span className="ep-pipe-dot" /></span>
          )}
        </div>
      ))}
      <span className="ep-pipe-note">
        {sample ? 'Sample figures' : 'Live figures'} · Historical only
      </span>
    </div>
  )
}
