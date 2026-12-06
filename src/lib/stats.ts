/** The visit, measured. Read by the exit ticket. */
const KEY = 'void-form:visits'

function readVisits() {
  try {
    const n = Number(localStorage.getItem(KEY) || '0') + 1
    localStorage.setItem(KEY, String(n))
    return n
  } catch {
    return 1
  }
}

function visitorNumber() {
  try {
    const k = 'void-form:visitor'
    let v = localStorage.getItem(k)
    if (!v) {
      v = String(1000 + Math.floor(Math.random() * 8999))
      localStorage.setItem(k, v)
    }
    return v
  } catch {
    return '0000'
  }
}

export const stats = {
  start: performance.now(),
  visits: readVisits(),
  visitor: visitorNumber(),
  /** Pointer travel in CSS pixels. */
  distance: 0,
  clicks: 0,
  rooms: new Set<string>(),
  secrets: new Set<string>(),
}

/** CSS px to metres at the reference 96 dpi. */
export const pxToMetres = (px: number) => (px * 0.0254) / 96
