import { useEffect, useRef, useState } from 'react'
import { CHAPTERS } from './data/manifest'
import { startLoading } from './sequence/loader'
import { buildTimeline } from './sequence/engine'
import { useUI } from './sequence/store'
import { runBoot } from './anim/boot'
import { Stage } from './components/Stage'
import { Scene3D } from './three/Scene3D'
import { Callouts } from './components/Callouts'
import { ChapterOverlay } from './components/ChapterOverlay'
import { Rail } from './components/Rail'
import { Header, Hud, ScrollHint } from './components/Chrome'
import { Records } from './components/Records'
import { ValueChain } from './components/ValueChain'
import { Closing } from './components/Closing'
import { Reduced } from './components/Reduced'

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches

let started = false // module guard — boot and loader run exactly once

function Experience() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [pastStage, setPastStage] = useState(false)
  const { bootDone, ready, docked, render } = useUI()

  useEffect(() => {
    if (started) return
    started = true
    document.body.classList.add('locked')
    startLoading()
    runBoot(() => {
      if (trackRef.current) buildTimeline(trackRef.current)
    })
  }, [])

  // unlock scroll once boot has played AND the initial frame batch is cached
  useEffect(() => {
    if (bootDone && ready && !docked) document.body.classList.remove('locked')
  }, [bootDone, ready, docked])

  // fade the narrative chrome once the user scrolls past the sequence track
  useEffect(() => {
    const onScroll = () => {
      const track = trackRef.current
      if (!track) return
      const range = track.offsetHeight - window.innerHeight
      setPastStage(window.scrollY > range - 8)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {render === 'photo' ? <Stage /> : <Scene3D />}
      <div
        className="transition-opacity duration-500"
        style={{ opacity: pastStage ? 0 : 1, pointerEvents: pastStage ? 'none' : undefined }}
      >
        <Callouts />
        <ChapterOverlay />
        <Rail />
        <Hud />
        <ScrollHint />
      </div>
      <Header />
      {/* invisible narrative track — its height IS the deconstruction */}
      <div ref={trackRef} style={{ height: `${(CHAPTERS.length + 1) * 100}vh` }} aria-hidden="true" />
      <Records />
      <ValueChain />
      <Closing />
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
    </>
  )
}

export default function App() {
  return REDUCED ? <Reduced /> : <Experience />
}
