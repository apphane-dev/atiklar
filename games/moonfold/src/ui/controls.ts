import { effect, ifChanged, wrap } from '@reatom/core'

import type { Game } from '../game/game'
import { icon } from '../icons'
import { levels, moves } from '../rules'

export function connectControls(
  root: HTMLElement,
  game: Game,
  signal: AbortSignal,
) {
  const button = (id: string) =>
    root.querySelector<HTMLButtonElement>('#' + id)!
  for (const node of root.querySelectorAll<HTMLElement>('[data-icon]'))
    node.innerHTML = icon(node.dataset.icon!)

  const keys = new Map<string, Game['commands'][keyof Game['commands']]>()
  for (const [id, command] of Object.entries(game.commands)) {
    const node = button(id)
    for (const key of command.keys) keys.set(key, command)
    if ('press' in command) {
      node.addEventListener(
        'pointerdown',
        wrap((event: PointerEvent) => {
          if (event.button !== 0) return
          node.setPointerCapture(event.pointerId)
          command.press(event.pointerId)
        }),
        { signal },
      )
      node.addEventListener(
        'lostpointercapture',
        wrap((event: PointerEvent) => game.release(event.pointerId)),
        { signal },
      )
    }
    node.addEventListener(
      'click',
      wrap((event: MouseEvent) => {
        if (!('press' in command) || event.detail === 0) command()
      }),
      { signal },
    )
  }
  window.addEventListener(
    'keydown',
    wrap((event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey || game.dialog())
        return
      const command = keys.get(event.code)
      if (!command) return
      event.preventDefault()
      if (event.repeat) return
      if ('press' in command) command.press(event.code)
      else command()
    }),
    { signal },
  )
  window.addEventListener(
    'keyup',
    wrap((event: KeyboardEvent) => {
      const command = keys.get(event.code)
      if (command && 'press' in command) game.release(event.code)
    }),
    { signal },
  )
  window.addEventListener(
    'blur',
    wrap(() => game.stop()),
    { signal },
  )

  const hud = effect(() => {
    ifChanged(game.wizard.chapter, (i) => {
      root.querySelector('#chapter')!.textContent =
        '0' + (i + 1) + ' · ' + levels[i].name
    })
    ifChanged(
      game.message,
      (text) => (root.querySelector('#message')!.textContent = text),
    )
    ifChanged(
      game.wizard.stars,
      (count) => (root.querySelector('#count')!.textContent = count),
    )
    ifChanged(game.pressed, (pressed) => {
      for (const key of moves)
        button(key).classList.toggle('pressed', key === pressed)
    })
    ifChanged(game.sound, (enabled) => {
      button('sound').innerHTML = icon(enabled ? 'sound' : 'mute')
      button('sound').setAttribute('aria-pressed', String(enabled))
    })
    for (const [id, command] of Object.entries(game.commands)) {
      ifChanged(command.label, (label) => {
        const node = button(id)
        const key = command.shortcut
        const text = node.querySelector('[data-label]')
        if (text) {
          text.textContent = label
          node.querySelector('kbd')!.textContent = key
        } else {
          node.setAttribute('aria-label', label)
          node.title = key ? `${label} (${key})` : label
        }
      })
      ifChanged(command.available, (available) => {
        if (id === 'size' || id === 'portal') button(id).hidden = !available
        else button(id).disabled = !available
      })
    }
  }, `${game.wizard.name}.hud`)
  return () => hud.unsubscribe()
}
