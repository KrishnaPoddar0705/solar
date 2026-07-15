import { createTimeline, stagger } from 'animejs'
import { setState } from '../sequence/store'

// One-shot boot: chrome rules sweep → wordmark types in → the poster frame
// brightens from black → readout → scroll hint. Scroll stays locked until
// bootDone AND the loader's initial batch is cached (App wires the gate).
export function runBoot(onDone: () => void): void {
  document.fonts.ready.then(() => {
    const tl = createTimeline({
      defaults: { ease: 'outExpo' },
      onComplete: () => {
        setState({ bootDone: true })
        setTimeout(onDone, 0) // build master timeline OUTSIDE the engine tick
      },
    })
    tl.add('.boot-rule', { scaleX: [0, 1], duration: 700, delay: stagger(90) }, 0)
    tl.add(
      '.wordmark-char',
      { opacity: [0, 1], duration: 20, delay: stagger(38), ease: 'linear' },
      250,
    )
    tl.add('.stage-veil', { opacity: [1, 0], duration: 1400 }, 500)
    tl.add('.boot-meta', { opacity: [0, 1], translateY: [8, 0], duration: 600, delay: stagger(80) }, 700)
    tl.add('.scroll-hint', { opacity: [0, 1], duration: 500 }, 1500)
  })
}
