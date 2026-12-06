import { stats } from './stats'

/**
 * One pointer store for the whole site. Components read it inside their own
 * animation frames instead of each attaching listeners and re-rendering.
 */
export const pointer = {
  x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 0,
  y: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 0,
  /** Normalised -1..1 from viewport centre. */
  nx: 0,
  ny: 0,
  down: false,
  moved: false,
  lastMove: performance.now(),
}

type ClickFn = (x: number, y: number) => void
const clickListeners = new Set<ClickFn>()
export const onPointerClick = (fn: ClickFn) => {
  clickListeners.add(fn)
  return () => void clickListeners.delete(fn)
}

let bound = false
export function bindPointer() {
  if (bound) return
  bound = true
  window.addEventListener(
    'pointermove',
    (e) => {
      const dx = e.clientX - pointer.x
      const dy = e.clientY - pointer.y
      if (pointer.moved) stats.distance += Math.hypot(dx, dy)
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.nx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.ny = (e.clientY / window.innerHeight) * 2 - 1
      pointer.moved = true
      pointer.lastMove = performance.now()
    },
    { passive: true },
  )
  window.addEventListener('pointerdown', (e) => {
    pointer.down = true
    pointer.x = e.clientX
    pointer.y = e.clientY
    pointer.lastMove = performance.now()
  })
  window.addEventListener('pointerup', () => (pointer.down = false))
  window.addEventListener('click', (e) => {
    stats.clicks++
    clickListeners.forEach((fn) => fn(e.clientX, e.clientY))
  })
}
