/**
 * Hand-placed pixel art for Moonfold. Every sprite is anchored at its bottom
 * center and only paints whole-pixel rectangles, so it stays crisp at any
 * integer scale. `t` is always in seconds.
 */
type Ctx = CanvasRenderingContext2D
type Palette = Record<string, string>
type Shade = (x: number, y: number) => string | null

const INK = '#170f30'

/** Paints a rectangle in sprite space: x from the center, y up is negative. */
type Dot = (x: number, y: number, w: number, h: number, color: string) => void

/** Runs `draw` with the origin at (x, y), mirrored around the center column. */
function sprite(
  ctx: Ctx,
  x: number,
  y: number,
  facing: number,
  draw: (dot: Dot) => void,
) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  draw((dx, dy, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(facing < 0 ? 1 - dx - w : dx, dy, w, h)
  })
  ctx.restore()
}

/** Shades a region pixel by pixel, merging equal neighbours into runs. */
function shade(
  dot: Dot,
  left: number,
  top: number,
  w: number,
  h: number,
  color: Shade,
) {
  for (let y = top; y < top + h; y++) {
    let start = left
    let last: string | null = null
    for (let x = left; x <= left + w; x++) {
      const next = x < left + w ? color(x, y) : null
      if (next === last) continue
      if (last) dot(start, y, x - start, 1, last)
      start = x
      last = next
    }
  }
}

/** Paints rows of palette keys; unknown keys are transparent. */
function art(
  dot: Dot,
  rows: readonly string[],
  left: number,
  top: number,
  palette: Palette,
) {
  shade(dot, left, top, rows[0]?.length ?? 0, rows.length, (x, y) => {
    return palette[rows[y - top]?.[x - left] ?? '.'] ?? null
  })
}

