import { useState } from 'react'

/** Accessible "?" explainer displayed on hover, focus, or click (mobile). */
export default function InfoTip({ text }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="ep-tip">
      <button
        type="button"
        className="ep-tip-btn"
        aria-label={`Explanation: ${text}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
      >
        ?
      </button>
      <span className={`ep-tip-bubble ${open ? 'is-open' : ''}`} role="tooltip">{text}</span>
    </span>
  )
}
