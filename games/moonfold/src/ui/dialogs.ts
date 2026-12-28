import { effect, ifChanged, wrap } from '@reatom/core'

import type { Game } from '../game/game'
import { levels } from '../rules'

const stories = [
  'The scroll called it Fold. Somewhere on the other side of the lake, a light was still on at home.',
  'One sip to shrink. One more to grow. The little wizard tucked the endless bottle into a pocket.',
  'A familiar chimney appeared above the pines. Then it vanished into a ring of blue light.',
  'The wizard stepped through a ring and heard the old kitchen clock strike midnight.',
  'Through the trees came the smell of cinnamon. Just two stars stood between the wizard and home.',
  'The kettle was still warm. In the bottom of the teacup, a tiny moon shone over a forest of upside-down trees.',
]

export function connectDialogs(
  root: HTMLElement,
  game: Game,
  signal: AbortSignal,
) {
  const chapters = root.querySelector<HTMLDialogElement>('#chapters')!
  const finish = root.querySelector<HTMLDialogElement>('#finish')!
  const list = chapters.querySelector<HTMLElement>('#list')!
  const next = finish.querySelector<HTMLButtonElement>('#next')!
  const resume = wrap(() => game.resume())
  chapters
    .querySelector<HTMLButtonElement>('#resume')!
    .addEventListener('click', resume, { signal })
  chapters.addEventListener('cancel', resume, { signal })
  finish.addEventListener('cancel', (e) => e.preventDefault(), { signal })
  next.addEventListener(
    'click',
    wrap(() => game.next()),
    { signal },
  )
  list.addEventListener(
    'click',
    wrap((event: MouseEvent) => {
      const button = event.target
      if (button instanceof HTMLButtonElement && !button.disabled)
        game.load(Number(button.value))
    }),
    { signal },
  )
  const sync = effect(() => {
    ifChanged(game.dialog, (dialog) => {
      if (dialog !== 'chapters') chapters.close()
      if (dialog !== 'finish') finish.close()
      const i = game.wizard.chapter()
      if (dialog === 'chapters') {
        list.replaceChildren(
          ...levels.map((level, index) => {
            const b = document.createElement('button')
            b.value = String(index)
            b.disabled = !game.load.available(index)
            b.classList.toggle('lit', index === i)
            b.textContent =
              (index < game.cleared() ? '✦ ' : '') +
              (index + 1) +
              ' · ' +
              level.name
            return b
          }),
        )
        chapters.showModal()
      }
      if (dialog === 'finish') {
        const last = i === levels.length - 1
        finish.querySelector('#ending')!.textContent = last
          ? 'Home at last'
          : levels[i].name + ' complete'
        finish.querySelector('#story')!.textContent = stories[i]
        next.textContent = last ? 'Play again' : 'Next · ' + levels[i + 1].name
        finish.showModal()
      }
    })
  }, `${game.dialog.name}.sync`)
  return () => {
    sync.unsubscribe()
    chapters.close()
    finish.close()
  }
}
