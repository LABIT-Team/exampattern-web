import Reveal from '../../shared/layout/Reveal.jsx'
import UploadPaper from '../UploadPaper.jsx'
import { Glyph, PageHead } from '../InstructorParts.jsx'

export default function UploadPage({ user, uploads, onStart, onGoReview, go }) {
  return (
    <main className="ep-dash ep-instructor">
      <PageHead
        kicker="Upload & analyze"
        title="Turn a paper into"
        highlight="reviewable drafts"
        sub="Submit an exam PDF or paste question text. Every submission gets a job ID, AI topic suggestions, and a place in the review queue."
      >
        <button type="button" className="ep-btn ep-btn--ghost" onClick={() => go('uploads')}>
          Monitor jobs <Glyph name="arrow" />
        </button>
        <button type="button" className="ep-btn ep-btn--primary" onClick={onGoReview}>
          Review queue <Glyph name="arrow" />
        </button>
      </PageHead>

      <Reveal delay={100}>
        <UploadPaper user={user} uploads={uploads} onStart={onStart} onGoReview={onGoReview} />
      </Reveal>
    </main>
  )
}
