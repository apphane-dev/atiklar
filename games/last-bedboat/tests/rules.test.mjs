import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  act,
  aligned,
  canBrew,
  handPositions,
  hint,
  joins,
  paths,
  project,
  reachable,
  start,
} from '../src/rules.ts'

function run(s, ...keys) {
  for (const key of keys) {
    s = act(s, key)
    assert.equal(typeof s, 'object', key + ' failed: ' + s)
  }
  return s
}

test('the hands move at different speeds and line up twice per revolution', () => {
  const s = run(start(), 'inspect')
  assert.equal(typeof act(s, 'pull'), 'string')
  assert.deepEqual(handPositions(0), [8, 0])
  assert.deepEqual(handPositions(1), [9, 3])
  assert.deepEqual(
    Array.from({ length: 12 }, (_, i) => i).filter(aligned),
    [4, 10],
  )
  assert.equal(run(s, 'left', 'left', 'pull').clock, 'free')
  assert.equal(run(s, 'right', 'right', 'right', 'right', 'pull').clock, 'free')
})
test('only intended edges meet, and the moon can only fit the cup in one view', () => {
  for (let q = 0; q < 4; q++) {
    const connections = []
    paths.forEach((row, i) => {
      row.forEach((p, a) => {
        const [u, v] = project(p, q)
        for (let j = i + 1; j < paths.length; j++) {
          paths[j].forEach((other, b) => {
            const [x, y] = project(other, q)
            const d = Math.abs(u - x) + Math.abs(v - y)
            assert.ok(d > 0)
            if (d === 1) {
              assert.equal(j, i + 1)
              assert.equal(a, row.length - 1)
              assert.equal(b, 0)
              assert.ok(joins(q, i))
              connections.push(i)
            }
          })
        }
      })
    })
    assert.deepEqual(connections, [[2], [1], [], [0]][q])
    assert.equal(canBrew(q), q === 2)
  }
})

const aboard = run(start(), 'inspect', 'left', 'left', 'pull', 'right', 'board')
const tea = run(aboard, 'left', 'brew')
test('the clock, bed and tea must be reached before sewing and sailing', () => {
  assert.equal(typeof act(start(3), 'board'), 'string')
  assert.equal(typeof act(start(), 'brew'), 'string')
  assert.equal(typeof act(aboard, 'brew'), 'string')
  assert.equal(typeof act(aboard, 'stitch'), 'string')
  assert.equal(typeof act(aboard, 'sail'), 'string')
  assert.equal(typeof act(tea, 'stitch'), 'string')
})
test('a failed trip keeps the stitch and both ways of joining the river win', () => {
  const near = run(tea, 'left', 'stitch')
  assert.equal(reachable(near), 2)
  assert.deepEqual(run(near, 'sail'), near)
  assert.equal(run(near, 'left', 'sail').home, true)
  const far = run(tea, 'left', 'left', 'stitch')
  assert.equal(reachable(far), 1)
  assert.deepEqual(run(far, 'sail'), far)
  assert.equal(run(far, 'right', 'sail').home, true)
  assert.deepEqual(run(near, 'left', 'stitch'), far)
  assert.deepEqual(run(far, 'stitch'), run(tea, 'left', 'left'))
})
test('every reachable position has a hint and a route to the bedroom', () => {
  const id = (s) => JSON.stringify({ ...s, ticks: ((s.ticks % 12) + 12) % 12 })
  const states = new Map(),
    edges = new Map()
  const queue = [start()]
  for (const state of queue) {
    if (states.has(id(state))) continue
    states.set(id(state), state)
    if (state.home) continue
    assert.ok(hint(state))
    const out = new Set()
    for (const key of [
      'inspect',
      'pull',
      'left',
      'right',
      'board',
      'brew',
      'sail',
      'stitch',
    ]) {
      const next = act(state, key)
      if (typeof next === 'string') continue
      out.add(id(next))
      queue.push(next)
    }
    edges.set(id(state), out)
  }
  const solved = new Set([...states.keys()].filter((k) => states.get(k).home))
  assert.ok(solved.size > 0)
  for (let n = 0; n < states.size; n++) {
    for (const [key, out] of edges)
      if ([...out].some((next) => solved.has(next))) solved.add(key)
  }
  assert.equal(solved.size, states.size)
})
