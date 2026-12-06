import { useEffect, useRef } from 'react'
import { env } from '../lib/env'

const GLYPHS = '/\\|_-+=<>#%0123456789ABCDEFX░▒'

type Props = {
  text: string
  className?: string
  /** 'view' plays once when scrolled into view; a boolean plays when it turns true. */
  play?: 'view' | 'mount' | boolean
  delay?: number
  /** ms per character of reveal sweep */
  speed?: number
  /** Re-decode on hover: the data feels live. */
  hover?: boolean
}

/**
 * Technical annotations decode into place, as if measured on arrival.
 * Writes to textContent directly: no React re-render per frame.
 */
export function Scramble({ text, className, play = 'view', delay = 0, speed = 28, hover = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const raf = useRef(0)
  const played = useRef(false)

  const run = () => {
    const el = ref.current
    if (!el) return
    cancelAnimationFrame(raf.current)
    if (env.reducedMotion) {
      el.textContent = text
      return
    }
    const start = performance.now() + delay
    const tick = (now: number) => {
      const elapsed = now - start
      if (elapsed < 0) {
        el.textContent = text.replace(/\S/g, ' ')
        raf.current = requestAnimationFrame(tick)
        return
      }
      const revealed = Math.floor(elapsed / speed)
      let out = ''
      for (let i = 0; i < text.length; i++) {
        const c = text[i]
        if (c === ' ' || i < revealed) out += c
        else if (i < revealed + 6) out += GLYPHS[(Math.random() * GLYPHS.length) | 0]
        else out += ' '
      }
      el.textContent = out
      if (revealed < text.length) raf.current = requestAnimationFrame(tick)
      else el.textContent = text
    }
    raf.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (play === 'mount') {
      run()
      return () => cancelAnimationFrame(raf.current)
    }
    if (typeof play === 'boolean') {
      if (play) run()
      else el.textContent = text.replace(/\S/g, ' ')
      return () => cancelAnimationFrame(raf.current)
    }
    el.textContent = text.replace(/\S/g, ' ')
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !played.current) {
          played.current = true
          run()
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, text])

  return (
    <span
      ref={ref}
      className={className}
      aria-label={text}
      style={{ whiteSpace: 'pre' }}
      onPointerEnter={hover ? () => run() : undefined}
    >
      {text}
    </span>
  )
}
