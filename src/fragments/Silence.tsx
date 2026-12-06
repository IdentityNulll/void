import { useEffect, useRef, useState } from 'react'
import { stats } from '../lib/stats'
import { env } from '../lib/env'

const PATIENCE = 4000

/**
 * FRAGMENT 05 — Untitled (Nothing)
 * An empty frame. If you stay with it long enough, it notices.
 */
export function Silence() {
  const [thanked, setThanked] = useState(false)
  const spent = useRef(0)
  const enteredAt = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const enter = () => {
    enteredAt.current = performance.now()
    timer.current = setTimeout(() => {
      setThanked(true)
      stats.secrets.add('silence')
    }, Math.max(0, PATIENCE - spent.current))
  }
  const leave = () => {
    if (!enteredAt.current) return
    spent.current += performance.now() - enteredAt.current
    enteredAt.current = 0
    clearTimeout(timer.current)
  }

  // Touch has no hover: being in view (patiently) counts as looking.
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (env.finePointer || !box.current) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? enter() : leave()), { threshold: 0.9 })
    io.observe(box.current)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={box}
      className="relative aspect-[3/4] w-full border border-paper/35"
      onPointerEnter={env.finePointer ? enter : undefined}
      onPointerLeave={env.finePointer ? leave : undefined}
      data-cursor="hover"
      data-cursor-label={thanked ? '' : 'nothing'}
      role="img"
      aria-label="An empty frame"
    >
      <div className="absolute inset-[10%] border border-paper/10" />
      <p
        className="serif absolute inset-x-0 bottom-[14%] text-center text-[18px] italic text-paper transition-[opacity,filter] duration-[2000ms]"
        style={{ opacity: thanked ? 0.9 : 0, filter: thanked ? 'blur(0)' : 'blur(6px)' }}
      >
        thank you for looking.
      </p>
    </div>
  )
}
