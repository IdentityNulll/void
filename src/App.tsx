import { useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from './lib/scroll'
import { Loader } from './components/Loader'
import { Cursor } from './components/Cursor'
import { HUD } from './components/HUD'
import { IndexOverlay, Curtain } from './components/IndexOverlay'
import { Secrets } from './components/Secrets'
import { Intro } from './sections/Intro'
import { Fragments } from './sections/Fragments'
import { Distortion } from './sections/Distortion'
import { Composition } from './sections/Composition'
import { Exit } from './sections/Exit'

export default function App() {
  const [ready, setReady] = useState(false)
  const [index, setIndex] = useState(false)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    // Late font metrics change layout: re-measure every trigger once type has settled.
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [])

  const onLoaded = useCallback(() => setReady(true), [])
  const closeIndex = useCallback(() => setIndex(false), [])

  return (
    <>
      <Loader onDone={onLoaded} />
      <Cursor />
      <HUD ready={ready} onIndex={() => setIndex(true)} />
      <IndexOverlay open={index} onClose={closeIndex} />
      <Curtain />
      <Secrets />
      <div className="grain" aria-hidden />

      <main>
        <Intro ready={ready} />
        <Fragments />
        <Distortion />
        <Composition />
        <Exit />
      </main>
    </>
  )
}
