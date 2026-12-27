import { useTilt } from './useTilt.js'

/** Wraps a card with interactive 3D depth and a pointer-tracking light sheen. */
export default function Tilt({ as: Tag = 'div', max = 7, className = '', children, onPointerMove, onPointerLeave, ...rest }) {
  const { ref, onPointerMove: tiltMove, onPointerLeave: tiltLeave } = useTilt(max)
  return (
    <Tag
      ref={ref}
      className={`ep-tilt ${className}`.trim()}
      onPointerMove={(e) => { tiltMove(e); onPointerMove?.(e) }}
      onPointerLeave={(e) => { tiltLeave(e); onPointerLeave?.(e) }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
