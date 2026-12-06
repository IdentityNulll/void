import { useEffect, useRef } from 'react'
import { env } from '../lib/env'
import { pointer } from '../lib/pointer'
import { damp, pad } from '../lib/math'
import { useRaf } from '../hooks/useRaf'

/**
 * A dot that is exactly where you are, and a ring that arrives a moment later.
 * Any element can change it: data-cursor="hover|cross|lens|light|hidden" and an
 * optional data-cursor-label. The label "coords" prints live coordinates.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLDivElement>(null)
  const pos = useRef({ x: pointer.x, y: pointer.y, lx: pointer.x, ly: pointer.y })
  const mode = useRef({ state: 'default', label: '' })

  useEffect(() => {
    if (!env.finePointer) return
    document.documentElement.classList.add('has-cursor')

    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]')
      mode.current.state = el?.dataset.cursor ?? 'default'
      mode.current.label = el?.dataset.cursorLabel ?? ''
      ring.current?.setAttribute('data-state', mode.current.state)
      if (label.current && mode.current.label !== 'coords') label.current.textContent = mode.current.label
    }
    const onDown = () => ring.current?.setAttribute('data-pressed', 'true')
    const onUp = () => ring.current?.setAttribute('data-pressed', 'false')
    const onLeave = () => {
      if (dot.current) dot.current.style.opacity = '0'
      if (ring.current) ring.current.style.opacity = '0'
    }
    const onEnter = () => {
      if (dot.current) dot.current.style.opacity = '1'
      if (ring.current) ring.current.style.opacity = '1'
    }
    document.addEventListener('pointerover', onOver)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.documentElement.addEventListener('pointerenter', onEnter)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      document.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.documentElement.removeEventListener('pointerenter', onEnter)
    }
  }, [])

  useRaf((dt) => {
    const p = pos.current
    p.x = pointer.x
    p.y = pointer.y
    p.lx = damp(p.lx, pointer.x, 14, dt)
    p.ly = damp(p.ly, pointer.y, 14, dt)
    if (dot.current) dot.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`
    if (ring.current) ring.current.style.transform = `translate3d(${p.lx}px, ${p.ly}px, 0)`
    if (label.current) {
      label.current.style.transform = `translate3d(${p.lx}px, ${p.ly}px, 0)`
      if (mode.current.label === 'coords') label.current.textContent = `X${pad(p.x)} Y${pad(p.y)}`
    }
  }, env.finePointer)

  if (!env.finePointer) return null
  return (
    <>
      <div ref={ring} className="cursor-ring" data-state="default" aria-hidden>
        <span />
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden />
      <div ref={label} className="cursor-label" aria-hidden />
    </>
  )
}
