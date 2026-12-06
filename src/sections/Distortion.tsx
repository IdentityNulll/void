import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { pointer } from '../lib/pointer'
import { env } from '../lib/env'
import { damp } from '../lib/math'
import { palette, VIOLET } from '../lib/palette'
import { useCanvasLoop } from '../hooks/useCanvasLoop'
import { Scramble } from '../components/Scramble'

const TEXT = 'THE VOID IS NOT EMPTY — IT IS FORM THAT HAS NOT YET ARRIVED — '
const WEIGHTS = [200, 400, 600, 800, 900]
const GLYPH = 72 // atlas cell, px (pre-DPR)

type Atlas = { canvas: HTMLCanvasElement; index: Map<string, number>; cols: number }

function buildAtlas(color: string): Atlas {
  const chars = Array.from(new Set(TEXT.split('')))
  const cols = 16
  const total = chars.length * WEIGHTS.length
  const canvas = document.createElement('canvas')
  const s = GLYPH * env.dpr
  canvas.width = cols * s
  canvas.height = Math.ceil(total / cols) * s
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const index = new Map<string, number>()
  let k = 0
  for (const w of WEIGHTS) {
    ctx.font = `${w} ${s * 0.72}px "Anybody Variable"`
    for (const c of chars) {
      const x = (k % cols) * s + s / 2
      const y = Math.floor(k / cols) * s + s / 2 + s * 0.04
      ctx.fillText(c, x, y)
      index.set(`${w}:${c}`, k)
      k++
    }
  }
  return { canvas, index, cols }
}

type Wave = { x: number; y: number; t0: number }

/**
 * ROOM II — DISTORTION
 * The room is one typographic field. The pointer is a lens that magnifies and
 * thickens what it passes over; scroll adds a shear wave; a click sends a
 * shockwave through the letters.
 */
