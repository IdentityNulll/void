import { useEffect, useRef, useState } from 'react'
import { ROOMS, navigate } from '../lib/rooms'
import { ScrollTrigger } from '../lib/scroll'
import { stats } from '../lib/stats'
import { Magnetic } from './Magnetic'
import { Scramble } from './Scramble'

/**
 * The instrument panel. It sits on top of every room with mix-blend difference,
 * so it stays legible on both ink and paper grounds without a background.
 */
export function HUD({ ready, onIndex }: { ready: boolean; onIndex: () => void }) {
  const [room, setRoom] = useState(0)
  const marker = useRef<HTMLDivElement>(null)
  const pct = useRef<HTMLSpanElement>(null)
  const clock = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!ready) return
    const triggers = ROOMS.map((r, i) =>
      ScrollTrigger.create({
        trigger: `#${r.id}`,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => {
          if (self.isActive) {
            setRoom(i)
            stats.rooms.add(r.id)
          }
        },
      }),
    )
    const progress = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (marker.current) marker.current.style.top = `${self.progress * 100}%`
        if (pct.current) pct.current.textContent = String(Math.round(self.progress * 100)).padStart(3, '0')
      },
    })
    const id = setInterval(() => {
      if (clock.current)
        clock.current.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false })
    }, 1000)
    return () => {
      triggers.forEach((t) => t.kill())
      progress.kill()
      clearInterval(id)
    }
  }, [ready])

  const r = ROOMS[room]
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[100] text-[#f0f0ec] mix-blend-difference transition-opacity duration-700"
      style={{ opacity: ready ? 1 : 0 }}
    >
      {/* Wordmark */}
      <button
        className="pointer-events-auto absolute left-[var(--gutter)] top-[var(--gutter)] mono"
        data-cursor="hover"
        onClick={() => navigate(ROOMS[0].id)}
        aria-label="Back to the antechamber"
      >
        V<span className="opacity-40">OID</span> / F<span className="opacity-40">ORM</span>
      </button>

      {/* Index */}
      <Magnetic className="pointer-events-auto absolute right-[var(--gutter)] top-[calc(var(--gutter)-10px)]" strength={0.4}>
        <button
          onClick={onIndex}
          data-cursor="hover"
          className="mono flex items-center gap-3 px-2 py-2.5"
          aria-label="Open the index of rooms"
        >
          <span className="inline-block h-px w-6 bg-current" />
          Index <span className="opacity-50">( 5 )</span>
        </button>
      </Magnetic>

      {/* Current room */}
      <div className="absolute bottom-[var(--gutter)] left-[var(--gutter)] mono flex items-baseline gap-4">
        <span className="opacity-50">Room</span>
        <span key={r.id} className="inline-flex gap-4">
          <span className="w-7">{r.num}</span>
          <Scramble text={r.name} play="mount" speed={22} />
        </span>
      </div>

      {/* Local time + visits */}
      <div className="absolute bottom-[var(--gutter)] right-[calc(var(--gutter)+28px)] mono hidden text-right opacity-60 sm:block">
        <span ref={clock}>--:--:--</span> local
        <span className="mx-3 opacity-40">·</span>
        visit {String(stats.visits).padStart(2, '0')}
      </div>

      {/* Ruler */}
      <div className="absolute bottom-[14vh] right-[calc(var(--gutter)-4px)] top-[30vh] hidden w-3 sm:block">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'repeating-linear-gradient(to bottom, currentColor 0 1px, transparent 1px 10px)',
            maskImage: 'linear-gradient(to right, black 40%, transparent 41%)',
            WebkitMaskImage: 'linear-gradient(to right, black 40%, transparent 41%)',
            opacity: 0.35,
          }}
        />
        <div ref={marker} className="absolute inset-x-0 top-0 h-0">
          <div className="absolute -left-1 h-px w-4 bg-current" />
          <span ref={pct} className="mono-sm absolute right-5 -top-[7px]">000</span>
        </div>
      </div>
    </div>
  )
}
