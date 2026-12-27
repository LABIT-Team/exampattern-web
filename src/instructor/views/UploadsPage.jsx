import Reveal from '../../shared/layout/Reveal.jsx'
import InfoTip from '../../student/InfoTip.jsx'
import { ripple } from '../../student/useRipple.js'
import StatusPill from '../StatusPill.jsx'
import { Glyph, PageHead } from '../InstructorParts.jsx'

const UPLOAD_TABS = ['All', 'Completed', 'Processing', 'Queued', 'Failed']

export default function UploadsPage({
  uploads, filteredUploads, uploadTab, setUploadTab, uploadSearch, setUploadSearch, go,
}) {
  return (
    <main className="ep-dash ep-instructor">
      <PageHead
        kicker="Paper uploads"
        title="Track every"
        highlight="analysis job"
        sub="Instructor and admin accounts see all uploads; students see only their own. Processing status updates as extraction and classification run."
      >
        <button type="button" className="ep-btn ep-btn--primary" onClick={() => go('upload')}>
          New upload <Glyph name="upload" />
        </button>
      </PageHead>

      <Reveal as="section" className="ep-card ep-uploads" delay={100}>
        <header className="ep-card-head">
          <div>
            <h2>Paper uploads <InfoTip text="Every upload gets a job ID and processing status (Queued, Processing, Completed, Failed). Student uploads stay pending until an instructor approves them." /></h2>
            <p>Job IDs, processing stages, review state, and progress for submitted papers.</p>
          </div>
        </header>

        <div className="ep-toolbar">
          <div className="ep-tabs" role="tablist" aria-label="Filter upload jobs">
            {UPLOAD_TABS.map((tab) => {
              const n = tab === 'All' ? uploads.length : uploads.filter((u) => u.status === tab).length
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={uploadTab === tab}
                  className={`ep-tab ${uploadTab === tab ? 'is-active' : ''}`}
                  onClick={(e) => { ripple(e); setUploadTab(tab) }}
                >
                  {tab} <span>{n}</span>
                </button>
              )
            })}
          </div>
          <label className="ep-search">
            <Glyph name="search" />
            <input
              type="search"
              placeholder="Search job ID, filename, uploader…"
              value={uploadSearch}
              onChange={(e) => setUploadSearch(e.target.value)}
              aria-label="Search uploads"
            />
          </label>
        </div>

        {filteredUploads.length === 0 ? (
          <div className="ep-empty ep-empty--compact">
            <h3>No uploads match</h3>
            <p>Try a different status or search term.</p>
          </div>
        ) : (
          <div className="ep-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Job / Paper</th>
                  <th>Uploaded by</th>
                  <th>Year</th>
                  <th>Processing</th>
                  <th>Review</th>
                  <th>Progress</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {filteredUploads.map((u) => (
                  <tr key={u.job_id}>
                    <td>
                      <strong className="ep-file-name">{u.filename}</strong>
                      <small className="ep-file-meta"><span className="ep-mono">{u.job_id}</span> · <span className="ep-mono">{u.paper_id}</span> · {u.pages} pages</small>
                    </td>
                    <td><strong>{u.uploaded_by}</strong><small className="ep-role-tag">{u.role}</small></td>
                    <td><span className="ep-year-tag">{u.year}</span></td>
                    <td><StatusPill status={u.status} /></td>
                    <td><StatusPill status={u.review_status} /></td>
                    <td>
                      <div className="ep-progress">
                        <span className="ep-progress-track"><i style={{ width: `${u.progress}%` }} /></span>
                        <small>{u.progress}%</small>
                      </div>
                    </td>
                    <td className="ep-mono ep-submitted">{u.submitted_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Reveal>
    </main>
  )
}
