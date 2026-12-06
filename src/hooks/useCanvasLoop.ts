import { useEffect, useRef } from 'react'
import { env } from '../lib/env'

export type Frame = {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  dt: number
  t: number
  /** Canvas rect in viewport space, refreshed every frame (cheap) for pointer mapping. */
  rect: DOMRect
}

type Opts = {
  /** Called on mount and every resize, with CSS-pixel size. */
  setup?: (w: number, h: number) => void
  /** Keep drawing even off-screen (default false: we pause when out of view). */
  always?: boolean
}

/**
 * A canvas that is DPR-aware, resizes with its box, and only burns frames while visible.
 * The draw callback is held in a ref so components can close over fresh state without
 * restarting the loop.
 */
export function useCanvasLoop(draw: (f: Frame) => void, opts: Opts = {}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)
  const setupRef = useRef(opts.setup)
  drawRef.current = draw
  setupRef.current = opts.setup

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    let raf = 0
    let visible = opts.always ?? false
    let last = performance.now()
    const t0 = last

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      w = Math.max(1, Math.round(r.width))
      h = Math.max(1, Math.round(r.height))
      canvas.width = Math.round(w * env.dpr)
      canvas.height = Math.round(h * env.dpr)
      ctx.setTransform(env.dpr, 0, 0, env.dpr, 0, 0)
      setupRef.current?.(w, h)
    }

    const loop = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      drawRef.current({ ctx, w, h, dt, t: (now - t0) / 1000, rect: canvas.getBoundingClientRect() })
      if (visible && !document.hidden) raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = opts.always || entry.isIntersecting
        if (visible) start()
      },
      { rootMargin: '120px' },
    )
    io.observe(canvas)

    const onVis = () => !document.hidden && visible && start()
    document.addEventListener('visibilitychange', onVis)
    start()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return ref
}
