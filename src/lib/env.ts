const mq = (q: string) => typeof window !== 'undefined' && window.matchMedia(q).matches

export const env = {
  /** A real mouse or trackpad: the custom cursor and hover effects are on. */
  finePointer: mq('(hover: hover) and (pointer: fine)'),
  reducedMotion: mq('(prefers-reduced-motion: reduce)'),
  /** Capped device pixel ratio for canvases: crisp, but never 3x work on phones. */
  dpr: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1,
  narrow: mq('(max-width: 760px)'),
}
