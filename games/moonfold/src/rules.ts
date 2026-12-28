// Each column lines up with its reflection. A dash is open water.
// s = mirror scroll, p = potion, r = portal scroll, o = portal,
// ^ = low arch, * = fallen star, D = door. # is ordinary stone.
export const levels = [
  { name: 'Mirror Lake', rows: ['###s----##D#', '--####*###--'] },
  { name: 'The Mouse Gate', rows: ['##p#^#---#D#', '-----##*^#--'] },
  { name: 'Twilight Spires', rows: ['##---*^#--D#', '-#^###-##^##'] },
  { name: 'The Hollow Sky', rows: ['###ro---o-D#', '-------#^*#-'] },
  { name: 'Inside Out', rows: ['*##--o^#--D#', '--##o--#^*#-'] },
  { name: 'The Long Way Home', rows: ['##^#--*#-#D#', '*#-#^##o-o#-'] },
]
export type Move = 'left' | 'right' | 'fold' | 'size' | 'portal'
export const moves: Move[] = ['left', 'right', 'fold', 'size', 'portal']
export const start = (level: number) => ({
  level,
  side: 0,
  x: 1,
  small: false,
  stars: 0,
  fold: level > 0,
  size: level > 1,
  portal: level > 3,
})
export type State = ReturnType<typeof start>
export const tile = (s: State) => levels[s.level].rows[s.side][s.x]
export const starBit = (s: State) => 1 << (s.side * 12 + s.x)
export function starsLeft(s: State) {
  return [...levels[s.level].rows.join('')].filter(
    (c, i) => c === '*' && !(s.stars & (1 << i)),
  ).length
}
export const won = (s: State) => tile(s) === 'D' && !starsLeft(s) && !s.small

export function move(s: State, key: Move): State | string {
  const next = { ...s }
  switch (key) {
    case 'left':
    case 'right':
      next.x += key === 'left' ? -1 : 1
      break
    case 'size':
      if (!s.size) return 'Find the violet potion first.'
      next.small = !s.small
      break
    case 'fold':
      if (!s.fold) return 'Walk to the scroll to learn Fold.'
      next.side = 1 - s.side
      break
    case 'portal': {
      if (!s.portal) return 'Find the portal scroll first.'
      if (tile(s) !== 'o') return 'Stand inside a blue portal.'
      const index = [...levels[s.level].rows.join('')].findIndex(
        (c, i) => c === 'o' && i !== 12 * s.side + s.x,
      )
      if (index < 0) return 'There is no other portal.'
      next.x = index % 12
      next.side = Math.floor(index / 12)
      break
    }
  }
  const c = tile(next)
  if (!c || c === '-')
    return key === 'fold'
      ? 'Fold where both paths have stone.'
      : 'The path ends here.'
  if (c === '^' && !next.small)
    return key === 'size'
      ? 'Leave the arch before growing.'
      : 'Shrink to fit under the arch.'
  if (c === 's') next.fold = true
  if (c === 'r') next.portal = true
  if (c === 'p') next.size = true
  if (c === '*') next.stars |= starBit(next)
  return next
}

// Search from the current position so that a hint also works after a detour.
export function hint(s: State): Move | undefined {
  const queue: [State, Move?][] = [[s]]
  const seen = new Set<string>()
  for (const [state, first] of queue) {
    if (won(state)) return first
    const id = JSON.stringify(state)
    if (seen.has(id)) continue
    seen.add(id)
    for (const key of moves) {
      const next = move(state, key)
      if (typeof next !== 'string') queue.push([next, first ?? key])
    }
  }
}
