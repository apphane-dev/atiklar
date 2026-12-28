import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hint, levels, start, won } from '../src/rules.ts'

// The core storage adapter opens a process-wide channel when this API exists.
delete globalThis.BroadcastChannel
delete globalThis.localStorage
const { reatomPressed } = await import('../src/reatom/pressed.ts')
const { reatomGame } = await import('../src/game/game.ts')

test('each game owns its commands, progress and input', () => {
  const first = reatomGame('first')
  const second = reatomGame('second')
  first.commands.right.press()
  first.settle()
  assert.equal(first.commands.fold.available(), true)
  assert.equal(first.pressed(), null)
  first.settle()
  assert.equal(first.wizard().x, 3)
  first.commands.sound()
  assert.equal(first.sound(), false)
  assert.deepEqual(second.wizard(), start(0))
  assert.equal(second.commands.fold.available(), false)
  assert.equal(second.sound(), true)
  assert.equal(second.transition(), null)
})

test('queued moves wait for the animation and restart clears them', () => {
  const game = reatomGame('queue')
  game.commands.right()
  game.commands.left()
  assert.equal(game.wizard().x, 2)
  game.settle()
  assert.equal(game.wizard().x, 1)
  assert.equal(game.transition().key, 'left')
  game.commands.right()
  game.commands.restart()
  game.settle()
  assert.equal(game.transition(), null)
  assert.deepEqual(game.wizard(), start(0))
})

test('a menu stops a walk and blocks input until resume', () => {
  const game = reatomGame('pause')
  game.point(8)
  const pending = game.transition()
  game.commands.menu()
  game.settle()
  game.commands.left.press()
  assert.equal(game.transition(), pending)
  game.resume()
  game.settle()
  assert.equal(game.wizard().x, 2)
  assert.equal(game.transition(), null)
  game.point(8)
  game.settle()
  assert.equal(game.wizard().x, 3)
  assert.equal(game.transition(), null)
  game.point(3)
  assert.equal(game.wizard().side, 1)
})

test('spell commands expose unlocks and keep rule feedback', () => {
  const game = reatomGame('spells', 1)
  const { size, right } = game.commands
  size()
  assert.equal(game.message(), 'Find the violet potion first.')
  assert.equal(size.available(), false)
  right()
  game.settle()
  assert.equal(size.available(), true)
  assert.equal(size.label(), 'Shrink')
  size()
  assert.equal(size.label(), 'Grow')
})

test('chapter selection checks bounds and unlocks before resetting a run', () => {
  const game = reatomGame('chapters', 1)
  game.commands.right()
  const step = game.transition()
  for (const index of [-1, 0.5, NaN, 2, levels.length]) {
    game.load(index)
    assert.equal(game.transition(), step)
    assert.equal(game.wizard.chapter(), 1)
  }
  game.load(0)
  assert.deepEqual(game.wizard(), start(0))
  game.next()
  assert.equal(game.wizard.chapter(), 0)
  game.load(1)
  assert.deepEqual(game.wizard(), start(1))

  const replay = reatomGame('replay', levels.length)
  replay.load(levels.length)
  assert.deepEqual(replay.wizard(), start(0))
})

test('progress advances after arrival and survives replay', () => {
  const game = reatomGame('adventure')
  for (const [index] of levels.entries()) {
    assert.equal(game.wizard.chapter(), index)
    for (let steps = 0; !won(game.wizard()); steps++) {
      assert.ok(steps < 60)
      game.commands[hint(game.wizard())]()
      game.settle()
    }
    game.next()
    assert.equal(game.wizard.chapter(), index)
    assert.equal(game.transition(), 'arrival')
    assert.equal(game.cleared(), index)
    game.settle()
    assert.equal(game.dialog(), 'finish')
    assert.equal(game.cleared(), index + 1)
    game.next()
  }
  assert.deepEqual(game.wizard(), start(0))
  assert.equal(game.cleared(), levels.length)
})

test('releasing a spell keeps a held direction through the fold', () => {
  const game = reatomGame('overlap', 4)
  game.commands.right.press('ArrowRight')
  game.commands.fold.press('Space')
  game.release('Space')
  assert.equal(game.pressed(), 'right')
  game.settle()
  assert.equal(game.transition().key, 'fold')
  game.settle()
  assert.equal(game.transition().key, 'right')
  game.release('ArrowRight')
  game.settle()
  assert.equal(game.transition(), null)
})

test('keyboard and pointer holds release independently and stop clears all', () => {
  const game = reatomGame('sources')
  game.commands.right.press('KeyD')
  game.commands.right.press(1)
  game.release('ArrowRight')
  game.release(1)
  assert.equal(game.pressed(), 'right')
  game.stop()
  assert.equal(game.pressed(), null)
  game.settle()
  assert.equal(game.wizard().x, 2)
})

test('presses keep their order and ignore repeat events from the same source', () => {
  const inputs = reatomPressed('inputs')
  assert.equal(inputs.press('KeyD', 'right'), true)
  inputs.press(7, 'left')
  assert.equal(inputs.press('KeyD', 'right'), false)
  assert.deepEqual(inputs(), ['left', 'right'])
  inputs.press('ArrowRight', 'right')
  inputs.release('KeyD')
  assert.deepEqual(inputs(), ['right', 'left'])
  inputs.release()
  assert.deepEqual(inputs(), [])
})