/** Stable per-pixel noise in 0..1 for stone and plaster texture. */
function grain(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

const wave = (t: number, speed: number, phase = 0) =>
  Math.sin(t * speed + phase)

const checker = (x: number, y: number) => ((x + y) & 1) * 0.5

// ---------------------------------------------------------------- wizard

const WIZARD: Palette = {
  o: INK,
  m: '#351a70',
  p: '#51299c',
  v: '#7440d2',
  V: '#9a67f2',
  L: '#cfabff',
  d: '#b96a2c',
  g: '#ffc345',
  G: '#fff1a6',
  k: '#1c1236',
  K: '#38235c',
  x: '#9c2340',
  r: '#e5442f',
  R: '#ff8148',
  c: '#231c61',
  b: '#373092',
  B: '#5550c4',
  s: '#4b2526',
  t: '#8c4c2b',
  T: '#ca8444',
}

const HAT = [
  '........oooooo.............',
  '......oovvVVVvoo...........',
  '.....ovvVVLLVVVvoo.........',
  '........oopvvVLLVvo........',
  '...........opvvVLVvo.......',
  '............opvvVLVvo......',
  '............oppvvVLVvo.....',
  '...........omppvvVVLVo.....',
  '...........omppvvvVLVvo....',
  '..........omppvvGvVVLvo....',
  '..........omppvvGvvVLVvo...',
  '.........omppvgGGGgvVLvo...',
  '.........omppvvGGGvvVVvo...',
  '........ommppvvgvgvvVVvvo..',
  '........odddggggGGGGGgggo..',
  '...ooooooxddddggggggggddooo',
  '.oopvvvvvvvVVVVVLLLLLVVVvvo',
  'oompppvvvvvvvvvvvVVVVVvvvpo',
  '.ooommmmppppppppppppppmmoo.',
]

const HAT_TIP = [
  '....opvo',
  '...opvpo',
  '...opvo.',
  '..oogoo.',
  '..ogGgo.',
  '..oogdo.',
  '....o...',
]

const HEAD = [
  '....ooommmkkkkkkkkkkmmoo...',
  '......okkkkkkkkkkkkkkko....',
  '......okkkkkkkkkkkkkkko....',
  '......okKkkkkkkkkkkkkKo....',
  '......oxKkkkkkkkkkkkKro....',
  '.....oxrrRRRRRRRRRRRRrxo...',
  '.....oxxrrrrrRRgRRrrrrxo...',
]

const ROBE = [
  '......ocxxxxxrrrrxxxxbo....',
  '......occbbbbbBBBBbbBBo....',
  '.....occbbbbbbBBBBBbbBBo...',
  '.....occbcbbbbbBBBBbcbBo...',
  '.....odddggggggGGGGggggo...',
]

const BOOT = ['.ottto.', '.ottTo.', 'osstTTo', 'ooooooo']

const STAR = [
  '...G...',
  '...G...',
  '.dgGGg.',
  'ggGGGGG',
  '.dgGGg.',
  '..g.g..',
  '.d...d.',
]

export function wizard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  facing: number,
  walking: boolean,
): void {
  sprite(ctx, x, y, facing, (dot) => {
    const step = t * 10
    const bob = walking
      ? Math.round(Math.abs(Math.sin(step)) * -1.4) + 1
      : wave(t, 2.4) > 0.1
        ? 1
        : 0

    // Scarf tail: three-tone ribbon whose wave grows toward the free end.
    const length = walking ? 17 : 13
    const flutter = walking ? 11 : 3.2
    for (let i = length; i >= 0; i--) {
      const loose = i / length
      const sway = wave(t, flutter, -i * 0.48) * loose * (walking ? 2.6 : 1.8)
      const drop = walking ? loose * -2 : loose * loose * 5
      const top = Math.min(-5, Math.round(-9 + bob + sway + drop))
      const left = -8 - i
      const gold = i === length - 3 || i === length - 4
      dot(left, top - 1, 1, 6, INK)
      dot(left, top, 1, 1, gold ? '#fff1a6' : '#ff8148')
      dot(left, top + 1, 1, 2, gold ? '#ffc345' : '#e5442f')
      dot(left, top + 3, 1, 1, gold ? '#b96a2c' : '#9c2340')
      if (i === length) {
        dot(left - 1, top, 1, 1, '#ffc345')
        dot(left - 1, top + 2, 1, 1, '#ffc345')
        dot(left - 2, top + 3, 2, 1, '#b96a2c')
      }
    }

    // Boots go under the hem, the far one darker.
    for (const near of [false, true]) {
      const phase = step + (near ? 0 : Math.PI)
      const stride = walking ? Math.round(Math.cos(phase) * 3) : 0
      const lift = walking ? Math.round(Math.max(0, Math.sin(phase)) * 2) : 0
      art(dot, BOOT, (near ? 0 : -7) + stride, -4 - lift, {
        ...WIZARD,
        ...(near ? {} : { T: '#8c4c2b', t: '#6b3727' }),
      })
    }

    art(dot, ROBE, -13, -8, WIZARD)

    // Wand and mitten sleeve, held just ahead of the brim.
    const lift = bob + (walking ? 0 : Math.round(wave(t, 1.7) * 0.7))
    for (let i = 0; i < 7; i++) {
      dot(9 + i, -5 + lift - i, 2, 2, INK)
      dot(9 + i, -5 + lift - i, 1, 1, i % 3 === 1 ? '#ffc345' : '#ca8444')
    }
    dot(5, -7 + bob, 6, 5, INK)
    dot(5, -6 + bob, 4, 3, '#5550c4')
    dot(5, -4 + bob, 4, 1, '#373092')
    dot(8, -6 + bob, 1, 3, '#ffc345')
    dot(9, -6 + lift, 2, 3, '#ffbd91')
    dot(9, -4 + lift, 2, 1, '#cf7560')

    art(dot, HEAD, -13, -14 + bob, WIZARD)

    // Luminous eyes, looking ahead.
    const blink = t % 3.7 > 3.56
    for (const eye of [0, 6]) {
      if (blink) dot(eye, -11 + bob, 2, 1, '#4bbfd0')
      else {
        dot(eye - 1, -13 + bob, 4, 4, '#253b67')
        dot(eye, -13 + bob, 2, 4, '#72efff')
        dot(eye, -13 + bob, 2, 2, '#f1ffff')
      }
    }

    // The hat settles a beat after the body; its tip swings on its own.
    const hat = -32 + bob
    const swing =
      wave(t, walking ? 10 : 1.9, walking ? -1.2 : -0.9) > 0.2 ? 1 : 0
    dot(-9, hat + 3, 3, 1, '#51299c')
    dot(-10, hat + 3, 1, 1, INK)
    art(dot, HAT_TIP, -13, hat + 3 + swing, WIZARD)
    art(dot, HAT, -13, hat, WIZARD)

    // Wand star with an alternating four-point flare.
    const starY = -17 + lift
    const flare = Math.floor(t * 5) % 4
    if (flare === 1) {
      dot(16, starY - 1, 1, 9, '#ffc345')
      dot(12, starY + 3, 9, 1, '#ffc345')
    }
    art(dot, STAR, 13, starY, WIZARD)
    dot(16, starY + 3, 1, 1, '#ffffff')
    if (flare === 3) {
      dot(13, starY, 1, 1, '#fff1a6')
      dot(19, starY, 1, 1, '#fff1a6')
    }
  })
}

