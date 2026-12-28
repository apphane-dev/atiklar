// Orthographic camera directions, in quarter turns. World Y points up.
export type Point = [number, number, number]
export const views = [
  [1, 1],
  [1, -1],
  [-1, -1],
  [-1, 1],
]
export const paths: Point[][] = [
  [
    [0, 0, 0],
    [0, 0, -1],
    [0, 0, -2],
  ],
  [
    [-3, 2, 0],
    [-4, 2, 0],
    [-5, 2, 0],
  ],
  [
    [-7, 1, 1],
    [-8, 1, 1],
    [-8, 1, 2],
    [-8, 1, 3],
  ],
  [
    [-7, 2, 5],
    [-7, 2, 6],
    [-7, 2, 7],
  ],
]
export const quarter = (q: number) => ((q % 4) + 4) % 4
// Remove the component along the line of sight. A whole tile projects to
// exactly one unit on either of the remaining (oblique) axes.
export function project([x, y, z]: Point, q: number) {
  const [a, b] = views[quarter(q)]
  return [x - a * y, z - b * y]
}
export function joins(q: number, i: number) {
  const [x, z] = project(paths[i].at(-1)!, q)
  const [u, v] = project(paths[i + 1][0], q)
  return Math.abs(x - u) + Math.abs(z - v) === 1
}
export function seam(q: number) {
  return [1, 2].find((i) => joins(q, i))
}

export const cup: Point = [-8, 2.1, 1]
export const moon: Point = [-9.63, 3.73, -0.63]
export function canBrew(q: number) {
  const [a, b] = project(cup, q),
    [x, z] = project(moon, q)
  return Math.hypot(a - x, b - z) < 1e-6
}

// The large and small cogs drive the hands in a 3:1 ratio.
export const handPositions = (ticks: number) => [8 + ticks, 3 * ticks]
export function aligned(ticks: number) {
  const [big, small] = handPositions(ticks)
  return (big - small) % 12 === 0
}
export type Game = {
  view: number
  clock: 'stuck' | 'inside' | 'free'
  ticks: number
  aboard: boolean
  brewed: boolean
  thread: number | undefined
  home: boolean
}
export const start = (view = 2): Game => ({
  view,
  clock: 'stuck',
  ticks: 0,
  thread: undefined,
  aboard: false,
  brewed: false,
  home: false,
})
export type Move =
  'inspect' | 'pull' | 'left' | 'right' | 'board' | 'brew' | 'stitch' | 'sail'
export function reachable(s: Game) {
  let i = 1
  while (i < 3 && (s.thread === i || joins(s.view, i))) i++
  return i
}
export function act(s: Game, key: Move): Game | string {
  if (s.home) return 'Tansy is home.'
  if (s.clock === 'inside') {
    if (key === 'left' || key === 'right')
      return { ...s, ticks: s.ticks + (key === 'right' ? 1 : -1) }
    if (key === 'pull') {
      if (!aligned(s.ticks))
        return 'The two hands pull the thread in different directions.'
      return { ...s, clock: 'free' }
    }
    return 'The clock is still tangled.'
  }
  switch (key) {
    case 'inspect':
      return s.clock === 'stuck'
        ? { ...s, clock: 'inside' }
        : 'The clock is running.'
    case 'pull':
      return 'Look inside the clock.'
    case 'left':
    case 'right':
      return { ...s, view: quarter(s.view + (key === 'right' ? 1 : -1)) }
    case 'board':
      if (s.clock !== 'free') return 'Free the clock first.'
      if (s.aboard) return 'Already aboard.'
      if (!joins(s.view, 0)) return 'Turn until the books touch the bed.'
      return { ...s, aboard: true }
    case 'brew':
      if (!s.aboard) return 'The cup is out of reach.'
      if (s.brewed) return 'The gutters are full.'
      if (!canBrew(s.view)) return 'The cup is empty. Where is the moon?'
      return { ...s, brewed: true }
    case 'stitch': {
      if (!s.aboard) return 'Climb into the bed first.'
      if (!s.brewed) return 'The gutters need moon tea.'
      const join = seam(s.view)
      if (!join) return 'Turn until two streams meet.'
      return { ...s, thread: s.thread === join ? undefined : join }
    }
    case 'sail':
      if (!s.aboard) return 'Climb into the bed first.'
      if (!s.brewed) return 'The bed needs water.'
      return { ...s, home: reachable(s) === 3 }
  }
}
export function hint(s: Game) {
  if (s.clock === 'stuck')
    return 'Tap the clock tower. See what caught the hands.'
  if (s.clock === 'inside')
    return aligned(s.ticks)
      ? 'Pull the loose thread now.'
      : 'Turn the gears until both hands point the same way.'
  if (!s.aboard)
    return joins(s.view, 0)
      ? 'The edges touch. Tap the bed to walk across.'
      : 'Turn until the end of the books touches the bed.'
  if (!s.brewed)
    return canBrew(s.view)
      ? 'The moon sits in the cup. Brew the tea.'
      : 'Turn until the moon appears to sit in the teacup.'
  if (reachable(s) === 3) return 'Both joins hold. Ring the bell to sail home.'
  if (s.thread)
    return 'Keep your stitch. Turn until the other two streams meet.'
  return seam(s.view)
    ? 'Sew this join. It will hold when the school turns.'
    : 'Find a view where two blue streams touch.'
}
