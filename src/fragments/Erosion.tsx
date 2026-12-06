import { useRef, type RefObject } from 'react'
import { useCanvasLoop } from '../hooks/useCanvasLoop'
import { pointer } from '../lib/pointer'
import { palette } from '../lib/palette'
import { env } from '../lib/env'

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

type Field = {
  n: number
  hx: Float32Array
  hy: Float32Array
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
  life: Float32Array
  cell: number
}

/**
 * FRAGMENT 02 — Untitled (O)
 * The only letter the two words share, ordered-dithered into a few thousand marks.
 * The pointer erodes it, and it grows back slowly when left alone.
 */
export function Erosion({ out }: { out?: RefObject<HTMLSpanElement | null> }) {
  const field = useRef<Field | null>(null)
  const size = useRef({ w: 0, h: 0 })
  const frame = useRef(0)

  const build = (w: number, h: number) => {
    const cell = env.narrow ? 6 : 7
    const off = document.createElement('canvas')
    off.width = w
    off.height = h
    const o = off.getContext('2d', { willReadFrequently: true })
    if (!o) return
    const fs = Math.min(w * 1.25, h * 1.02)
    o.font = `italic 400 ${fs}px "Instrument Serif"`
    o.textAlign = 'center'
    o.textBaseline = 'alphabetic'
    const g = o.createLinearGradient(0, h * 0.1, w * 0.3, h)
    g.addColorStop(0, 'rgba(0,0,0,1)')
    g.addColorStop(1, 'rgba(0,0,0,0.28)')
    o.fillStyle = g
    o.fillText('O', w * 0.52, h * 0.5 + fs * 0.34)
    const data = o.getImageData(0, 0, w, h).data

    const pts: number[] = []
    const cols = Math.floor(w / cell)
    const rows = Math.floor(h / cell)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = Math.floor(c * cell + cell / 2)
        const py = Math.floor(r * cell + cell / 2)
        const a = data[(py * w + px) * 4 + 3] / 255
        if (a > BAYER[(r % 4) * 4 + (c % 4)]) pts.push(px, py)
      }
    }
    const n = pts.length / 2
    const f: Field = {
      n,
      cell,
      hx: new Float32Array(n),
      hy: new Float32Array(n),
      x: new Float32Array(n),
      y: new Float32Array(n),
      vx: new Float32Array(n),
      vy: new Float32Array(n),
      life: new Float32Array(n).fill(1),
    }
    for (let i = 0; i < n; i++) {
      f.hx[i] = f.x[i] = pts[i * 2]
      f.hy[i] = f.y[i] = pts[i * 2 + 1]
    }
    field.current = f
  }

  const ref = useCanvasLoop(
    ({ ctx, w, h, dt, t, rect }) => {
      const f = field.current
      ctx.clearRect(0, 0, w, h)
      if (!f) return
      const { ink } = palette()
      let px = pointer.x - rect.left
      let py = pointer.y - rect.top
      if (!env.finePointer && (performance.now() - pointer.lastMove > 2000 || px < 0 || px > w)) {
        px = w * (0.5 + Math.sin(t * 0.7) * 0.35)
        py = h * (0.5 + Math.cos(t * 0.45) * 0.38)
      }
      const R = Math.min(w, h) * 0.12
      const R2 = R * R
      const s0 = f.cell * 0.62
      let sum = 0
      ctx.fillStyle = ink
      for (let i = 0; i < f.n; i++) {
        const dx = f.x[i] - px
        const dy = f.y[i] - py
        const d2 = dx * dx + dy * dy
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1
          const k = 1 - d / R
          f.life[i] = Math.max(0, f.life[i] - dt * 4.5 * k)
          f.vx[i] += (dx / d) * k * 340 * dt
          f.vy[i] += (dy / d) * k * 340 * dt
        }
        const life = f.life[i]
        // Spring home, stiffer as the mark regains life.
        f.vx[i] += (f.hx[i] - f.x[i]) * (0.6 + life * 5) * dt
        f.vy[i] += (f.hy[i] - f.y[i]) * (0.6 + life * 5) * dt
        f.vx[i] *= 0.9
        f.vy[i] *= 0.9
        f.x[i] += f.vx[i] * dt * 6
        f.y[i] += f.vy[i] * dt * 6
        f.life[i] = Math.min(1, life + dt * 0.045)
        sum += f.life[i]
        if (life > 0.04) {
          const s = s0 * Math.sqrt(life)
          ctx.fillRect(f.x[i] - s / 2, f.y[i] - s / 2, s, s)
        }
      }
      if (out?.current && frame.current++ % 6 === 0) {
        out.current.textContent = ((1 - sum / f.n) * 100).toFixed(1).padStart(4, '0')
      }
    },
    {
      setup: (w, h) => {
        size.current = { w, h }
        build(w, h)
        document.fonts.load('italic 400 100px "Instrument Serif"').then(() => build(size.current.w, size.current.h))
      },
    },
  )

  return (
    <canvas
      ref={ref}
      className="block h-full w-full"
      data-cursor="hover"
      data-cursor-label="erode"
      aria-label="A dithered letter O that erodes under the pointer"
    />
  )
}