// --------------------------------------------------------------- pickups

const POTION = [
  '.....ooooo.....',
  '.....oTtso.....',
  '....ooTtsoo....',
  '....oWaaaAo....',
  '.....oWnAo.....',
  '....odgGgdo....',
  '.....oWnAo.....',
  '...ooWnnnAoo...',
  '..oWWnnnnnaAo..',
  '.oWnnnnnnnnnAo.',
  '.oWqqqqqqqqqAo.',
  'oWqqqqqqqqqqpAo',
  'oWqqqqqqqqqppAo',
  'oaqqqqqqqqpppAo',
  'oaqqqqqqqppppAo',
  '.oaqqqqpppppAo.',
  '..oAAppppAAAo..',
  '...ooooooooo...',
]

export function potion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
): void {
  sprite(ctx, x, y, 1, (dot) => {
    const top = -20 + Math.round(wave(t, 2.2))
    art(dot, POTION, -7, top, {
      ...WIZARD,
      W: '#e9ffff',
      a: '#7ce9ef',
      A: '#2b91b5',
      n: '#24346c',
      q: '#d63fc6',
      p: '#8b2bb4',
    })
    // Sloshing surface.
    for (let i = -4; i <= 4; i++) {
      const slosh = wave(t, 3.4, i * 0.7) > 0.25 ? 0 : 1
      dot(i, top + 9 + slosh, 1, 1, '#ff9fe6')
      if (!slosh) dot(i, top + 10, 1, 1, '#ee62d2')
    }
    // A big glint and its small twin bob in opposition: grow and shrink.
    const pulse = wave(t, 4.4) > 0 ? 0 : 1
    const aqua = pulse ? '#7ff5f0' : '#e2fffb'
    dot(-4, top + 11, 5, 5, '#8b2bb4')
    dot(1, top + 11, 4, 4, '#6f2399')
    dot(-2, top + 10 + pulse, 1, 5, aqua)
    dot(-3, top + 11 + pulse, 3, 1, aqua)
    dot(-4, top + 12 + pulse, 5, 1, aqua)
    dot(3, top + 12 - pulse, 1, 3, '#7ff5f0')
    dot(2, top + 13 - pulse, 3, 1, '#7ff5f0')
    // Bubble climbing the neck, and glass glints.
    dot(0, top + 8 - (Math.floor(t * 4) % 5), 1, 1, '#ff9fe6')
    dot(-5, top + 10, 1, 2, '#ffffff')
  })
}

