import { useEffect, useRef } from 'react'
import { ScrollTrigger } from '../lib/scroll'
import { pointer } from '../lib/pointer'
import { env } from '../lib/env'
import { clamp, damp } from '../lib/math'
import { stats, pxToMetres } from '../lib/stats'
import { navigate } from '../lib/rooms'
import { useRaf } from '../hooks/useRaf'
import { Magnetic } from '../components/Magnetic'

export const SECRETS_TOTAL = 4

function Barcode({ seed }: { seed: string }) {
  // Deterministic bars from the visitor number: your ticket, nobody else's.
  let x = Number(seed) || 1
  const bars = Array.from({ length: 46 }, () => {
    x = (x * 16807) % 2147483647
    return 1 + (x % 3)
  })
  let cx = 0
  return (
    <svg viewBox="0 0 160 34" className="h-9 w-full" aria-hidden>
      {bars.map((w, i) => {
        const r = <rect key={i} x={cx} y="0" width={w * 0.9} height="34" fill={i % 2 ? 'transparent' : 'currentColor'} />
        cx += w * 1.15
        return r
      })}
    </svg>
  )
}

/**
 * ROOM IV — EXIT
 * Closing time. The lights go down with the scroll, and the visitor's own cursor
 * becomes the only light in the room: the closing wall text and the visit,
 * measured, can only be read by it.
 */
