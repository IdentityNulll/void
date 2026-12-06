import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { gsap } from '../lib/scroll'

type Kind = 'sq' | 'sqo' | 'ci' | 'half' | 'quarter' | 'tri' | 'barh' | 'cross' | 'diag' | 'void' | 'dot' | 'ring'
type Item = { id: number; kind: Kind; tone: 'paper' | 'violet' | 'inv' }

const KINDS: Kind[] = ['sq', 'sqo', 'ci', 'half', 'quarter', 'tri', 'barh', 'cross', 'diag', 'void', 'dot', 'ring']
const COLS = 6

const seed: Item[] = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  kind: KINDS[(i * 7) % KINDS.length],
  tone: i === 4 || i === 17 ? 'violet' : i === 9 || i === 14 || i === 22 ? 'inv' : 'paper',
}))

function Glyph({ kind }: { kind: Kind }) {
  const p = { fill: 'currentColor' }
  const st = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 }
  switch (kind) {
    case 'sq': return <rect x="22" y="22" width="56" height="56" {...p} />
    case 'sqo': return <rect x="22" y="22" width="56" height="56" {...st} />
    case 'ci': return <circle cx="50" cy="50" r="30" {...p} />
    case 'ring': return <circle cx="50" cy="50" r="30" {...st} />
    case 'half': return <path d="M20 50 A30 30 0 0 1 80 50 Z" {...p} />
    case 'quarter': return <path d="M20 80 L20 20 A60 60 0 0 1 80 80 Z" {...p} />
    case 'tri': return <path d="M20 80 L80 80 L20 20 Z" {...p} />
    case 'barh': return <rect x="12" y="44" width="76" height="12" {...p} />
    case 'cross': return <path d="M50 18 V82 M18 50 H82" {...st} />
    case 'diag': return <path d="M24 88 L76 12" stroke="#6038C8" strokeWidth="2" />
    case 'dot': return <rect x="46" y="46" width="8" height="8" {...p} />
    case 'void': return null
  }
}

/**
 * FRAGMENT 03 — Index of Forms
 * Twenty-four primitives on a Swiss grid. Hovering one turns its neighbours
 * in a ripple; a click rearranges the whole index.
 */
export function IndexOfForms({ onArrange }: { onArrange?: (n: number) => void }) {
  const [items, setItems] = useState(seed)
  const glyphs = useRef<(HTMLDivElement | null)[]>([])
  const last = useRef(-1)
  const count = useRef(1)

  const ripple = (idx: number) => {
    if (idx === last.current) return
    last.current = idx
    const cx = idx % COLS
    const cy = Math.floor(idx / COLS)
    items.forEach((_, j) => {
      const d = Math.hypot((j % COLS) - cx, Math.floor(j / COLS) - cy)
      if (d > 2.3) return
      gsap.to(glyphs.current[j], { rotate: '+=90', duration: 0.9, delay: d * 0.07, ease: 'expo.out' })
    })
  }

  const rearrange = () => {
    const next = [...items]
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[next[i], next[j]] = [next[j], next[i]]
    }
    setItems(next)
    count.current++
    onArrange?.(count.current)
  }

  return (
    <div
      className="grid border-l border-t border-paper/20"
      style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
      onClick={rearrange}
      onPointerLeave={() => (last.current = -1)}
      data-cursor="hover"
      data-cursor-label="click — rearrange"
      role="img"
      aria-label="A grid of twenty-four geometric primitives"
    >
      {items.map((it, i) => (
        <motion.div
          key={it.id}
          layout
          transition={{ type: 'spring', stiffness: 220, damping: 26, mass: 0.9 }}
          className={`aspect-square border-b border-r border-paper/20 ${
            it.tone === 'inv' ? 'bg-paper text-ink' : it.tone === 'violet' ? 'text-violet' : 'text-paper'
          }`}
          onPointerEnter={() => ripple(i)}
        >
          <div ref={(el) => void (glyphs.current[i] = el)} className="h-full w-full">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <Glyph kind={it.kind} />
            </svg>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