const SCROLL = [
  '..ooooooooooo..',
  'ooHHHHHHHHHPPoo',
  'gdHPPPPPPPPPDdg',
  'gdPPDDDDDDDDDdg',
  'ooooooooooooooo',
  '..oDDDDDDDDDo..',
  '..oHPPPPPPPDo..',
  '..oHPPPPPPPDo..',
  '..oHPPPPPPPDo..',
  '..oHPPPPPPPDo..',
  '..oHPPPPPPPDo..',
  '..oHPPPPPPPDo..',
  '..oPPPPPPPDDo..',
  'ooooooooooooooo',
  'gdHHHHHHHHPPPdg',
  'gdPPPPPPPPPDDdg',
  'ooPDDDDDDDDDDoo',
  '..ooooooooooo..',
]

export function scroll(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
): void {
  sprite(ctx, x, y, 1, (dot) => {
    const top = -20 + Math.round(wave(t, 2, 1))
    art(dot, SCROLL, -7, top, {
      o: '#2b1836',
      H: '#fff4cd',
      P: '#efd097',
      D: '#bd8660',
      g: '#ffc345',
      d: '#a95a2c',
    })
    // Moon rune, with ink that lights up from cyan to white.
    const glow = wave(t, 3) > 0.4
    const rune = glow ? '#28c5cf' : '#168a9e'
    dot(-1, top + 6, 3, 1, rune)
    dot(-2, top + 7, 2, 4, rune)
    dot(-1, top + 10, 3, 2, rune)
    dot(2, top + 10, 1, 1, rune)
    dot(2, top + 8, 1, 1, glow ? '#ff8148' : '#c23d49')
    dot(-2, top + 8, 1, 2, glow ? '#c8ffff' : '#28c5cf')
    // Violet ribbon and wax seal on the lower roll.
    dot(3, top + 13, 2, 5, '#7440d2')
    dot(3, top + 13, 1, 4, '#9a67f2')
    dot(2, top + 14, 4, 3, '#9c2340')
    dot(3, top + 14, 2, 2, '#e5442f')
    dot(3, top + 14, 1, 1, '#ffb27a')
    // Gleam sliding over the top roll.
    const gleam = Math.floor(t * 9) % 26
    if (gleam < 9) dot(-5 + gleam, top + 1, 2, 1, '#ffffff')
  })
}

// ------------------------------------------------------------------ door

const LEAF_DARK = '#175650'
const LEAF = '#2b9271'
const LEAF_LIGHT = '#73d69a'

function leaf(dot: Dot, x: number, y: number, flip = false) {
  dot(x, y, 3, 2, LEAF_DARK)
  dot(x + (flip ? 1 : 0), y - 1, 2, 2, LEAF)
  dot(x + (flip ? 2 : 0), y - 1, 1, 1, LEAF_LIGHT)
}

const GLOW = ['#fffbd8', '#ffeb9b', '#ffd05a', '#f9a63d', '#d97035']

const CLOSED = ['#735082', '#543667', '#452c60', '#321f4e', '#1b153c']

