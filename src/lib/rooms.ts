export type Room = { id: string; num: string; name: string; note: string }

export const ROOMS: Room[] = [
  { id: 'antechamber', num: '00', name: 'Antechamber', note: 'Two words, one quantity of mass' },
  { id: 'fragments', num: 'I', name: 'Fragments', note: 'Five exhibits, hung at different heights' },
  { id: 'distortion', num: 'II', name: 'Distortion', note: 'A field that bends where you look' },
  { id: 'composition', num: 'III', name: 'Composition', note: 'Notes on the weight of nothing' },
  { id: 'exit', num: 'IV', name: 'Exit', note: 'The lights are going out' },
]

/** Masked transition to a room, played by <Curtain />. */
export const navigate = (id: string) => window.dispatchEvent(new CustomEvent('vf:navigate', { detail: id }))
