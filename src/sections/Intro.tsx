import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { pointer } from '../lib/pointer'
import { env } from '../lib/env'
import { clamp, damp, lerp } from '../lib/math'
import { stats } from '../lib/stats'
import { useRaf } from '../hooks/useRaf'
import { Scramble } from '../components/Scramble'

const IDLE_AFTER = 9 // seconds before the form starts to decay

/**
 * ROOM 00 — ANTECHAMBER
 * VOID and FORM share one quantity of mass. The pointer's x position is the
 * fulcrum: the slash stands there, and each word's width and weight axes take
 * exactly what the other gives up.
 */
export function Intro({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)
  const voidWord = useRef<HTMLDivElement>(null)
  const formWord = useRef<HTMLDivElement>(null)
  const slashOuter = useRef<HTMLDivElement>(null)
  const slashInner = useRef<HTMLButtonElement>(null)
  const readVoid = useRef<HTMLSpanElement>(null)
  const readForm = useRef<HTMLSpanElement>(null)
  const barVoid = useRef<HTMLDivElement>(null)
  const beam = useRef<SVGGElement>(null)
  const sqL = useRef<SVGRectElement>(null)
  const sqR = useRef<SVGRectElement>(null)
  const timer = useRef<HTMLSpanElement>(null)
  const idleNote = useRef<HTMLDivElement>(null)
  const idlePct = useRef<HTMLSpanElement>(null)

  const s = useRef({ t: 0.5, intro: 0, visible: true, decay: 0, broken: false, slashY: 0, slashRot: 0 })
  const [hits, setHits] = useState(0)
  const [broken, setBroken] = useState(false)

  // Entrance: letters rise through their masks, the words inhale from wdth 50.
  useEffect(() => {
    if (!ready || !root.current) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.fromTo('.intro-letter', { yPercent: 115 }, { yPercent: 0, duration: 1.5, stagger: 0.055 }, 0)
        .to(s.current, { intro: 1, duration: 2.2, ease: 'power3.inOut' }, 0.1)
        .fromTo('.intro-slash', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut' }, 0.35)
        .fromTo('.intro-fade', { opacity: 0 }, { opacity: 1, duration: 1.2, stagger: 0.08, ease: 'power2.out' }, 0.6)
    }, root)
    return () => ctx.revert()
  }, [ready])

  // Leaving the room: the words are pulled apart and the slash stands upright,
  // becoming the hairline that leads into Room I.
  useEffect(() => {
    if (!root.current) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
      })
      tl.to(voidWord.current, { xPercent: -38, yPercent: -20, ease: 'none' }, 0)
        .to(formWord.current, { xPercent: 30, yPercent: 30, ease: 'none' }, 0)
        .to(slashOuter.current, { rotate: 28, scaleX: 2.2, ease: 'none' }, 0)
        .to('.intro-anno', { opacity: 0, y: -40, stagger: 0.02, ease: 'none' }, 0)
    }, root)
    const io = new IntersectionObserver(([e]) => (s.current.visible = e.isIntersecting))
    io.observe(root.current)
    return () => {
      ctx.revert()
      io.disconnect()
    }
  }, [])

  useRaf((dt, time) => {
    const st = s.current
    if (!st.visible) return
    const idle = (performance.now() - pointer.lastMove) / 1000

    // Where is the fulcrum? Fine pointers drive it; touch devices drift until touched.
    let target = clamp(pointer.x / window.innerWidth, 0.04, 0.96)
    if (!env.finePointer && idle > 2.5) target = 0.5 + Math.sin(time * 0.45) * 0.38
    if (st.broken) target = 0.5
    st.t = damp(st.t, target, 3.2, dt)

    // Unobserved, the form decays: weight bleeds away and letters sink.
    const decaying = env.finePointer && ready && idle > IDLE_AFTER
    st.decay = damp(st.decay, decaying ? 1 : 0, decaying ? 0.18 : 4, dt)
    if (st.decay > 0.5) stats.secrets.add('decay')

    const t = st.t
    const k = st.intro
    const vW = lerp(50, lerp(50, 150, t), k)
    const vG = lerp(100, lerp(130, 900, t), k) * (1 - st.decay * 0.85)
    const fW = lerp(50, lerp(150, 50, t), k)
    const fG = lerp(100, lerp(900, 130, t), k) * (1 - st.decay * 0.85)

    if (voidWord.current) voidWord.current.style.fontVariationSettings = `"wdth" ${vW.toFixed(1)}, "wght" ${vG.toFixed(0)}`
    if (formWord.current) formWord.current.style.fontVariationSettings = `"wdth" ${fW.toFixed(1)}, "wght" ${fG.toFixed(0)}`
    if (st.decay > 0.01) {
      root.current?.querySelectorAll<HTMLElement>('.intro-glyph').forEach((el, i) => {
        el.style.transform = `translateY(${Math.sin(i * 1.7 + time * 0.3) * st.decay * 7 + st.decay * (i % 3) * 5}%)`
      })
    }

    // The slash: x at the balance point, angle follows the pointer's height.
    if (slashInner.current && !st.broken) {
      const ang = -62 + (env.finePointer ? pointer.ny * 9 : Math.sin(time * 0.3) * 6)
      st.slashRot = damp(st.slashRot, ang, 5, dt)
      slashInner.current.style.left = `${lerp(14, 82, t)}%`
      slashInner.current.style.transform = `translate(-50%, -50%) rotate(${st.slashRot}deg)`
    }

    // Instruments
    const pv = (t * 100).toFixed(1).padStart(4, '0')
    const pf = ((1 - t) * 100).toFixed(1).padStart(4, '0')
    if (readVoid.current) readVoid.current.textContent = pv
    if (readForm.current) readForm.current.textContent = pf
    if (barVoid.current) barVoid.current.style.transform = `scaleX(${t})`
    if (beam.current) beam.current.setAttribute('transform', `rotate(${((1 - t) - t) * 14} 80 40)`)
    if (sqL.current) {
      const a = 6 + t * 22
      sqL.current.setAttribute('width', String(a))
      sqL.current.setAttribute('height', String(a))
      sqL.current.setAttribute('y', String(38 - a))
    }
    if (sqR.current) {
      const a = 6 + (1 - t) * 22
      sqR.current.setAttribute('width', String(a))
      sqR.current.setAttribute('height', String(a))
      sqR.current.setAttribute('x', String(152 - a))
      sqR.current.setAttribute('y', String(38 - a))
    }
    if (timer.current) {
      const sec = Math.floor((performance.now() - stats.start) / 1000)
      timer.current.textContent = `T+${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
    }
    if (idleNote.current) idleNote.current.style.opacity = String(clamp(st.decay * 3))
    if (idlePct.current) idlePct.current.textContent = String(Math.round(st.decay * 85)).padStart(2, '0')
  })

  // Hidden: strike the axis three times and equilibrium is lost for a moment.
  const strike = () => {
    if (broken) return
    const n = hits + 1
    setHits(n)
    gsap.fromTo(slashInner.current?.firstElementChild ?? null, { scaleY: 4 }, { scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.3)' })
    if (n < 3) return
    stats.secrets.add('axis')
    setBroken(true)
    s.current.broken = true
    const el = slashInner.current
    gsap
      .timeline({
        onComplete: () => {
          s.current.broken = false
          setBroken(false)
          setHits(0)
        },
      })
      .to(el, { rotate: 0, top: '96%', duration: 1.1, ease: 'bounce.out' })
      .to({}, { duration: 2.6 })
      .to(el, { top: '50%', duration: 1.2, ease: 'expo.inOut' })
  }

  const letters = (word: string) =>
    word.split('').map((c, i) => (
      <span key={i} className="inline-block overflow-hidden align-top" style={{ paddingBottom: '0.02em', marginBottom: '-0.02em' }}>
        <span className="intro-letter inline-block">
          <span className="intro-glyph inline-block transition-[color,-webkit-text-stroke] duration-500 hover:text-transparent hover:[-webkit-text-stroke:1.5px_var(--paper)]">
            {c}
          </span>
        </span>
      </span>
    ))

  return (
    <section
      id="antechamber"
      ref={root}
      className="relative h-[100svh] min-h-[600px] overflow-hidden"
      data-cursor="cross"
      data-cursor-label="coords"
      aria-label="Void / Form — an exhibition in five rooms"
    >
      <div className="guides intro-fade">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>

      {/* Registration marks on the grid */}
      {[
        [25, 30],
        [75, 62],
        [50, 88],
      ].map(([x, y], i) => (
        <span key={i} className="intro-fade intro-anno absolute mono-sm text-paper/40" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden>
          +
        </span>
      ))}

      {/* VOID — top, bleeding off the left edge */}
      <div
        ref={voidWord}
        className="display absolute select-none whitespace-nowrap text-paper"
        style={{ top: 'clamp(64px, 11vh, 120px)', left: 'calc(var(--gutter) - 0.06em)', fontSize: 'var(--title-size)' }}
        aria-hidden
      >
        {letters('VOID')}
      </div>

      {/* FORM — bottom right */}
      <div
        ref={formWord}
        className="display absolute select-none whitespace-nowrap text-right text-paper"
        style={{ bottom: 'clamp(64px, 10vh, 120px)', right: 'calc(var(--gutter) - 0.03em)', fontSize: 'var(--title-size)' }}
        aria-hidden
      >
        {letters('FORM')}
      </div>
      <h1 className="sr-only">VOID / FORM</h1>

      {/* The slash — fulcrum between the two words */}
      <div ref={slashOuter} className="pointer-events-none absolute inset-0">
        <button
          ref={slashInner}
          onClick={strike}
          className="pointer-events-auto absolute top-1/2 flex h-10 items-center"
          style={{ width: 'min(92vh, 120vw)', left: '50%', transform: 'translate(-50%, -50%) rotate(-62deg)' }}
          data-cursor="hover"
          data-cursor-label={broken ? 'equilibrium lost' : ['axis', 'strike', 'once more'][hits]}
          aria-label="The axis"
        >
          <span className="intro-slash block h-[2px] w-full origin-center bg-violet" />
        </button>
      </div>

      {/* Catalogue entry */}
      <div className="intro-fade intro-anno absolute left-[33.4%] top-[var(--gutter)] mono hidden md:block">
        <div className="text-lavender">Cat. VF—00</div>
        <Scramble text="Antechamber" play={ready} delay={700} />
      </div>
      <div className="intro-fade intro-anno absolute right-[calc(var(--gutter)+150px)] top-[var(--gutter)] mono hidden text-right text-paper/60 md:block">
        Session <span ref={timer}>T+00:00</span>
      </div>

      {/* Mass distribution readout */}
      <div className="intro-fade intro-anno absolute right-[var(--gutter)] top-[36vh] w-[150px] mono text-paper sm:top-[max(15vh,110px)] sm:w-[180px]">
        <div className="mb-2 text-paper/50">Mass distribution</div>
        <div className="flex justify-between">
          <span>Void</span>
          <span><span ref={readVoid}>50.0</span>%</span>
        </div>
        <div className="flex justify-between">
          <span>Form</span>
          <span><span ref={readForm}>50.0</span>%</span>
        </div>
        <div className="relative mt-2 h-[3px] bg-paper/15">
          <div ref={barVoid} className="absolute inset-0 origin-left bg-paper" />
        </div>
        <div className="mt-1.5 text-lavender" style={{ visibility: broken ? 'visible' : 'hidden' }}>
          ! Equilibrium lost
        </div>
      </div>

      {/* Balance pictogram */}
      <svg
        className="intro-fade intro-anno absolute right-[max(8vw,var(--gutter))] top-[44%] hidden w-[160px] text-paper sm:block"
        viewBox="0 0 160 60"
        fill="none"
        aria-hidden
      >
        <g ref={beam}>
          <line x1="4" y1="40" x2="156" y2="40" stroke="currentColor" strokeWidth="1" />
          <rect ref={sqL} x="8" y="24" width="14" height="14" stroke="currentColor" strokeWidth="1" />
          <rect ref={sqR} x="138" y="24" width="14" height="14" fill="currentColor" />
        </g>
        <path d="M80 41 L88 56 L72 56 Z" fill="#6038C8" />
      </svg>

      {/* Curator's aside */}
      <div className="intro-fade intro-anno absolute left-[var(--gutter)] top-[52%] max-w-[260px] md:left-[25%]">
        <p className="serif text-[clamp(20px,1.9vw,30px)] italic leading-[1.05] text-paper">
          on the weight
          <br />
          <span className="pl-[1.6em]">of nothing —</span>
        </p>
        <p className="mono mt-3 text-lavender">{env.finePointer ? 'Move to redistribute mass' : 'Touch to redistribute mass'}</p>
      </div>

      {/* Vertical colophon on the left edge */}
      <div className="intro-fade intro-anno vertical-up absolute bottom-[18vh] left-[calc(var(--gutter)-2px)] mono-sm hidden text-paper/45 md:block">
        Lat 00.0000 — Lon 00.0000 · nowhere in particular
      </div>

      {/* Idle decay notice */}
      <div ref={idleNote} className="absolute left-[33.4%] top-[calc(var(--gutter)+48px)] mono text-lavender opacity-0" aria-live="polite">
        Visitor still. Form decaying — <span ref={idlePct}>00</span>%
      </div>

      {/* Continue */}
      <div className="intro-fade intro-anno absolute bottom-[var(--gutter)] left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 mono text-paper/60 sm:flex">
        <span className="relative block h-10 w-px overflow-hidden bg-paper/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[drip_2.2s_cubic-bezier(.7,0,.2,1)_infinite] bg-paper" />
        </span>
        Room I
      </div>
    </section>
  )
}
