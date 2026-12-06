import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { env } from '../lib/env'
import { lockScroll } from '../lib/scroll'

const EASE = [0.76, 0, 0.18, 1] as const
const DURATION = 1500
const SLIT = 0.58 // where the room opens: deliberately below centre

/**
 * The count gains mass as it loads (width and weight follow progress), foreshadowing
 * the antechamber. Then a horizontal slit opens onto the room.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<'count' | 'open' | 'gone'>(env.reducedMotion ? 'gone' : 'count')
  const num = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const word = useRef<HTMLSpanElement>(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    if (env.reducedMotion) {
      doneRef.current()
      return
    }
    lockScroll(true)
    window.scrollTo(0, 0)
    let raf = 0
    let finished = false
    const t0 = performance.now()
    const words = ['nothing', 'almost nothing', 'something']

    const finish = () => {
      if (finished) return
      finished = true
      cancelAnimationFrame(raf)
      setPhase('open')
    }

    const tick = (now: number) => {
      const lin = Math.min(1, (now - t0) / DURATION)
      // Stutter like a real measurement: fast, a hesitation, then the rest.
      const p = lin < 0.55 ? (lin / 0.55) * 0.72 : 0.72 + ((lin - 0.55) / 0.45) ** 1.6 * 0.28
      const v = Math.round(p * 100)
      if (num.current) {
        num.current.textContent = String(v).padStart(3, '0')
        num.current.style.fontVariationSettings = `"wdth" ${50 + p * 100}, "wght" ${100 + p * 800}`
      }
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
      if (word.current) word.current.textContent = words[Math.min(2, Math.floor(p * 3))]
      if (lin < 1) raf = requestAnimationFrame(tick)
      else {
        // Wait for the type if it is close, but never hold a visitor on a slow network:
        // fonts swap in when they arrive, and the rooms re-measure themselves then.
        document.fonts.ready.then(finish)
        setTimeout(finish, 900)
      }
    }
    raf = requestAnimationFrame(tick)

    const skip = () => finish()
    window.addEventListener('keydown', skip, { once: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', skip)
    }
  }, [])

  useEffect(() => {
    if (phase !== 'open') return
    // Let the room start its entrance while the slit is still opening.
    const t = setTimeout(() => doneRef.current(), 380)
    return () => clearTimeout(t)
  }, [phase])

  return (
    <AnimatePresence>
      {phase !== 'gone' && (
        <div className="fixed inset-0 z-[150]" onClick={() => phase === 'count' && setPhase('open')} aria-hidden>
          {/* Upper leaf */}
          <motion.div
            className="absolute inset-x-0 top-0 overflow-hidden bg-[#080808]"
            style={{ height: `${SLIT * 100}%` }}
            animate={phase === 'open' ? { y: '-101%' } : { y: 0 }}
            transition={{ duration: 1.05, ease: EASE }}
            onAnimationComplete={() => {
              if (phase === 'open') {
                lockScroll(false)
                setPhase('gone')
              }
            }}
          >
            <div className="absolute left-[var(--gutter)] top-[var(--gutter)] mono text-[#f0f0ec]/70">
              VF—2026 <span className="text-lavender">/</span> calibrating ground
            </div>
            <div className="absolute right-[var(--gutter)] top-[var(--gutter)] mono text-right text-[#f0f0ec]/40">
              an exhibition
              <br />
              in five rooms
            </div>
            {/* Registration mark, drawn once */}
            <svg className="absolute left-[18vw] top-[22vh] h-16 w-16 text-[#f0f0ec]" viewBox="0 0 64 64" fill="none">
              <motion.circle
                cx="32" cy="32" r="18" stroke="currentColor" strokeWidth="1"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: EASE }}
              />
              <motion.path
                d="M32 0V64M0 32H64" stroke="currentColor" strokeWidth="1"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
              />
            </svg>
            <span className="absolute left-[calc(18vw+80px)] top-[calc(22vh+24px)] serif italic text-2xl text-[#f0f0ec]/80">
              loading <span ref={word}>nothing</span>
            </span>
            {/* The slit itself */}
            <div className="absolute inset-x-0 bottom-0 h-px bg-[#f0f0ec]/15">
              <div ref={bar} className="h-full origin-left bg-violet" style={{ transform: 'scaleX(0)' }} />
            </div>
          </motion.div>

          {/* Lower leaf */}
          <motion.div
            className="absolute inset-x-0 bottom-0 overflow-hidden bg-[#080808]"
            style={{ height: `${(1 - SLIT) * 100 + 0.2}%` }}
            animate={phase === 'open' ? { y: '101%' } : { y: 0 }}
            transition={{ duration: 1.05, ease: EASE }}
          >
            <span
              ref={num}
              className="absolute bottom-[-0.14em] right-[var(--gutter)] font-sans leading-none text-[#f0f0ec]"
              style={{ fontSize: 'clamp(120px, 24vw, 420px)', fontVariationSettings: '"wdth" 50, "wght" 100' }}
            >
              000
            </span>
            <div className="absolute bottom-[var(--gutter)] left-[var(--gutter)] mono text-[#f0f0ec]/40">
              mass accumulating
              <br />
              click to enter early
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
