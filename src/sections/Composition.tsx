import { useEffect, useRef, useState, type ReactNode } from 'react'
import { gsap } from '../lib/scroll'
import { env } from '../lib/env'
import { Scramble } from '../components/Scramble'
import { Magnetic } from '../components/Magnetic'

/** A word that opens a note in the margin, connected by a hairline. */
function Term({ children, note, mark }: { children: ReactNode; note: string; mark: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span
      className="relative cursor-help"
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onClick={() => setOpen((o) => !o)}
      data-cursor="hover"
      data-cursor-label="note"
    >
      <span className="underline decoration-lavender decoration-dotted decoration-1 underline-offset-[5px]">{children}</span>
      <sup className="mono-sm ml-0.5 text-lavender">{mark}</sup>
      <span
        className="pointer-events-none absolute left-0 top-full z-10 mt-2 block w-[220px] transition-[opacity,transform] duration-500 lg:left-auto lg:right-[calc(100%+3rem)] lg:top-1/2 lg:mt-0 lg:-translate-y-1/2"
        style={{ opacity: open ? 1 : 0, transform: open ? 'none' : 'translateX(8px)' }}
        aria-hidden={!open}
      >
        <span className="mono block bg-ink py-1 text-lavender lg:text-right">
          {mark} {note}
        </span>
        <span className="absolute -right-12 top-1/2 hidden h-px w-10 bg-lavender/60 lg:block" />
      </span>
    </span>
  )
}

const THESES: { n: string; body: ReactNode }[] = [
  {
    n: 'I',
    body: (
      <>
        Every form is a <Term mark="¹" note="Never settled. Only postponed.">negotiation</Term> with the space around it.
        Take the space away and the form collapses. Take the form away and the space becomes unreadable.
      </>
    ),
  },
  {
    n: 'II',
    body: (
      <>
        The void is not the absence of design. It is the <Term mark="²" note="See Fragment 02, the O.">material</Term> that
        design is cut from.
      </>
    ),
  },
  {
    n: 'III',
    body: (
      <>
        We measure what is not there: the margin, the pause, the <Term mark="³" note="On this page: 0.04em.">interval</Term>{' '}
        between two letters, the second before a page arrives.
      </>
    ),
  },
  {
    n: 'IV',
    body: (
      <>
        A grid is a <Term mark="⁴" note="This page keeps twelve columns.">promise</Term>. Breaking it only means something if
        the promise was kept everywhere else.
      </>
    ),
  },
  {
    n: 'V',
    body: (
      <>
        Weight is relative. Nothing is heavy until something beside it is{' '}
        <Term mark="⁵" note="See Room IV. Briefly.">light</Term>.
      </>
    ),
  },
]

// Syllables start scattered across the spread and compose themselves into one word.
const SYLLABLES = [
  { s: 'Com', from: { x: '4vw', y: '-62vh', r: -8 } },
  { s: 'po', from: { x: '38vw', y: '-30vh', r: 14 } },
  { s: 'si', from: { x: '-12vw', y: '-14vh', r: -22 } },
  { s: 'tion', from: { x: '-26vw', y: '-48vh', r: 6 } },
]

/**
 * ROOM III — COMPOSITION
 * An editorial spread. Layers travel at different speeds, so what overlaps
 * what keeps changing; the room's own title assembles itself last.
 */
