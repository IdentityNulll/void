import { useRef } from 'react'
import { useRaf } from '../hooks/useRaf'
import { pointer } from '../lib/pointer'
import { env } from '../lib/env'
import { lerp } from '../lib/math'

const LAYERS = 16

/**
 * FRAGMENT 04 — Echo
 * One word and fifteen copies that arrive late. Each layer follows the pointer
 * at its own speed and recedes in scale, so moving fast opens a corridor.
 */
export function Echo() {
  const stage = useRef<HTMLDivElement>(null)
  const layers = useRef<(HTMLDivElement | null)[]>([])
  const pos = useRef(Array.from({ length: LAYERS }, () => ({ x: 0, y: 0 })))
  const visible = useRef(false)

  useRaf((dt, t) => {
    const el = stage.current
    if (!el) return
    const r = el.getBoundingClientRect()
    visible.current = r.bottom > 0 && r.top < window.innerHeight
    if (!visible.current) return
    const inside = pointer.x > r.left && pointer.x < r.right && pointer.y > r.top && pointer.y < r.bottom
    let tx: number
    let ty: number
    if (inside && (env.finePointer || performance.now() - pointer.lastMove < 2000)) {
      tx = pointer.x - (r.left + r.width / 2)
      ty = pointer.y - (r.top + r.height / 2)
    } else {
      tx = Math.sin(t * 0.6) * r.width * 0.22
      ty = Math.sin(t * 0.9) * Math.cos(t * 0.3) * r.height * 0.2
    }
    for (let i = 0; i < LAYERS; i++) {
      const p = pos.current[i]
      const speed = lerp(9, 1.1, i / (LAYERS - 1))
      p.x += (tx - p.x) * (1 - Math.exp(-speed * dt))
      p.y += (ty - p.y) * (1 - Math.exp(-speed * dt))
      const s = 1 - i * 0.045
      const node = layers.current[i]
      if (node) node.style.transform = `translate3d(${p.x * s}px, ${p.y * s}px, 0) scale(${s})`
    }
  })

  return (
    <div
      ref={stage}
      className="relative h-full w-full overflow-hidden"
      data-cursor="hidden"
      aria-label="The word FORM echoed sixteen times"
      role="img"
    >
      {Array.from({ length: LAYERS }, (_, i) => {
        const back = LAYERS - 1 - i // render back-to-front
        const tone = back === 0 ? 'text-paper' : back > LAYERS - 5 ? 'hollow stroke-violet' : 'hollow'
        return (
          <div
            key={back}
            ref={(n) => void (layers.current[back] = n)}
            className={`display pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap ${tone}`}
            style={{
              fontSize: 'clamp(90px, 19vw, 340px)',
              fontVariationSettings: `"wdth" ${150 - back * 5}, "wght" ${back === 0 ? 800 : 300}`,
              opacity: back === 0 ? 1 : 0.85 - back * 0.035,
              willChange: 'transform',
            }}
          >
            FORM
          </div>
        )
      })}
    </div>
  )
}
