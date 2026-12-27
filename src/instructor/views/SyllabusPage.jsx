import Reveal from '../../shared/layout/Reveal.jsx'
import Tilt from '../../shared/motion/Tilt.jsx'
import InfoTip from '../../student/InfoTip.jsx'
import { ripple } from '../../student/useRipple.js'
import { Glyph, PageHead } from '../InstructorParts.jsx'

const PALETTE = ['#14b8a6', '#6366f1', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6']

export default function SyllabusPage({
  syllabus, showAdd, setShowAdd, newTopic, setNewTopic, topicError, addTopic,
  toggleTopic, confirmDelete, setConfirmDelete, removeTopic, go,
}) {
  return (
    <main className="ep-dash ep-instructor">
      <PageHead
        kicker="Syllabus manager"
        title="Define the allowed"
        highlight="topic labels"
        sub="Only active syllabus topics can be assigned to questions. Changing the syllabus affects future classification and topic names across the dashboard."
      >
        <button type="button" className="ep-btn ep-btn--ghost" onClick={() => go('review')}>
          Back to review <Glyph name="arrow" />
        </button>
      </PageHead>

      <Reveal as="section" className="ep-card ep-syllabus" delay={100}>
        <header className="ep-card-head">
          <div>
            <h2>Syllabus manager <InfoTip text="Only active syllabus topics can be assigned to questions. Changing the syllabus affects future classification and topic names across the dashboard." /></h2>
            <p>Active topics are the allowed labels for question classification.</p>
          </div>
          <button type="button" className="ep-btn ep-btn--primary ep-add-btn" onClick={() => { setShowAdd((v) => !v); setNewTopic((t) => ({ ...t })) }}>
            <Glyph name="plus" /> {showAdd ? 'Cancel' : 'Add topic'}
          </button>
        </header>

        {showAdd && (
          <form className="ep-add-form" onSubmit={addTopic}>
            <label><span>Topic code</span><input placeholder="DS-05" value={newTopic.code} onChange={(e) => setNewTopic({ ...newTopic, code: e.target.value })} /></label>
            <label><span>Topic name</span><input placeholder="e.g. Stacks" value={newTopic.label} onChange={(e) => setNewTopic({ ...newTopic, label: e.target.value })} required /></label>
            <label><span>Description</span><input placeholder="What this topic covers" value={newTopic.description} onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })} /></label>
            <button type="submit" className="ep-btn ep-btn--primary">Save topic</button>
            {topicError && <p className="ep-form-error" role="alert">{topicError}</p>}
          </form>
        )}

        <div className="ep-topic-cards">
          {syllabus.map((t, i) => (
            <Tilt
              key={t.id}
              max={9}
              className={`ep-topic-card ${t.active ? '' : 'is-inactive'}`}
              style={{ '--topic-color': PALETTE[i % PALETTE.length], '--i': i }}
            >
              <div className="ep-topic-card-head">
                <span className="ep-topic-code">{t.code}</span>
                <button
                  type="button"
                  className={`ep-switch ${t.active ? 'is-on' : ''}`}
                  role="switch"
                  aria-checked={t.active}
                  aria-label={`${t.active ? 'Deactivate' : 'Activate'} ${t.label}`}
                  onClick={(e) => { ripple(e); toggleTopic(t.id) }}
                ><span /></button>
              </div>
              <h3>{t.label}</h3>
              <p>{t.description}</p>
              <div className="ep-topic-card-foot">
                <span><strong>{t.questions_mapped}</strong> questions mapped</span>
                {confirmDelete === t.id ? (
                  <span className="ep-confirm">
                    Remove?
                    <button type="button" onClick={() => removeTopic(t.id)}>Yes</button>
                    <button type="button" onClick={() => setConfirmDelete('')}>No</button>
                  </span>
                ) : (
                  <button type="button" className="ep-delete-btn" aria-label={`Remove ${t.label}`} onClick={() => setConfirmDelete(t.id)}>
                    <Glyph name="trash" />
                  </button>
                )}
              </div>
            </Tilt>
          ))}
        </div>
      </Reveal>
    </main>
  )
}
