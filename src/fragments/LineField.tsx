import { useRef } from 'react'
import { useCanvasLoop } from '../hooks/useCanvasLoop'
import { pointer } from '../lib/pointer'
import { palette, VIOLET } from '../lib/palette'
import { damp } from '../lib/math'
import { env } from '../lib/env'

type Mass = { x: number; y: number; m: number; born: number }

/**
 * FRAGMENT 01 — Untitled (Gravity)
 * Sixty-four horizontal lines. The pointer is a mass and space bends toward it.
 * A click leaves a mass behind (at most three; the oldest evaporates).
 */
export function LineField({ onMasses }: { onMasses?: (n: number) => void }) {
  const masses = useRef<Mass[]>([])
  const cur = useRef({ x: -999, y: -999, m: 0 })

  const ref = useCanvasLoop(({ ctx, w, h, dt, t, rect }) => {
    const { paper } = palette()
    const lx = pointer.x - rect.left
    const ly = pointer.y - rect.top
    const inside = lx > 0 && ly > 0 && lx < w && ly < h
    const c = cur.current
    if (!env.finePointer && !inside) {
      // On touch, a mass orbits slowly on its own.
      c.x = w * (0.5 + Math.cos(t * 0.35) * 0.32)
      c.y = h * (0.5 + Math.sin(t * 0.5) * 0.3)
      c.m = 1
    } else {
      c.x = damp(c.x < -500 ? lx : c.x, lx, 9, dt)
      c.y = damp(c.y < -500 ? ly : c.y, ly, 9, dt)
      c.m = damp(c.m, inside ? 1 : 0, 5, dt)
    }

    ctx.clearRect(0, 0, w, h)
    const lines = env.narrow ? 40 : 64
    const seg = env.narrow ? 70 : 140
    const gap = h / (lines + 1)
    const all: { x: number; y: number; m: number; r: number }[] = [
      { x: c.x, y: c.y, m: c.m, r: Math.min(w, h) * 0.22 },
      ...masses.current.map((m) => ({ x: m.x * w, y: m.y * h, m: Math.min(1, (performance.now() - m.born) / 700) * 0.85, r: Math.min(w, h) * 0.17 })),
    ]

    for (let i = 1; i <= lines; i++) {
      const y0 = i * gap
      let maxPull = 0
      ctx.beginPath()
      for (let j = 0; j <= seg; j++) {
        const x = (j / seg) * w
        let dy = 0
        for (const m of all) {
          if (m.m < 0.01) continue
          const ddx = x - m.x
          const ddy = y0 - m.y
          const f = Math.exp(-(ddx * ddx + ddy * ddy) / (m.r * m.r)) * m.m
          dy += (m.y - y0) * f * 0.82
          if (f > maxPull) maxPull = f
        }
        if (j === 0) ctx.moveTo(x, y0 + dy)
        else ctx.lineTo(x, y0 + dy)
      }
      ctx.strokeStyle = paper
      ctx.globalAlpha = 0.18 + maxPull * 0.75
      ctx.lineWidth = 1
      ctx.stroke()
    }
    ctx.globalAlpha = 1

    // Left-behind masses: small violet squares, not glows.
    for (const m of masses.current) {
      const s = 7
      ctx.fillStyle = VIOLET
      ctx.fillRect(m.x * w - s / 2, m.y * h - s / 2, s, s)
    }
  })

  const drop = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    masses.current.push({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, m: 1, born: performance.now() })
    if (masses.current.length > 3) masses.current.shift()
    onMasses?.(masses.current.length)
  }

  return (
    <canvas
      ref={ref}
      onClick={drop}
      className="block h-full w-full"
      data-cursor="cross"
      data-cursor-label="click — leave a mass"
      aria-label="Sixty-four lines bending toward the pointer"
    />
  )
}
