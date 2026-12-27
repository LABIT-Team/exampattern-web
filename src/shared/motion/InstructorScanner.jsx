import './InstructorScanner.css'

/** Instructor motif: 3D fanned exam sheets under a scanning beam with an approval seal. */
export default function InstructorScanner() {
  return (
    <div className="ep-scan-scene" aria-hidden="true">
      <div className="ep-scan-aura" />

      <div className="ep-scan-stack">
        <span className="ep-scan-sheet ep-scan-sheet--back" />
        <span className="ep-scan-sheet ep-scan-sheet--mid" />
        <span className="ep-scan-sheet ep-scan-sheet--top">
          <i /><i /><i /><i />
        </span>
        <span className="ep-scan-beam" />
      </div>

      <div className="ep-scan-seal">
        <span className="ep-scan-seal-ring" />
        <span className="ep-scan-seal-face ep-scan-seal-face--front">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
        </span>
        <span className="ep-scan-seal-face ep-scan-seal-face--back">OK</span>
      </div>

      <span className="ep-scan-chip ep-scan-chip--1">PDF</span>
      <span className="ep-scan-chip ep-scan-chip--2">AI topic</span>
      <span className="ep-scan-chip ep-scan-chip--3">Publish</span>
    </div>
  )
}
