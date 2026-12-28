import { test } from 'node:test'
import assert from 'node:assert/strict'
import { start, levels, moves, move, won, hint, tile } from '../src/rules.ts'

for (const [i, level] of levels.entries()) {
  test(level.name + ' has a way home from every reachable state', () => {
    for (const row of level.rows) assert.equal(row.length, 12)
    assert.equal(tile(start(i)), '#')
    const seen = new Set()
    const queue = [start(i)]
    let wins = 0
    for (const s of queue) {
      if (seen.has(JSON.stringify(s))) continue
      seen.add(JSON.stringify(s))
      if (won(s)) {
        wins++
        continue
      }
      const key = hint(s)
      assert.ok(key, JSON.stringify(s))
      for (const m of moves) {
        const next = move(s, m)
        if (typeof next !== 'string') queue.push(next)
      }
    }
    assert.ok(wins)
  })
  test(level.name + ' needs each introduced power', () => {
    for (const skip of moves.slice(2, i === 0 ? 3 : i < 3 ? 4 : 5)) {
      const seen = new Set()
      const queue = [start(i)]
      for (const s of queue) {
        if (seen.has(JSON.stringify(s))) continue
        seen.add(JSON.stringify(s))
        assert.ok(!won(s), skip + ' skipped')
        for (const m of moves) {
          if (m === skip) continue
          const next = move(s, m)
          if (typeof next !== 'string') queue.push(next)
        }
      }
    }
  })
}