export function door(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  open = true,
): void {
  sprite(ctx, x, y, 1, (dot) => {
    const spring = -33
    shade(dot, -18, -51, 36, 51, (px, py) => {
      const cx = px + 0.5
      const cy = py + 0.5
      const arch = cy < spring
      const radius = arch ? Math.hypot(cx, cy - spring) : Math.abs(cx)
      if (radius > 18) return null

      if (radius < 11) {
        // Quantized, dithered light with slow rising bands.
        const depth = Math.hypot(cx / 10, (cy + 17) / 25)
        const ripple = Math.sin(cy * 0.45 + t * 2.4 + Math.sin(cx * 0.5)) * 0.35
        const band = Math.floor(depth * 3.4 + ripple + checker(px, py))
        return (open ? GLOW : CLOSED)[Math.max(0, Math.min(4, band))] ?? null
      }
      if (radius < 12) return '#7b3a35'
      if (radius < 13) return cx < 0 ? '#ffe08a' : '#e09a42'
      if (radius > 17) return INK

      // Carved blocks: wedges around the arch, courses down the posts.
      const along = arch
        ? (Math.atan2(cy - spring, cx) + Math.PI) * 15
        : cy - spring
      const seam = arch ? along % 7.85 < 1 : (py - spring) % 8 === 0
      if (seam) return '#2a2a55'
      const block = Math.floor(along / (arch ? 7.85 : 8))
      const light =
        (cx < 0 === radius > 14.5 ? 0.55 : 0.2) +
        grain(block, cx < 0 ? 1 : 2) * 0.25 +
        grain(px, py) * 0.25
      return light > 0.78
        ? '#a3aed0'
        : light > 0.55
          ? '#7884b0'
          : light > 0.36
            ? '#56608f'
            : '#40466f'
    })

    // Plinths and worn threshold.
    for (const left of [-18, 11]) {
      dot(left, -7, 7, 7, INK)
      dot(left + 1, -6, 5, 5, '#56608f')
      dot(left + 1, -6, 5, 1, '#a3aed0')
      dot(left + 1, -2, 5, 1, '#40466f')
    }
    dot(-11, -2, 22, 2, '#a95a2c')
    dot(-11, -2, 22, 1, '#fff1a6')

    // Keystone with a gold crescent.
    dot(-5, -51, 10, 10, INK)
    dot(-4, -50, 8, 8, '#56608f')
    dot(-4, -50, 8, 1, '#c3cce5')
    dot(-4, -49, 1, 6, '#7884b0')
    dot(-1, -49, 3, 1, '#ffc345')
    dot(-2, -48, 2, 4, '#ffe08a')
    dot(-1, -44, 3, 1, '#ffc345')
    dot(1, -47, 1, 1, wave(t, 3) > 0 ? '#ffffff' : '#ffc345')

    // Small runes on the posts light up in turn.
    for (let i = 0; i < 4; i++) {
      const lit = Math.floor(t * 2) % 4 === i
      const left = i % 2 ? 14 : -16
      const top = i < 2 ? -29 : -21
      dot(left, top, 1, 4, lit ? '#fff1a6' : '#d18a3d')
      dot(left + 1, top + (i % 2), 1, 1, lit ? '#ffc345' : '#a95a2c')
      dot(left + 1, top + 2, 1, 1, lit ? '#ffc345' : '#a95a2c')
    }

    // Motes drifting up inside the arch.
    for (let i = 0; i < 6; i++) {
      const rise = (t * (5 + (i % 3) * 2) + i * 9) % 33
      const drift = Math.round(wave(t, 1.6, i * 2))
      dot(
        -8 + i * 3 + drift,
        Math.round(-4 - rise),
        1,
        i % 2 ? 2 : 1,
        '#ffffff',
      )
    }

    // Ivy over the left shoulder.
    leaf(dot, -14, -46, true)
    leaf(dot, -17, -41)
    leaf(dot, -15, -38, true)
    leaf(dot, -18, -34)
    leaf(dot, -16, -13, true)
    leaf(dot, -18, -9)
    leaf(dot, 14, -11, true)
    leaf(dot, 12, -8)
  })
}

// --------------------------------------------------------------- cottage

function windowPane(dot: Dot, cx: number, cy: number, r: number, t: number) {
  const flicker = wave(t, 5, cx) + wave(t, 7.3, cy) > 0.9 ? 0.3 : 0
  shade(dot, cx - r - 2, cy - r - 2, r * 2 + 5, r * 2 + 5, (px, py) => {
    const d = Math.hypot(px - cx, py - cy)
    if (d > r + 2.2) return null
    if (d > r + 1.2) return INK
    if (d > r + 0.2) return py < cy ? '#c98546' : '#7a4030'
    if (px === cx || py === cy) return '#7a4030'
    const heat = Math.hypot(px - cx, py - cy - 2) / r - flicker
    return heat < 0.55 ? '#fff1a6' : heat < 1 ? '#ffc857' : '#f28f3b'
  })
}