export function Exit() {
  const root = useRef<HTMLElement>(null)
  const dark = useRef<HTMLDivElement>(null)
  const lum = useRef<HTMLSpanElement>(null)
  const after = useRef<HTMLDivElement>(null)
  const p = useRef(0)
  const light = useRef({ x: 0, y: 0, r: 0, init: false })
  const visible = useRef(false)
  const t = {
    time: useRef<HTMLSpanElement>(null),
    dist: useRef<HTMLSpanElement>(null),
    clicks: useRef<HTMLSpanElement>(null),
    rooms: useRef<HTMLSpanElement>(null),
    secrets: useRef<HTMLSpanElement>(null),
  }

  useEffect(() => {
    if (!root.current) return
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => (p.current = s.progress),
      onToggle: (s) => (visible.current = s.isActive),
    })
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting))
    io.observe(root.current)
    // Ticket numbers refresh while you are here to read them.
    const id = setInterval(() => {
      if (!visible.current) return
      const sec = Math.floor((performance.now() - stats.start) / 1000)
      if (t.time.current) t.time.current.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
      if (t.dist.current) t.dist.current.textContent = `${pxToMetres(stats.distance).toFixed(2)} m`
      if (t.clicks.current) t.clicks.current.textContent = String(stats.clicks).padStart(2, '0')
      if (t.rooms.current) t.rooms.current.textContent = `${Math.max(1, stats.rooms.size)}/5`
      if (t.secrets.current) t.secrets.current.textContent = `${stats.secrets.size}/${SECRETS_TOTAL}`
    }, 250)
    return () => {
      st.kill()
      io.disconnect()
      clearInterval(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useRaf((dt, time) => {
    if (!visible.current || !dark.current) return
    const L = light.current
    let tx = pointer.x
    let ty = pointer.y
    if (!env.finePointer && performance.now() - pointer.lastMove > 1600) {
      // No hover on touch: the light searches the wall on its own until you touch it.
      tx = window.innerWidth * (0.5 + 0.36 * Math.sin(time * 0.4))
      ty = window.innerHeight * (0.48 + 0.3 * Math.sin(time * 0.67 + 0.8))
    }
    if (!L.init) {
      L.x = tx
      L.y = ty
      L.init = true
    }
    L.x = damp(L.x, tx, 9, dt)
    L.y = damp(L.y, ty, 9, dt)
    // Dimming happens over the first third of the room.
    const off = clamp((p.current - 0.06) / 0.3)
    const base = env.narrow ? 120 : 170
    // A torch is never perfectly steady.
    const flicker = 1 + Math.sin(time * 23) * 0.006 + Math.sin(time * 7.3) * 0.01
    L.r = damp(L.r, base * flicker, 6, dt)
    dark.current.style.opacity = String(off * 0.985)
    dark.current.style.setProperty('--lx', `${L.x}px`)
    dark.current.style.setProperty('--ly', `${L.y}px`)
    dark.current.style.setProperty('--lr', `${L.r}px`)
    if (lum.current) lum.current.textContent = String(Math.round((1 - off) * 100)).padStart(3, '0')
    if (after.current) {
      const a = clamp((p.current - 0.72) / 0.18)
      after.current.style.opacity = String(a)
      after.current.style.pointerEvents = a > 0.5 ? 'auto' : 'none'
      after.current.style.transform = `translateY(${(1 - a) * 24}px)`
    }
  })

  return (
    <section id="exit" ref={root} className="relative h-[300vh]" aria-labelledby="exit-h">
      <div className="sticky top-0 h-[100svh] overflow-hidden" data-cursor="light">
        {/* ---- The wall (only readable by your light once the room is dark) ---- */}
        <div className="absolute inset-0">
          <div className="guides">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>

          <div
            className="display hollow absolute left-[calc(var(--gutter)-0.05em)] top-[10vh] select-none whitespace-nowrap text-paper"
            style={{ fontSize: 'clamp(120px, 27vw, 520px)', fontVariationSettings: '"wdth" 150, "wght" 120' }}
            aria-hidden
          >
            VOID
          </div>

          {/* FORM, fully reduced */}
          <div className="absolute bottom-[22vh] right-[22vw] flex items-center gap-4">
            <span className="mono text-lavender">form, fully reduced →</span>
            <span className="block h-3 w-3 bg-violet" />
          </div>

          <div className="absolute left-[var(--gutter)] top-[52vh] max-w-[min(640px,88vw)] md:left-[25%]">
            <h2 id="exit-h" className="serif text-[clamp(30px,3.6vw,58px)] leading-[1.02] text-paper">
              Thank you for visiting.
              <br />
              <em>The exhibition is closed,</em>
              <br />
              but the void remains
              <br />
              <span className="pl-[2em]">exactly where you left it.</span>
            </h2>
          </div>

          {/* The visit, measured */}
          <div className="ticket absolute right-[var(--gutter)] top-[14vh] w-[min(260px,70vw)] bg-paper p-4 pt-5 text-ink md:right-[8vw]">
            <div className="mono flex justify-between">
              <span>VOID / FORM</span>
              <span>Admit one</span>
            </div>
            <div className="my-3 border-t border-dashed border-ink/40" />
            <dl className="mono grid grid-cols-[1fr_auto] gap-y-0.5">
              <dt className="opacity-55">Visitor no.</dt>
              <dd>{stats.visitor}</dd>
              <dt className="opacity-55">Visit</dt>
              <dd>{String(stats.visits).padStart(2, '0')}</dd>
              <dt className="opacity-55">Time inside</dt>
              <dd ref={t.time}>00:00</dd>
              <dt className="opacity-55">Cursor travel</dt>
              <dd ref={t.dist}>0.00 m</dd>
              <dt className="opacity-55">Clicks</dt>
              <dd ref={t.clicks}>00</dd>
              <dt className="opacity-55">Rooms entered</dt>
              <dd ref={t.rooms}>1/5</dd>
              <dt className="opacity-55">Secrets found</dt>
              <dd ref={t.secrets}>0/{SECRETS_TOTAL}</dd>
            </dl>
            <div className="my-3 border-t border-dashed border-ink/40" />
            <Barcode seed={stats.visitor} />
            <div className="serif mt-2 text-[15px] italic">Please do not touch the void.</div>
          </div>

          <p className="mono absolute bottom-[var(--gutter)] left-1/2 hidden max-w-[420px] -translate-x-1/2 text-center text-paper/50 md:block">
            Set in Anybody, Instrument Serif &amp; IBM Plex Mono. Nothing about your visit left this browser.
          </p>
        </div>

        {/* ---- The darkness, with a hole where your light is ---- */}
        <div
          ref={dark}
          className="pointer-events-none absolute inset-0 bg-ink opacity-0"
          style={{
            maskImage: 'radial-gradient(circle at var(--lx) var(--ly), transparent 0, transparent calc(var(--lr) * 0.55), #000 var(--lr))',
            WebkitMaskImage: 'radial-gradient(circle at var(--lx) var(--ly), transparent 0, transparent calc(var(--lr) * 0.55), #000 var(--lr))',
          }}
        />

        {/* ---- Above the darkness: what you need to leave ---- */}
        <div className="pointer-events-none absolute left-[33.4%] top-[var(--gutter)] mono hidden text-paper md:block">
          <div className="text-lavender">Room IV — Exit</div>
          Closing time. Luminance <span ref={lum}>100</span>%
        </div>

        <div ref={after} className="absolute bottom-[calc(var(--gutter)+40px)] right-[var(--gutter)] opacity-0 md:bottom-[18vh]">
          <Magnetic strength={0.3} inner={0.25}>
            <button
              onClick={() => navigate('antechamber')}
              className="group flex items-center gap-4 py-3 text-paper"
              data-cursor="hover"
              data-cursor-label="re-enter"
            >
              <span className="block h-[2px] w-16 origin-right bg-violet transition-transform duration-500 group-hover:scale-x-150" />
              <span className="serif text-[clamp(26px,3vw,44px)] italic">Re-enter</span>
              <span className="mono text-paper/50">↺ Room 00</span>
            </button>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}
