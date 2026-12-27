import { useCallback, useRef } from 'react'

const prefersReduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Pointer-driven 3D tilt + spotlight coordinates exposed as CSS custom properties. */
export function useTilt(max = 7) {
  const ref = useRef(null)

  const onPointerMove = useCallback((e) => {
    const el = ref.current
    if (!el || prefersReduced() || e.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) return
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
    const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))
    el.style.setProperty('--rx', `${((0.5 - y) * max * 2).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${((x - 0.5) * max * 2).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
  }, [max])

  const onPointerLeave = useCallback(() => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }, [])

  return { ref, onPointerMove, onPointerLeave }
}