export function cottage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
): void {
  sprite(ctx, x, y, 1, (dot) => {
    // Smoke: rounded puffs that swell as they leave the pot.
    for (let i = 0; i < 4; i++) {
      const age = (t * 0.28 + i / 4) % 1
      const size = 2 + Math.round(Math.sin(age * Math.PI) * 4)
      const left = Math.round(23 + age * 9 + wave(t, 1.3, i * 2))
      const top = Math.round(-66 - age * 17)
      const tone = age > 0.65 ? '#4d5384' : '#7b82b2'
      dot(left, top + 1, size, Math.max(1, size - 2), tone)
      dot(left + 1, top, Math.max(1, size - 2), size, tone)
      dot(left + 1, top + 1, 1, 1, age > 0.65 ? '#6b72a3' : '#b2b8d8')
    }

    // Crooked brick chimney.
    dot(19, -64, 10, 30, INK)
    shade(dot, 20, -61, 8, 27, (px, py) => {
      const row = Math.floor(py / 3)
      if (py % 3 === 0 || (px + (row & 1) * 2) % 4 === 0) return '#4a2a4e'
      return px < 23 ? '#bd6656' : '#8a4351'
    })
    dot(18, -65, 12, 4, INK)
    dot(19, -64, 10, 2, '#8f99c0')
    dot(19, -64, 5, 1, '#c3cce5')

    // Plaster walls with timber and a fieldstone footing.
    shade(dot, -34, -36, 68, 36, (px, py) => {
      const edge = px < 0 ? -px - 1 : px
      if (edge > 32) return INK
      if (py > -9) {
        const row = Math.floor((py + 9) / 4)
        if ((py + 9) % 4 === 0 || (px + 70 + (row & 1) * 4) % 8 === 0)
          return '#2a2a55'
        const tone = grain(Math.floor((px + 70 + (row & 1) * 4) / 8), row)
        if ((py + 9) % 4 === 1) return tone > 0.5 ? '#a3aed0' : '#8892bb'
        return tone > 0.5 ? '#6d78a6' : '#56608f'
      }
      if (py < -27) return '#6b3f58'
      if (edge > 29 || edge === 11 || edge === 12)
        return px < 0 ? '#8f4f37' : '#6b3630'
      if (py > -11) return '#8f4f37'
      const warm =
        Math.hypot((edge - 21) / 9, (py + 19) / 9) + grain(px, py) * 0.3
      return warm < 1.15 ? '#ffdf9f' : px < 0 ? '#e6b987' : '#cc9877'
    })

    // Hat-shaped roof: a wide curled brim and scalloped shingles.
    shade(dot, -43, -76, 86, 47, (px, py) => {
      const f = (py + 76) / 46
      const half = 2.5 + 40.5 * Math.pow(f, 1.45)
      const bend = -Math.pow(1 - f, 2) * 9 + Math.sin(f * 6) * 1.5 * (1 - f)
      const local = px + 0.5 - bend
      const side = Math.abs(local)
      const sag = Math.round(Math.pow(Math.abs(px + 0.5) / 43, 2) * 2)
      if (side > half || py > -32 + sag) return null
      if (side > half - 1.2 || py === -32 + sag) return INK
      if (py > -35 + sag) return px < 6 ? '#ffc345' : '#b96a2c'
      if (py === -35 + sag) return '#351a70'

      const row = Math.floor((py + 76) / 5)
      const line = (py + 76) % 5
      const cell = (((Math.floor(local) + (row & 1) * 3) % 6) + 6) % 6
      const scallop = line === 4 || (line === 3 && (cell === 0 || cell === 5))
      if (scallop) return '#30195f'
      const tile = grain(Math.floor((local + (row & 1) * 3) / 6), row)
      const light = 0.62 - (local / half) * 0.42 + (tile - 0.5) * 0.35
      if (line === 0 && light > 0.55) return '#cfabff'
      return light > 0.78
        ? '#9a67f2'
        : light > 0.48
          ? '#7440d2'
          : light > 0.26
            ? '#5b30b0'
            : '#432286'
    })

    // Gold star finial.
    art(dot, STAR, -14, -79, WIZARD)
    if (wave(t, 3.1) > 0.6) dot(-11, -76, 1, 1, '#ffffff')

    windowPane(dot, 0, -49, 5, t)
    windowPane(dot, -21, -20, 5, t + 2)
    windowPane(dot, 21, -20, 5, t + 4)

    // Flower boxes.
    for (const left of [-27, 15]) {
      dot(left, -13, 13, 4, INK)
      dot(left + 1, -12, 11, 2, '#a95a2c')
      dot(left + 1, -12, 11, 1, '#d98a4a')
      for (let i = 0; i < 4; i++) {
        const nod = wave(t, 1.8, i + left) > 0.5 ? 1 : 0
        dot(left + 1 + i * 3, -14, 2, 2, LEAF)
        dot(left + 1 + i * 3 + nod, -15, 2, 1, i % 2 ? '#ff7fb8' : '#72efff')
      }
    }

    // Round-topped door in its stone arch, warm light from the glass.
    shade(dot, -10, -31, 20, 31, (px, py) => {
      const cx = px + 0.5
      const cy = py + 0.5
      const r = cy < -21 ? Math.hypot(cx, cy + 21) : Math.abs(cx)
      if (r > 10) return null
      if (r > 9) return INK
      if (r > 7) {
        const along = cy < -21 ? Math.atan2(cy + 21, cx) * 9 + 40 : cy + 40
        if (Math.floor(along) % 5 === 0) return '#40466f'
        return cx < 0 ? '#a3aed0' : '#7884b0'
      }
      if (r > 6) return '#4b2526'
      const pane = Math.hypot(cx, cy + 19)
      if (pane < 3.2) return pane < 1.8 ? '#fffbd8' : '#ffd05a'
      if (pane < 4.2) return '#6b3630'
      if (px % 4 === 0) return '#8c4130'
      return cx < -2 ? '#e8864a' : cx < 3 ? '#cf6a3d' : '#ad5237'
    })
    dot(3, -11, 2, 2, '#ffc345')
    dot(3, -11, 1, 1, '#ffffff')
    dot(-6, -14, 4, 1, '#4b2526')
    dot(-6, -5, 4, 1, '#4b2526')
    dot(-11, -2, 22, 2, INK)
    dot(-10, -2, 20, 1, '#ffd98a')

    // Ivy and little shrubs settle the house into the ground.
    for (const [lx, ly] of [
      [-34, -30],
      [-32, -27],
      [-34, -23],
      [-33, -18],
      [-31, -14],
      [-34, -10],
      [31, -14],
      [32, -9],
    ] as const)
      leaf(dot, lx, ly, (ly & 1) === 0)
    for (const [lx, w] of [
      [-39, 13],
      [27, 12],
    ] as const) {
      dot(lx, -4, w, 4, LEAF_DARK)
      dot(lx + 1, -5, w - 2, 1, LEAF_DARK)
      dot(lx + 2, -7, w - 5, 3, LEAF_DARK)
      dot(lx + 2, -6, 4, 2, LEAF)
      dot(lx + 7, -4, 3, 2, LEAF)
      dot(lx + 3, -6, 2, 1, LEAF_LIGHT)
      dot(lx + 1, -3, 2, 1, LEAF)
      dot(lx + 9, -5, 1, 1, '#ff7fb8')
      dot(lx + 5, -3, 1, 1, '#ffc345')
    }
  })
}

