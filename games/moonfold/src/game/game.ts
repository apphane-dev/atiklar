import { action, atom, computed } from '@reatom/core'

import { reatomPressed } from '../reatom/pressed.ts'
import { withCommand } from '../reatom/command.ts'
import {
  hint,
  levels,
  move,
  starsLeft,
  start,
  tile,
  won,
  type Move,
  type State,
} from '../rules.ts'
import { instruction } from './instructions.ts'

export type Transition = { from: State; key: Move } | 'arrival' | null

export function reatomGame(name: string, saved = 0, soundOn = true) {
  const cleared = atom(
    Number.isInteger(saved) && saved >= 0 && saved <= levels.length ? saved : 0,
    `${name}.cleared`,
  )
  const state = atom(start(cleared() % levels.length), `${name}.state`)
  const wizard = computed(() => state(), `${name}.wizard`).extend((target) => ({
    chapter: computed(() => target().level, `${name}.chapter`),
    stars: computed(() => {
      const total = starsLeft(start(target().level))
      return `${total - starsLeft(target())} / ${total}`
    }, `${name}.stars`),
  }))
  const sound = atom(soundOn, `${name}.sound`)
  const chime = action((notes: number[]) => notes, `${name}.chime`)
  const note = atom('', `${name}.note`)
  const message = computed(
    () => note() || instruction(state()),
    `${name}.message`,
  )
  const dialog = atom<'chapters' | 'finish' | null>(null, `${name}.dialog`)
  const facing = atom(1, `${name}.facing`)
  const transition = atom<Transition>(null, `${name}.transition`)
  const inputs = reatomPressed<Move>(`${name}.inputs`)
  const pressed = computed(() => inputs()[0] ?? null, `${name}.pressed`)
  const held = computed(
    () => inputs().find((key) => key === 'left' || key === 'right'),
    `${name}.held`,
  )
  const queued = atom<Move | null>(null, `${name}.queued`)
  const target = atom<number | null>(null, `${name}.target`)

  const stop = action(() => {
    inputs.release()
    target.set(null)
    queued.set(null)
  }, `${name}.stop`)
  const unlocked = (level: number) =>
    Number.isInteger(level) &&
    level >= 0 &&
    level < levels.length &&
    level <= cleared()
  const load = action((level: number) => {
    if (!unlocked(level)) return
    stop()
    transition.set(null)
    facing.set(1)
    note.set('')
    state.set(start(level))
    dialog.set(null)
  }, `${name}.load`).extend(() => ({ available: unlocked }))

  const play = action((key: Move) => {
    const s = state()
    if (dialog() || won(s)) return
    if (transition()) {
      queued.set(key)
      return
    }
    const walk = key === 'left' || key === 'right'
    if (walk) facing.set(key === 'right' ? 1 : -1)
    const next = move(s, key)
    if (typeof next === 'string') {
      stop()
      note.set(
        next === 'The path ends here.' &&
          s.fold &&
          typeof move(s, 'fold') !== 'string'
          ? 'The path ends here. Try Fold.'
          : next,
      )
      chime([-14])
      return
    }
    transition.set({ from: s, key })
    state.set(next)
    note.set('')
    if (
      next.fold !== s.fold ||
      next.size !== s.size ||
      next.portal !== s.portal ||
      next.stars !== s.stars
    ) {
      chime([3, 7, 10, 15])
      stop()
    } else if (walk) chime([-24 + (s.x % 2)])
    else if (key === 'fold') chime([0, 5, 12, 17])
    else if (key === 'portal') chime([12, 0, 7, 19])
    else chime(next.small ? [12, 7, 3] : [3, 7, 12])
    if (won(next)) stop()
  }, `${name}.play`)

  function continueWalk() {
    const x = state().x
    if (target() === x) target.set(null)
    const cell = target()
    const key = queued() ?? held()
    queued.set(null)
    if (key) play(key)
    else if (cell !== null) play(cell > x ? 'right' : 'left')
  }

  const settle = action(() => {
    if (dialog() || !transition()) return
    if (transition() === 'arrival') {
      cleared.set(Math.max(cleared(), wizard.chapter() + 1))
      dialog.set('finish')
    } else if (won(state())) {
      transition.set('arrival')
      chime([0, 4, 7, 12, 16, 19])
    } else {
      transition.set(null)
      continueWalk()
    }
  }, `${name}.settle`)

  const point = action((cell: number) => {
    const s = state()
    if (dialog() || won(s)) return
    if (cell === s.x) {
      if (tile(s) === 'o') play('portal')
      else if (s.fold) play('fold')
    } else {
      target.set(cell)
      if (!transition()) continueWalk()
    }
  }, `${name}.point`)

  function movement(key: Move, label: string | (() => string), keys: string[]) {
    return action(() => {
      target.set(null)
      play(key)
    }, `${name}.${key}`).extend(
      withCommand(
        label,
        keys,
        () => key === 'left' || key === 'right' || state()[key],
      ),
      (command) => ({
        press: action((source: string | number = key) => {
          if (dialog() || won(state())) return
          if (inputs.press(source, key)) command()
        }, `${command.name}.press`),
      }),
    )
  }
  const commands = {
    left: movement('left', 'Walk left', ['KeyA', 'ArrowLeft']),
    right: movement('right', 'Walk right', ['KeyD', 'ArrowRight']),
    fold: movement('fold', 'Fold', ['Space']),
    size: movement('size', () => (state().small ? 'Grow' : 'Shrink'), ['KeyX']),
    portal: movement('portal', 'Portal', ['KeyC']),
    restart: action(() => load(wizard.chapter()), `${name}.restart`).extend(
      withCommand('Restart', ['KeyR']),
    ),
    hint: action(() => {
      stop()
      const s = state()
      const key = hint(s)
      if (!key) return
      note.set(
        {
          left: 'Take one step left.',
          right: 'Take one step right.',
          fold: 'Cast Fold here.',
          size: s.small ? 'Grow here.' : 'Shrink here.',
          portal: 'Step through the portal.',
        }[key],
      )
    }, `${name}.hint`).extend(withCommand('Hint', ['KeyH'])),
    menu: action(() => {
      stop()
      dialog.set('chapters')
    }, `${name}.menu`).extend(withCommand('Chapters', ['Escape'])),
    sound: action(() => {
      sound.set(!sound())
      chime([7, 12])
    }, `${name}.sound.toggle`).extend(withCommand('Sound', [])),
  }
  const resume = action(() => {
    if (dialog() === 'chapters') dialog.set(null)
  }, `${name}.resume`)
  const next = action(() => {
    if (dialog() === 'finish') load((wizard.chapter() + 1) % levels.length)
  }, `${name}.next`)

  return {
    wizard,
    cleared,
    dialog,
    sound,
    chime,
    message,
    facing,
    transition,
    pressed,
    commands,
    load,
    next,
    resume,
    point,
    release: inputs.release,
    stop,
    settle,
  }
}
export type Game = ReturnType<typeof reatomGame>