export function Distortion() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const lens = useRef({ x: -9999, y: -9999, s: 0 })
  const waves = useRef<Wave[]>([])
  const atlas = useRef<{ ink?: Atlas; violet?: Atlas; key?: string }>({})
  const grid = useRef({ cols: 0, rows: 0, cw: 0, ch: 0 })
  const ampOut = useRef<HTMLSpanElement>(null)
  const waveOut = useRef<HTMLSpanElement>(null)
  const fieldOut = useRef<HTMLSpanElement>(null)
  const waveCount = useRef(0)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!root.current) return
    const ctx = gsap.context(() => {
      // A mirrored slash wipes the paper ground in over the dark rooms.
      gsap.fromTo(
        stage.current,
        { clipPath: 'polygon(100% 0%, 100% 0%, 160% 100%, 160% 100%)' },
        {
          clipPath: 'polygon(-60% 0%, 100% 0%, 160% 100%, 0% 100%)',
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: true },
        },
      )
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => (progress.current = s.progress),
      })
      gsap.fromTo(
        '.dist-statement',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: '15% top', end: '35% top', scrub: true } },
      )
    }, root)
    return () => ctx.revert()
  }, [])

  const ensureAtlas = () => {
    const { ink } = palette()
    if (atlas.current.key === ink) return
    atlas.current = { ink: buildAtlas(ink), violet: buildAtlas(VIOLET), key: ink }
  }

  useEffect(() => {
    // Rebuild once the variable font has really arrived, and on theme flips.
    document.fonts.load('900 40px "Anybody Variable"').then(() => (atlas.current.key = undefined))
    const onTheme = () => (atlas.current.key = undefined)
    window.addEventListener('vf:theme', onTheme)
    return () => window.removeEventListener('vf:theme', onTheme)
  }, [])

  const canvasRef = useCanvasLoop(
    ({ ctx, w, h, dt, t, rect }) => {
      ensureAtlas()
      const A = atlas.current
      if (!A.ink || !A.violet) return
      const { cols, rows, cw, ch } = grid.current
      const p = progress.current

      // Lens: pointer on desktop, a slow wanderer on touch when idle.
      const L = lens.current
      let tx = pointer.x - rect.left
      let ty = pointer.y - rect.top
      const inside = tx > 0 && ty > 0 && tx < w && ty < h
      if (!env.finePointer && performance.now() - pointer.lastMove > 1800) {
        tx = w * (0.5 + 0.34 * Math.sin(t * 0.37))
        ty = h * (0.5 + 0.3 * Math.sin(t * 0.61 + 1))
      }
      if (L.x < -9000) {
        L.x = tx
        L.y = ty
      }
      L.x = damp(L.x, tx, 7, dt)
      L.y = damp(L.y, ty, 7, dt)
      L.s = damp(L.s, inside || !env.finePointer ? 1 : 0, 4, dt)

      const R = Math.min(w, h) * (env.narrow ? 0.26 : 0.2)
      const R2 = R * R
      const amp = Math.sin(p * Math.PI) * (env.narrow ? 26 : 54)
      const now = performance.now() / 1000
      waves.current = waves.current.filter((wv) => now - wv.t0 < 2.4)

      ctx.clearRect(0, 0, w, h)
      const S = GLYPH * env.dpr
      const base = cw * 1.22
      const len = TEXT.length

      for (let r = 0; r < rows; r++) {
        // The shear wave: each row slides on its own phase as you scroll.
        const rowShift = Math.sin(r * 0.32 + p * 9 + t * 0.25) * amp
        for (let c = 0; c < cols; c++) {
          const ch0 = TEXT[(r * cols + c + r * 7) % len]
          if (ch0 === ' ') continue
          let x = c * cw + cw / 2 + rowShift
          let y = r * ch + ch / 2

          const dx = x - L.x
          const dy = y - L.y
          const d2 = dx * dx + dy * dy
          let f = Math.exp(-d2 / R2) * L.s
          // Fisheye: letters are pushed outward from the lens centre.
          const d = Math.sqrt(d2) || 1
          x += (dx / d) * f * R * 0.42
          y += (dy / d) * f * R * 0.42

          for (const wv of waves.current) {
            const age = now - wv.t0
            const rad = age * 820
            const ex = x - wv.x
            const ey = y - wv.y
            const ed = Math.sqrt(ex * ex + ey * ey) || 1
            const band = Math.exp(-((ed - rad) ** 2) / 2600) * (1 - age / 2.4)
            x += (ex / ed) * band * 26
            y += (ey / ed) * band * 26
            f = Math.max(f, band * 0.85)
          }

          const scale = 1 + f * 2.6
          const wi = Math.min(4, Math.round(f * 5))
          const src = f > 0.62 ? A.violet : A.ink
          const k = src.index.get(`${WEIGHTS[wi]}:${ch0}`)
          if (k === undefined) continue
          const sz = base * scale
          ctx.globalAlpha = 0.42 + f * 0.58
          ctx.drawImage(src.canvas, (k % src.cols) * S, Math.floor(k / src.cols) * S, S, S, x - sz / 2, y - sz / 2, sz, sz)
        }
      }
      ctx.globalAlpha = 1

      if (ampOut.current) ampOut.current.textContent = (amp / 54).toFixed(2)
      if (titleRef.current) titleRef.current.style.letterSpacing = `${(-0.02 + p * 0.16).toFixed(3)}em`
    },
    {
      setup: (w, h) => {
        const cw = env.narrow ? 15 : 21
        const ch = env.narrow ? 19 : 25
        grid.current = { cols: Math.ceil(w / cw) + 2, rows: Math.ceil(h / ch), cw, ch }
        if (fieldOut.current) fieldOut.current.textContent = `${grid.current.cols} × ${grid.current.rows}`
      },
    },
  )

  const shock = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    waves.current.push({ x: e.clientX - r.left, y: e.clientY - r.top, t0: performance.now() / 1000 })
    waveCount.current++
    if (waveOut.current) waveOut.current.textContent = String(waveCount.current).padStart(2, '0')
  }

  return (
    <section id="distortion" ref={root} className="relative h-[320vh]" aria-labelledby="dist-h">
      <div ref={stage} className="sticky top-0 h-[100svh] overflow-hidden bg-paper text-ink">
        <div className="guides on-paper">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        <canvas
          ref={canvasRef}
          onClick={shock}
          className="absolute inset-0 h-full w-full"
          data-cursor="lens"
          data-cursor-label="click — shockwave"
          aria-label="A field of letters that bends around the pointer"
        />

        {/* Overlays: never block the field */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[33.4%] top-[var(--gutter)] mono hidden md:block">
            <div style={{ color: VIOLET }}>Room II</div>
            <Scramble text="Distortion" />
          </div>

          <p className="dist-statement serif absolute right-[var(--gutter)] top-[16vh] max-w-[min(520px,80vw)] text-right text-[clamp(30px,4.2vw,68px)] italic leading-[0.98]">
            <span className="bg-paper box-decoration-clone px-2">Every surface is a field</span>
            <br />
            <span className="bg-paper box-decoration-clone px-2">of tension, waiting</span>
            <br />
            <span className="bg-paper box-decoration-clone px-2">
              for a <span style={{ color: VIOLET }}>weight.</span>
            </span>
          </p>

          <h2
            id="dist-h"
            ref={titleRef}
            className="display absolute bottom-[calc(var(--gutter)+28px)] left-[calc(var(--gutter)-0.05em)] whitespace-nowrap"
            style={{ fontSize: 'clamp(64px, 13.5vw, 260px)', fontVariationSettings: '"wdth" 120, "wght" 850' }}
          >
            Distortion
          </h2>

          <div className="mono absolute left-[var(--gutter)] top-[14vh] hidden w-[190px] bg-paper py-1 sm:block">
            <div className="flex justify-between"><span className="opacity-50">Field</span><span ref={fieldOut}>—</span></div>
            <div className="flex justify-between"><span className="opacity-50">Lens</span><span>Gaussian</span></div>
            <div className="flex justify-between"><span className="opacity-50">Amplitude</span><span ref={ampOut}>0.00</span></div>
            <div className="flex justify-between"><span className="opacity-50">Shockwaves</span><span ref={waveOut}>00</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}
