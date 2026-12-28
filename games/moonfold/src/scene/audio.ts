import { effect, getCalls } from '@reatom/core'

import type { Game } from '../game/game'

export function connectAudio(game: Game) {
  let audio: AudioContext | undefined
  function chime(notes: number[]) {
    if (!game.sound() || !window.AudioContext) return
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    for (const [i, n] of notes.entries()) {
      const a = audio,
        osc = a.createOscillator(),
        gain = a.createGain()
      const time = a.currentTime + 0.105 * i
      osc.frequency.value = 440 * 2 ** (n / 12)
      gain.gain.setValueAtTime(0.0001, time)
      gain.gain.exponentialRampToValueAtTime(0.065, time + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.54)
      osc.connect(gain).connect(a.destination)
      osc.start(time)
      osc.stop(time + 0.55)
    }
  }

  const sync = effect(() => {
    for (const { payload } of getCalls(game.chime)) chime(payload)
  }, `${game.chime.name}.audio`)
  return () => {
    sync.unsubscribe()
    void audio?.close()
  }
}
