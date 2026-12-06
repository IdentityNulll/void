import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { stats } from '../lib/stats'

const WORD = 'void'

/**
 * Hidden behaviour that is not tied to one room:
 * typing "void" inverts the exhibition, and the console has a note for the curious.
 */
export function Secrets() {
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    console.log(
      '%cVOID / FORM%c\n\nYou opened the console. Of course you did.\nTry typing the first word anywhere on the page.\nThere are four things hidden in the exhibition.',
      'font: 700 28px/1 sans-serif; color: #6038c8; letter-spacing: -0.02em',
      'font: 12px/1.5 monospace; color: #a99ad8',
    )
    let buf = ''
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, [contenteditable]')) return
      buf = (buf + e.key.toLowerCase()).slice(-WORD.length)
      if (buf !== WORD) return
      buf = ''
      const on = document.documentElement.classList.toggle('inverted')
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', on ? '#f0f0ec' : '#080808')
      window.dispatchEvent(new Event('vf:theme'))
      stats.secrets.add('inverted')
      setToast(on ? 'Ground inverted. Type it again to return.' : 'Ground restored.')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(id)
  }, [toast])

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast}
          className="mono pointer-events-none fixed left-1/2 top-[var(--gutter)] z-[140] -translate-x-1/2 bg-violet px-3 py-1.5 text-[#f0f0ec]"
          initial={{ clipPath: 'inset(0 100% 0 0)' }}
          animate={{ clipPath: 'inset(0 0% 0 0)' }}
          exit={{ clipPath: 'inset(0 0 0 100%)' }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.18, 1] }}
          role="status"
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
