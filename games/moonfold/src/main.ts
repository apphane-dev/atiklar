import './style.css'

import { effect, ifChanged } from '@reatom/core'

import { reatomGame } from './game/game'
import { reatomScene } from './scene/scene'

function read(key: string) {
  try {
    return localStorage.getItem('moonfold.' + key)
  } catch {
    return null
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem('moonfold.' + key, value)
  } catch {
    /* Private browsing can disable storage. */
  }
}

const game = reatomGame(
  'moonfold',
  Number(read('cleared')),
  read('sound') !== 'off',
)
const scene = reatomScene(document.body, game, 'moonfold.scene')
const persist = effect(() => {
  ifChanged(game.cleared, (count, _, first) => {
    if (!first) save('cleared', String(count))
  })
  ifChanged(game.sound, (enabled, _, first) => {
    if (!first) save('sound', enabled ? 'on' : 'off')
  })
}, 'moonfold.persist')

let disconnect = scene.subscribe()
function hide() {
  disconnect()
}
function show(event: PageTransitionEvent) {
  if (event.persisted) disconnect = scene.subscribe()
}
window.addEventListener('pagehide', hide)
window.addEventListener('pageshow', show)
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    window.removeEventListener('pagehide', hide)
    window.removeEventListener('pageshow', show)
    hide()
    persist.unsubscribe()
  })
