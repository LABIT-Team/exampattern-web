export default function StatusPill({ status }) {
  const key = String(status).toLowerCase().replace(/\s+/g, '-')
  return (
    <span className={`ep-status-pill ep-status-pill--${key}`}>
      <span className="ep-status-dot-mini" />{status}
    </span>
  )
}
