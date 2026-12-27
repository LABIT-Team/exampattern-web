import './StudentOrbit.css'

/** Student motif: a rotating 3D syllabus globe with rising historical bars and year tags. */
export default function StudentOrbit() {
  return (
    <div className="ep-orbit-scene" aria-hidden="true">
      <div className="ep-orbit-glow" />

      <div className="ep-orbit-floor">
        {[56, 82, 68, 96, 46].map((h, i) => (
          <span
            key={i}
            className={`ep-orbit-bar ep-orbit-bar--${i + 1}`}
            style={{ '--h': `${h}px`, '--i': i }}
          />
        ))}
      </div>

      <div className="ep-orbit-globe">
        <span className="ep-orbit-meridian ep-orbit-meridian--1" />
        <span className="ep-orbit-meridian ep-orbit-meridian--2" />
        <span className="ep-orbit-meridian ep-orbit-meridian--3" />
        <span className="ep-orbit-band ep-orbit-band--1" />
        <span className="ep-orbit-band ep-orbit-band--2" />
        <span className="ep-orbit-node ep-orbit-node--1" />
        <span className="ep-orbit-node ep-orbit-node--2" />
        <span className="ep-orbit-node ep-orbit-node--3" />
        <span className="ep-orbit-node ep-orbit-node--4" />
        <span className="ep-orbit-node ep-orbit-node--5" />
        <span className="ep-orbit-node ep-orbit-node--6" />
      </div>

      <span className="ep-orbit-tag ep-orbit-tag--1">2023</span>
      <span className="ep-orbit-tag ep-orbit-tag--2">2024</span>
      <span className="ep-orbit-tag ep-orbit-tag--3">2025</span>
    </div>
  )
}
