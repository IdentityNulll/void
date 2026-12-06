import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { env } from './env'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Lenis drives the scroll; GSAP's ticker drives Lenis, so every scrubbed tween shares one clock. */
export function initScroll() {
  if (lenis || env.reducedMotion) return lenis
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

export function scrollToEl(el: HTMLElement | string, immediate = false) {
  const target = typeof el === 'string' ? document.querySelector<HTMLElement>(el) : el
  if (!target) return
  if (lenis) lenis.scrollTo(target, { immediate, force: true })
  else target.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth' })
}

export function lockScroll(locked: boolean) {
  // Always clear the native lock too: the loader can lock before Lenis exists.
  document.documentElement.style.overflow = locked && !lenis ? 'hidden' : ''
  if (locked) lenis?.stop()
  else lenis?.start()
}

export { gsap, ScrollTrigger }
