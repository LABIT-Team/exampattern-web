
function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>ExamPattern</h2>
        <span>AI</span>
      </div>

      <p className="sidebar-label">MAIN MENU</p>

      <nav className="sidebar-nav">
        <button
          className={`nav-item ${activePage === 'dashboard' ? 'active' : ''}`}
          onClick={() => onNavigate('dashboard')}
        >
          <span>▦</span>
          Dashboard
        </button>

        <button
          className={`nav-item ${activePage === 'courses' ? 'active' : ''}`}
          onClick={() => onNavigate('courses')}
        >
          <span>▤</span>
          Courses
        </button>

        <button
          className={`nav-item ${activePage === 'syllabus' ? 'active' : ''}`}
          onClick={() => onNavigate('syllabus')}
        >
          <span>▣</span>
          Syllabus
        </button>

        <button
          className={`nav-item ${activePage === 'upload' ? 'active' : ''}`}
          onClick={() => onNavigate('upload')}
        >
          <span>▧</span>
          Exam Papers
        </button>

        <button
          className={`nav-item ${activePage === 'review' ? 'active' : ''}`}
          onClick={() => onNavigate('review')}
        >
          <span>✓</span>
          Review Questions
        </button>
      </nav>

      <div className="sidebar-footer">
        <p>ExamPattern AI</p>
        <small>Instructor Portal</small>
      </div>
    </aside>
  )
}

export default Sidebar
