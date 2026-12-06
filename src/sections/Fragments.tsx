import { useEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { env } from '../lib/env'
import { WallLabel } from '../components/WallLabel'
import { Scramble } from '../components/Scramble'
import { LineField } from '../fragments/LineField'
import { Erosion } from '../fragments/Erosion'
import { IndexOfForms } from '../fragments/IndexOfForms'
import { Echo } from '../fragments/Echo'
import { Silence } from '../fragments/Silence'

// Exhibits enter along the slash: a diagonal leading edge sweeping left to right.
const HIDDEN = 'polygon(0% 0%, 0% 0%, -60% 100%, -60% 100%)'
const SHOWN = 'polygon(0% 0%, 160% 0%, 100% 100%, -60% 100%)'

/**
 * ROOM I — FRAGMENTS
 * Five exhibits hung like a real wall: uneven heights, uneven widths,
 * long silences between them. Each carries a wall label.
 */
export function Fragments() {
  const root = useRef<HTMLElement>(null)
  const masses = useRef<HTMLSpanElement>(null)
  const eroded = useRef<HTMLSpanElement>(null)
  const arrangement = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!root.current) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.exhibit').forEach((el) => {
        if (env.reducedMotion) return
        gsap.fromTo(
          el,
          { clipPath: HIDDEN },
          {
            clipPath: SHOWN,
            duration: 1.5,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: el, start: 'top 82%', once: true },
          },
        )
      })
      gsap.utils.toArray<HTMLElement>('.label-reveal').forEach((el) => {
        gsap.from(el.children, {
          y: 18,
          opacity: 0,
          duration: 1,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })
      // The vertical room title leans into the scroll.
      gsap.fromTo(
        '.frag-title',
        { yPercent: 0 },
        { yPercent: -6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="fragments" ref={root} className="relative pb-[20vh] pt-[16vh]" aria-labelledby="frag-h">
      <div className="guides">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>

      {/* Sticky vertical room title — along the left wall */}
      <div className="pointer-events-none absolute inset-y-0 left-[var(--gutter)] hidden w-[8.33%] md:block">
        <div className="sticky top-[10vh] h-[80vh]">
          <h2
            id="frag-h"
            className="frag-title vertical display whitespace-nowrap text-paper"
            style={{ fontSize: 'clamp(70px, 8.6vw, 170px)', fontVariationSettings: '"wdth" 58, "wght" 780' }}
          >
            Fragments
          </h2>
        </div>
      </div>

      <div className="relative mx-[var(--gutter)] grid grid-cols-12 gap-x-[var(--gutter)] gap-y-[16vh] md:gap-y-[22vh]">
        {/* Room preface */}
        <header className="col-span-12 md:col-span-5 md:col-start-8">
          <div className="mono flex gap-6 text-lavender">
            <span>Room I</span>
            <Scramble text="Five exhibits / one material" />
          </div>
          <p className="serif mt-5 text-[clamp(28px,3.1vw,48px)] leading-[1.02] text-paper">
            Each exhibit is a different argument about the same material: what is left when you take something
            <em className="text-lavender"> away.</em>
          </p>
          <h2 className="display mt-6 text-[19vw] text-paper md:hidden" style={{ fontVariationSettings: '"wdth" 60, "wght" 780' }}>
            Fragments
          </h2>
        </header>

        {/* 01 — Gravity: wide, low */}
        <figure className="col-span-12 grid grid-cols-subgrid items-end md:col-span-11 md:col-start-2">
          <div className="exhibit col-span-12 aspect-[4/3] border border-paper/15 md:col-span-8 md:col-start-2 md:aspect-[16/9]">
            <LineField onMasses={(n) => masses.current && (masses.current.textContent = String(n + 1))} />
          </div>
          <figcaption className="col-span-12 mt-6 md:col-span-2 md:col-start-10 md:mt-0">
            <WallLabel
              n="01"
              title="Untitled (Gravity)"
              medium="Canvas, pointer"
              size="64 lines × variable mass"
              note="Space has no shape until something heavy sits in it."
              live={
                <span className="text-paper/60">
                  Masses present: <span ref={masses} className="text-paper">1</span>
                </span>
              }
            />
          </figcaption>
        </figure>

        {/* 02 — Erosion: tall, inverted, pushed right; label hangs high on the left */}
        <figure className="col-span-12 grid grid-cols-subgrid items-start">
          <figcaption className="order-2 col-span-12 mt-6 md:order-1 md:col-span-3 md:col-start-3 md:mt-[18vh]">
            <WallLabel
              n="02"
              title="Untitled (O)"
              medium="Ordered dither, 4 × 4 Bayer"
              size="± 2,400 marks"
              note="The only letter the two words share. It erodes where you look and grows back when you stop."
              live={
                <span className="text-paper/60">
                  Eroded: <span ref={eroded} className="text-paper">00.0</span>%
                </span>
              }
            />
          </figcaption>
          <div className="exhibit order-1 col-span-12 aspect-[4/5] bg-paper md:order-2 md:col-span-5 md:col-start-7">
            <Erosion out={eroded} />
          </div>
        </figure>

        {/* 03 — Index of forms: square grid, label to the far right, mid-height */}
        <figure className="col-span-12 grid grid-cols-subgrid items-center">
          <div className="exhibit col-span-12 md:col-span-6 md:col-start-2">
            <IndexOfForms onArrange={(n) => arrangement.current && (arrangement.current.textContent = String(n).padStart(4, '0'))} />
          </div>
          <figcaption className="col-span-12 mt-6 md:col-span-3 md:col-start-9 md:mt-0">
            <WallLabel
              n="03"
              title="Index of Forms"
              medium="SVG, layout physics"
              size="24 primitives, 6 × 4"
              note="A classification system that refuses to stay classified."
              live={
                <span className="text-paper/60">
                  Arrangement No. <span ref={arrangement} className="text-paper">0001</span>
                </span>
              }
            />
          </figcaption>
        </figure>
      </div>

      {/* 04 — Echo: the one exhibit that breaks the wall and goes full bleed */}
      <figure className="relative mt-[20vh] md:mt-[26vh]">
        <div className="exhibit h-[72vh] min-h-[420px] border-y border-paper/15 bg-ink">
          <Echo />
        </div>
        <figcaption className="pointer-events-none absolute bottom-[calc(var(--gutter)+2.2rem)] right-[calc(var(--gutter)+2.5rem)] mix-blend-difference">
          <WallLabel
            n="04"
            title="Echo"
            medium="DOM, sixteen delayed layers"
            size="Full wall"
            note="Every form is followed by the shape of where it just was."
          />
        </figcaption>
      </figure>

      {/* 05 — Silence: small, far right, with too much wall around it */}
      <div className="relative mx-[var(--gutter)] mt-[24vh] grid grid-cols-12 gap-x-[var(--gutter)]">
        <figure className="col-span-12 grid grid-cols-subgrid items-end">
          <figcaption className="order-2 col-span-12 mt-6 md:order-1 md:col-span-2 md:col-start-6 md:mt-0">
            <WallLabel
              n="05"
              title="Untitled (Nothing)"
              medium="Void"
              size="Dimensions variable"
              note="Please take your time."
            />
          </figcaption>
          <div className="exhibit order-1 col-span-8 col-start-3 md:order-2 md:col-span-2 md:col-start-9">
            <Silence />
          </div>
        </figure>
      </div>
    </section>
  )
}
