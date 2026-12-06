import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ROOMS, navigate } from '../lib/rooms'
import { lockScroll, scrollToEl, ScrollTrigger } from '../lib/scroll'
import { Scramble } from './Scramble'

const EASE = [0.76, 0, 0.18, 1] as const
// The overlay's leading edge runs along the slash angle.
const CLOSED = 'polygon(0% 0%, 0% 0%, -45% 100%, -45% 100%)'
const OPEN = 'polygon(0% 0%, 145% 0%, 100% 100%, -45% 100%)'

export function IndexOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.nav
          className="fixed inset-0 z-[120] overflow-hidden bg-[#f0f0ec] text-[#080808]"
          initial={{ clipPath: CLOSED }}
          animate={{ clipPath: OPEN }}
          exit={{ clipPath: CLOSED, transition: { duration: 0.7, ease: EASE } }}
          transition={{ duration: 0.9, ease: EASE }}
          aria-label="Index of rooms"
        >
          <div className="guides on-paper">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>

          <div className="absolute left-[var(--gutter)] top-[var(--gutter)] mono">
            <Scramble text="Index of rooms — floor plan" play="mount" delay={300} />
          </div>
          <button
            className="absolute right-[var(--gutter)] top-[calc(var(--gutter)-10px)] mono flex items-center gap-3 px-2 py-2.5"
            onClick={onClose}
            data-cursor="hover"
          >
            Close <span className="opacity-50">( esc )</span>
          </button>

          <ol className="absolute inset-x-[var(--gutter)] top-[14vh] bottom-[10vh] flex flex-col justify-between">
            {ROOMS.map((r, i) => (
              <li
                key={r.id}
                className="relative grid grid-cols-12 items-baseline gap-[var(--gutter)] border-t border-[#080808]/15 pt-2 transition-opacity duration-500"
                style={{ opacity: hover === null || hover === i ? 1 : 0.22 }}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
              >
                <span className="mono col-span-2 sm:col-span-1">{r.num}</span>
                <button
                  className="col-span-10 text-left sm:col-span-7"
                  style={{ paddingLeft: `${[0, 12, 4, 20, 8][i]}%` }}
                  data-cursor="hover"
                  data-cursor-label="enter"
                  onClick={() => {
                    onClose()
                    navigate(r.id)
                  }}
                >
                  <motion.span
                    className="serif block overflow-hidden leading-[0.95]"
                    style={{ fontSize: 'clamp(44px, 9.2vh, 124px)' }}
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.06 }}
                  >
                    <span
                      className="inline-block transition-[letter-spacing,font-style] duration-500"
                      style={{
                        fontStyle: hover === i ? 'italic' : 'normal',
                        letterSpacing: hover === i ? '0.04em' : '-0.01em',
                      }}
                    >
                      {r.name}
                    </span>
                  </motion.span>
                </button>
                <span className="mono col-span-4 hidden text-right opacity-60 sm:block">
                  {hover === i ? <Scramble text={r.note} play="mount" speed={14} /> : r.note}
                </span>
                <span
                  className="absolute left-0 top-[-1px] h-px w-full origin-left bg-violet transition-transform duration-700"
                  style={{ transform: `scaleX(${hover === i ? 1 : 0})` }}
                />
              </li>
            ))}
          </ol>

          <div className="absolute bottom-[var(--gutter)] left-[var(--gutter)] mono opacity-50">
            Please do not touch the void
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}

/**
 * Masked transition between rooms: a violet leaf sweeps across on the slash,
 * the scroll position jumps while the screen is covered, the leaf leaves.
 */
export function Curtain() {
  const [target, setTarget] = useState<string | null>(null)
  const [phase, setPhase] = useState<'idle' | 'in' | 'out'>('idle')

  useEffect(() => {
    const onNav = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      setTarget(id)
      setPhase('in')
    }
    window.addEventListener('vf:navigate', onNav)
    return () => window.removeEventListener('vf:navigate', onNav)
  }, [])

  const room = ROOMS.find((r) => r.id === target)

  return (
    <AnimatePresence>
      {phase !== 'idle' && (
        <motion.div
          key="curtain"
          className="pointer-events-none fixed inset-0 z-[130] bg-violet text-[#f0f0ec]"
          initial={{ clipPath: 'polygon(0% 0%, 0% 0%, -45% 100%, -45% 100%)' }}
          animate={
            phase === 'in'
              ? { clipPath: 'polygon(0% 0%, 145% 0%, 100% 100%, -45% 100%)' }
              : { clipPath: 'polygon(145% 0%, 145% 0%, 100% 100%, 100% 100%)' }
          }
          transition={{ duration: 0.75, ease: EASE }}
          onAnimationComplete={() => {
            if (phase === 'in') {
              const el = document.getElementById(target ?? '')
              if (el) {
                lockScroll(false)
                scrollToEl(el, true)
                ScrollTrigger.update()
                setTimeout(() => setPhase('out'), 140)
              } else setPhase('out')
            } else {
              setPhase('idle')
              setTarget(null)
            }
          }}
        >
          <div className="absolute bottom-[var(--gutter)] left-[var(--gutter)] font-sans leading-[0.8]"
            style={{ fontSize: 'clamp(120px, 30vw, 520px)', fontVariationSettings: '"wdth" 150, "wght" 200' }}>
            {room?.num}
          </div>
          <div className="absolute right-[var(--gutter)] top-[42%] serif italic text-[clamp(28px,4vw,64px)]">
            {room?.name}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
