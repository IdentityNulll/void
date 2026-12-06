import { useRef, type ReactNode, type HTMLAttributes } from 'react'
import { gsap } from '../lib/scroll'
import { env } from '../lib/env'

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
  /** 0..1, how far the element follows the pointer. */
  strength?: number
  /** Inner content moves further than the hit area: a sense of depth. */
  inner?: number
}

/** The element leans toward the pointer while it is near, then springs back. */
export function Magnetic({ children, strength = 0.35, inner = 0.18, className, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  const move = (e: React.PointerEvent) => {
    if (!env.finePointer || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = e.clientX - (r.left + r.width / 2)
    const y = e.clientY - (r.top + r.height / 2)
    gsap.to(ref.current, { x: x * strength, y: y * strength, duration: 0.6, ease: 'power3.out' })
    gsap.to(innerRef.current, { x: x * inner, y: y * inner, duration: 0.6, ease: 'power3.out' })
  }
  const leave = () => {
    gsap.to([ref.current, innerRef.current], { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.35)' })
  }

  return (
    <div ref={ref} className={className} onPointerMove={move} onPointerLeave={leave} {...rest}>
      <div ref={innerRef}>{children}</div>
    </div>
  )
}