// ---------------------------------------------------------------- portal

const DEEP = ['#c9fff4', '#4ce0de', '#1f9fb8', '#1c6595', '#203a75', '#1b2358']

export function portal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
): void {
  sprite(ctx, x, y, 1, (dot) => {
    shade(dot, -14, -42, 28, 42, (px, py) => {
      const nx = (px + 0.5) / 14
      const ny = (py + 21.5) / 21
      const d = Math.hypot(nx, ny)
      const angle = Math.atan2(ny, nx)
      // The rim breathes in a few travelling lobes.
      const rim = 0.96 + Math.sin(angle * 5 - t * 3) * 0.035
      if (d > rim) return null
      if (d > rim - 0.08) return '#126d91'
      if (d > rim - 0.25) {
        const spark = Math.sin(angle * 2 + t * 3.2)
        return spark > 0.72 ? '#ffffff' : spark > 0 ? '#9afff0' : '#42dfe4'
      }
      if (d > rim - 0.33) return '#1787ad'
      // Two spiral arms wind toward a bright core.
      const arm = Math.sin(angle * 2 + d * 11 + t * 3.5)
      const band = 1 + d * 5.2 - arm * 1.2 + checker(px, py) * 0.9
      return DEEP[Math.max(0, Math.min(5, Math.floor(band)))] ?? null
    })

    // Stars being drawn inward.
    for (let i = 0; i < 5; i++) {
      const pull = 1 - ((t * 0.35 + i / 5) % 1)
      const angle = i * 2.5 - t * 1.4
      dot(
        Math.round(Math.cos(angle) * pull * 8),
        Math.round(-21 + Math.sin(angle) * pull * 13),
        1,
        1,
        i % 2 ? '#ffe9a3' : '#ffffff',
      )
    }

    // Stone claws with gold studs hold the oval on the ground.
    for (const flip of [false, true]) {
      const claw: Dot = (cx, cy, w, h, c) =>
        dot(flip ? -cx - w : cx, cy, w, h, c)
      claw(-12, -4, 12, 4, INK)
      claw(-14, -9, 5, 8, INK)
      claw(-13, -8, 2, 6, '#7884b0')
      claw(-11, -4, 11, 2, '#56608f')
      claw(-11, -4, 8, 1, '#a3aed0')
      claw(-13, -8, 1, 3, '#a3aed0')
      claw(-10, -3, 2, 2, '#ffc345')
    }
    dot(-2, -5, 4, 4, INK)
    dot(-1, -4, 2, 2, wave(t, 3) > 0 ? '#c9fff4' : '#42dfe4')
  })
}

