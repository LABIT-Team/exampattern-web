/** Adds a short-lived material ripple to the clicked control. */
export function ripple(event) {
  const el = event.currentTarget
  if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const rect = el.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height) * 1.7
  const x = event.detail === 0 ? rect.width / 2 : event.clientX - rect.left
  const y = event.detail === 0 ? rect.height / 2 : event.clientY - rect.top

  const span = document.createElement('span')
  span.className = 'ep-ripple'
  span.style.width = `${size}px`
  span.style.height = `${size}px`
  span.style.left = `${x - size / 2}px`
  span.style.top = `${y - size / 2}px`
  el.appendChild(span)
  span.addEventListener('animationend', () => span.remove(), { once: true })
}
