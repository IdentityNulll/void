import type { ReactNode } from 'react'
import { Scramble } from './Scramble'

type Props = {
  n: string
  title: string
  medium: string
  size: string
  note: string
  live?: ReactNode
  className?: string
  tone?: 'paper' | 'ink'
}

/** A museum wall label: the curator's voice beside every exhibit. */
export function WallLabel({ n, title, medium, size, note, live, className = '', tone = 'paper' }: Props) {
  const fg = tone === 'paper' ? 'text-paper' : 'text-ink'
  return (
    <div className={`label-reveal max-w-[250px] ${fg} ${className}`}>
      <div className="mono text-lavender">
        <Scramble text={`Fragment ${n}`} />
      </div>
      <h3 className="serif mt-2 text-[26px] italic leading-[1.02]">{title}</h3>
      <div className="mono mt-1 opacity-60">2026</div>
      <div className="mt-3 h-px w-8 bg-current opacity-40" />
      <div className="mono mt-3 opacity-70">
        {medium}
        <br />
        {size}
      </div>
      <p className="serif mt-3 text-[17px] leading-[1.25] opacity-85">{note}</p>
      {live && <div className="mono mt-3">{live}</div>}
    </div>
  )
}