// A dedicated 16-pixel model preserves the eyes and wand under low arches.
const TINY = [
  '..ooooo.......',
  '.ovVLLvo......',
  'og..opVVo.....',
  '....opvLVo....',
  '....opgVVo....',
  '...opvVgVvo...',
  '...odgggggo...',
  '.opvVVLLLVvo..',
  'oommmmmmmmmmo.',
  '...okkEkkEo...',
  '...okkEkkEo...',
  '..oxrRRRRro...',
  '...obBBBVbo...',
  '...oggggggo...',
]
export function tinyWizard(
  ctx: Ctx,
  t: number,
  facing: number,
  walking: boolean,
) {
  sprite(ctx, 0, 0, facing, (dot) => {
    const foot = walking ? Math.round(wave(t, 14)) : 0
    const bob = Math.round(wave(t, walking ? 14 : 3))
    dot(-3 - foot, -2, 3, 2, INK)
    dot(1 + foot, -2, 3, 2, INK)
    dot(-9, -5 + bob, 6, 2, '#ee592d')
    dot(-10, -5 + bob, 2, 1, '#ffd961')
    dot(3, -4, 4, 1, '#ffc345')
    dot(6, -6, 2, 2, '#a56749')
    dot(7, -9, 1, 5, '#fffada')
    dot(6, -7, 3, 1, '#ffec70')
    art(dot, TINY, -7, -16, { ...WIZARD, E: t % 3.7 > 3.56 ? INK : '#83ffff' })
  })
}
