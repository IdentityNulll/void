/** Canvas colours follow the CSS ground, which flips when the visitor types "void". */
const DARK = { ink: '#080808', paper: '#f0f0ec' }
const LIGHT = { ink: '#f0f0ec', paper: '#080808' }

export const VIOLET = '#6038c8'
export const LAVENDER = '#a99ad8'

export function palette() {
  return document.documentElement.classList.contains('inverted') ? LIGHT : DARK
}
