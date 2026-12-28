import { atom, effect, ifChanged, peek, wrap } from '@reatom/core'

import type { Game, Transition } from '../game/game'
import { reatomInstance } from '../reatom/instance'
import { renderer, type Motion } from '../render'
import { connectControls } from '../ui/controls'
import { connectDialogs } from '../ui/dialogs'
import { connectAudio } from './audio'

const now = () => performance.now() / 1000

type Paused = { step: Transition; elapsed: number }

function createScene(
  root: HTMLElement,
  game: Game,
  name: string,
  paused: Paused | null,
) {
  const canvas = root.querySelector('canvas')!
  const view = renderer(canvas)
  const listeners = new AbortController()
  const { signal } = listeners
  const controls = connectControls(root, game, signal)
  const dialogs = connectDialogs(root, game, signal)
  const audio = connectAudio(game)
  canvas.addEventListener(
    'pointerdown',
    wrap((event: PointerEvent) => {
      game.point(view.column(event.clientX))
    }),
    { signal },
  )
  const resize = new ResizeObserver(view.resize)
  resize.observe(canvas)

  let motion: Motion | undefined
  let arrival: number | undefined
  const sync = effect(() => {
    ifChanged(game.transition, (step, _, first) => {
      const elapsed = first && paused?.step === step ? paused.elapsed : 0
      const start = now() - elapsed
      motion = undefined
      arrival = undefined
      if (step === 'arrival') arrival = start
      else if (step) {
        const walk = step.key === 'left' || step.key === 'right'
        motion = {
          ...step,
          start,
          duration: walk ? 0.225 : step.key === 'size' ? 0.32 : 0.45,
        }
      }
    })
  }, `${name}.sync`)

  const tick = wrap(() => {
    const t = now()
    const progress =
      arrival === undefined ? 0 : Math.min(1, (t - arrival) / 0.85)
    view.frame(game.wizard(), game.facing(), t, motion, progress)
    if (
      !game.dialog() &&
      (progress === 1 || (motion && t >= motion.start + motion.duration))
    )
      game.settle()
    frame = requestAnimationFrame(tick)
  })
  let frame = requestAnimationFrame(tick)

  return {
    dispose() {
      const start = motion?.start ?? arrival
      const snapshot =
        start === undefined
          ? null
          : { step: game.transition(), elapsed: now() - start }
      cancelAnimationFrame(frame)
      resize.disconnect()
      listeners.abort()
      sync.unsubscribe()
      controls()
      dialogs()
      audio()
      game.stop()
      return snapshot
    },
  }
}

export function reatomScene(root: HTMLElement, game: Game, name: string) {
  const paused = atom<Paused | null>(null, `${name}.paused`)
  return reatomInstance(
    () => createScene(root, game, name, peek(paused)),
    (scene) => paused.set(scene.dispose()),
    name,
  )
}