export function Composition() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!root.current) return
    const ctx = gsap.context(() => {
      if (!env.reducedMotion) {
        gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
          const speed = Number(el.dataset.speed)
          gsap.fromTo(
            el,
            { y: () => (1 - speed) * -window.innerHeight * 0.5 },
            {
              y: () => (1 - speed) * window.innerHeight * 0.5,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
            },
          )
        })
        const tl = gsap.timeline({
          scrollTrigger: { trigger: '.syll-stage', start: 'top 95%', end: 'bottom 75%', scrub: 0.8 },
        })
        SYLLABLES.forEach((sy, i) => {
          tl.fromTo(
            `.syll-${i}`,
            { x: sy.from.x, y: sy.from.y, rotate: sy.from.r, fontVariationSettings: '"wdth" 50, "wght" 200' },
            { x: 0, y: 0, rotate: 0, fontVariationSettings: '"wdth" 100, "wght" 820', ease: 'power2.inOut' },
            i * 0.08,
          )
        })
        tl.fromTo('.syll-rule', { scaleX: 0 }, { scaleX: 1, ease: 'power2.inOut' }, 0.3)
      }
      gsap.from('.thesis', {
        y: 30,
        opacity: 0,
        duration: 1.2,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.theses', start: 'top 80%', once: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="composition" ref={root} className="relative overflow-hidden" aria-labelledby="comp-h">
      <div className="guides">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>

      {/* Spread 1 — overlapping layers */}
      <div className="relative h-[118vh] min-h-[760px]">
        <div className="absolute left-[var(--gutter)] top-[14vh] mono text-lavender">
          Room III <span className="mx-3 text-paper/30">/</span>
          <Scramble text="Notes on the weight of nothing" className="text-paper" />
        </div>

        <div
          data-speed="0.82"
          className="serif pointer-events-none absolute left-[4vw] top-[24vh] select-none italic leading-[0.78] text-paper"
          style={{ fontSize: 'clamp(160px, 36vw, 680px)' }}
          aria-hidden
        >
          form
        </div>

        <div
          data-speed="1.22"
          className="display hollow stroke-lavender pointer-events-none absolute left-[30vw] top-[46vh] select-none whitespace-nowrap"
          style={{ fontSize: 'clamp(110px, 25vw, 480px)', fontVariationSettings: '"wdth" 150, "wght" 220' }}
          aria-hidden
        >
          VOID
        </div>

        <div
          data-speed="1.45"
          className="absolute left-[58vw] top-[30vh] flex h-[clamp(200px,38vh,420px)] w-[clamp(200px,24vw,380px)] flex-col justify-between bg-violet p-4 text-[#f0f0ec]"
        >
          <span className="mono">Interval 01</span>
          <span className="serif text-[clamp(20px,1.8vw,28px)] leading-[1.05]">
            The distance between two letters is also a letter.
          </span>
          <span className="mono flex justify-between opacity-70">
            <span>0.04em</span>
            <span>±0</span>
          </span>
        </div>

        <Magnetic className="absolute right-[var(--gutter)] top-[12vh] hidden md:block" strength={0.25} inner={0.3}>
          <div
            className="display hollow stroke-dim select-none"
            style={{ fontSize: 'clamp(80px, 11vw, 200px)', fontVariationSettings: '"wdth" 50, "wght" 300' }}
            data-cursor="hover"
            data-cursor-label="iii"
            aria-hidden
          >
            III
          </div>
        </Magnetic>

        <div className="vertical absolute right-[calc(var(--gutter)+34px)] top-[56vh] mono-sm text-paper/45 hidden md:block">
          Composition — five theses — read in any order
        </div>
      </div>

      {/* Spread 2 — theses on an asymmetric grid */}
      <div className="theses relative mx-[var(--gutter)] grid grid-cols-12 gap-x-[var(--gutter)] gap-y-12 pb-[18vh] pt-[6vh]">
        <h2 id="comp-h" className="sr-only">Composition</h2>
        <div className="col-span-12 md:col-span-4 md:col-start-1">
          <p
            className="display uppercase text-paper"
            style={{ fontSize: 'clamp(34px, 4vw, 64px)', fontVariationSettings: '"wdth" 150, "wght" 300', lineHeight: 0.9 }}
          >
            Measure
            <br />
            <span className="pl-[18%]">what is</span>
            <br />
            <span className="text-violet" style={{ fontVariationSettings: '"wdth" 150, "wght" 900' }}>
              not
            </span>{' '}
            there
          </p>
        </div>
        {THESES.map((t, i) => (
          <div
            key={t.n}
            className={`thesis col-span-12 sm:col-span-6 md:col-span-3 ${
              ['md:col-start-7', 'md:col-start-10 md:mt-[22vh]', 'md:col-start-7', 'md:col-start-10 md:mt-[14vh]', 'md:col-start-7 md:-mt-[6vh]'][i]
            }`}
          >
            <div className="mono flex items-center gap-3 text-lavender">
              <span>{t.n}</span>
              <span className="h-px flex-1 bg-paper/20" />
            </div>
            <p className="serif mt-3 text-[clamp(19px,1.45vw,23px)] leading-[1.28] text-paper/90">{t.body}</p>
          </div>
        ))}
      </div>

      {/* Spread 3 — the title composes itself */}
      <div className="syll-stage relative mx-[var(--gutter)] pb-[14vh] pt-[50vh]">
        <div className="flex items-end">
          {SYLLABLES.map((sy, i) => (
            <span
              key={sy.s}
              className={`syll-${i} display inline-block text-paper`}
              style={{ fontSize: 'clamp(52px, 12.6vw, 250px)', fontVariationSettings: '"wdth" 100, "wght" 820' }}
              aria-hidden
            >
              {sy.s}
            </span>
          ))}
        </div>
        <div className="syll-rule mt-4 h-[2px] origin-left bg-violet" />
        <div className="mono mt-3 flex justify-between text-paper/50">
          <span>Fig. — a word, composing itself</span>
          <span>4 syllables · 1 baseline</span>
        </div>
      </div>
    </section>
  )
}
