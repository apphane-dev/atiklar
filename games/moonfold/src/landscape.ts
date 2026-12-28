export type Ctx = CanvasRenderingContext2D
export const round = Math.round
export function surface(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')!
}
export function random(seed: number) {
  return (range = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return (seed / 4294967296) * range
  }
}
export function box(c: Ctx, color: string, x: number, y: number, w = 1, h = 1) {
  c.fillStyle = color
  c.fillRect(round(x), round(y), round(w), round(h))
}
export function disc(c: Ctx, color: string, x: number, y: number, r: number) {
  for (let i = -r; i <= r; i++) {
    const dx = round(Math.sqrt(r * r - i * i))
    box(c, color, x - dx, y + i, 2 * dx + 1)
  }
}
export function glow(c: Ctx, color: string, x: number, y: number, r: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
export function sparkle(c: Ctx, x: number, y: number, color: string, size = 2) {
  box(c, color, x - size + 1, y, size * 2 - 1)
  box(c, color, x, y - size, 1, 2 * size + 1)
  box(c, '#fffce1', x, y)
}

function pine(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  color: string,
  rand: ReturnType<typeof random>,
) {
  box(c, color, x, y - h, 1, h)
  for (let i = 2; i < h; i += 2) {
    const w = round(i * (0.08 + rand(0.14)))
    box(c, color, x - w, y - h + i, 2 * w + 1, 2)
    box(c, color, x - w - 1, y - h + i + 2, 1 + rand(w))
    box(c, color, x + w, y - h + i + 1, 1 + rand(2), 2)
  }
}

function spire(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  rand: ReturnType<typeof random>,
) {
  const shade = '#303766',
    light = '#525585'
  box(c, shade, x - w, y - h, w * 2, h)
  box(c, light, x + w - 3, y - h, 3, h)
  box(c, shade, x - w - 2, y - h, w * 2 + 4, 3)
  for (let i = 0; i < w * 3; i++) {
    const d = round((w + 2) * Math.pow(1 - i / (w * 3), 1.6))
    box(c, shade, x - d, y - h - i, d * 2 + 1)
    box(c, light, x + d, y - h - i)
  }
  box(c, shade, x, y - h - w * 3 - 5, 1, 7)
  box(c, '#fdb581', x, y - h - w * 3 - 4, 5, 2)
  for (let j = 7; j < h; j += 10) {
    for (let i = -w + 2; i < w - 2; i += 4) {
      if (rand() < 0.4)
        box(c, rand() < 0.4 ? '#ffc68d' : '#171e4b', x + i, y - h + j, 1, 3)
    }
  }
}

function landmarks(c: Ctx, w: number, h: number, level: number) {
  const rand = random(132)
  if (level === 1) {
    // Luminous caps above the forest in the Mouse Gate chapter.
    for (const [u, rise, r] of [
      [0.08, 70, 21],
      [0.18, 49, 11],
      [0.82, 82, 27],
      [0.92, 54, 17],
    ]) {
      const x = round(w * u),
        y = h - rise
      glow(c, '#ee92fb80', x, y, 2 * r)
      box(c, '#595584', x - r * 0.2, y, r * 0.4, rise)
      box(c, '#ce96bf', x - r * 0.2, y, r * 0.12, rise)
      for (let j = -r; j <= r; j++) {
        const dy = round(Math.sqrt(r * r - j * j) * 0.6)
        box(c, '#794480', x + j, y - dy, 1, dy + 1)
        box(c, '#c879aa', x + j, y - dy, 1, 2)
        box(c, '#ffb799', x + j, y, 1, 2)
      }
      for (let i = 0; i < 7; i++)
        box(
          c,
          '#ffbaab',
          x + rand(r * 1.4) - r * 0.7,
          y - rand(r * 0.35) - 3,
          2,
          2,
        )
    }
  } else if (level === 2) {
    for (let i = 0; i < 8; i++) {
      spire(
        c,
        round(w * (i < 4 ? 0.06 + i * 0.063 : 0.92 - (i - 4) * 0.06)),
        h,
        4 + round(rand(6)),
        50 + round(rand(31)),
        rand,
      )
    }
  } else if (level === 3 || level === 4) {
    // The second archipelago hangs upside down above the lake.
    for (const [u, z, r] of [
      [0.16, 0.52, 19],
      [0.32, 0.37, 11],
      [0.73, 0.46, 22],
      [0.88, 0.32, 9],
    ]) {
      c.save()
      c.translate(round(u * w), round(h * z))
      if (level === 4) c.scale(1, -1)
      for (let dx = -r; dx < r; dx++) {
        const length = round((r - Math.abs(dx)) * 0.95 + rand(6))
        box(c, '#414273', dx, 0, 1, length)
        box(c, '#69619c', dx, 0, 1, length * 0.6)
        box(c, '#aa8dbc', dx, 0, 1, 2)
        if (rand() < 0.15) pine(c, dx, 0, 5 + rand(11), '#444172', rand)
      }
      box(c, '#a2dbff60', r - 5, 1, 3, h * 0.31)
      box(c, '#cdfbff80', r - 5, 1, 1, h * 0.24)
      c.restore()
    }
  } else if (level === 5) {
    for (let i = 0; i < 19; i++) {
      const x = rand(w),
        y = h * (0.25 + rand(0.5))
      glow(c, '#ff9b5496', x, y, 14)
      box(c, '#c15e58', x - 2, y - 3, 5, 7)
      box(c, '#ffb16f', x - 2, y - 2, 5, 5)
      box(c, '#ffe691', x - 1, y, 3, 3)
    }
  }
}

export function sky(w: number, h: number, level: number, side: number) {
  const c = surface(w, h)
  const rand = random(932 + level * 414)
  const mx = round(w * (0.5 + 0.11 * Math.sin(level * 2))),
    my = round(h * 0.45)
  const gradient = c.createLinearGradient(0, 0, 0, h)
  const palettes = [
    ['#0c1035', '#242969', '#5458a0', '#ec9095', '#ffd693'],
    ['#101333', '#303372', '#267dab', '#7dd8cd', '#ffe6ab'],
    ['#1a0e37', '#3a205e', '#8d498b', '#f68287', '#ffd677'],
  ]
  palettes[(level + side) % 3].forEach((v, i) =>
    gradient.addColorStop([0, 0.33, 0.62, 0.86, 1][i], v),
  )
  c.fillStyle = gradient
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < (w * h) / 320; i++) {
    const x = rand(w),
      y = rand(h * 0.81)
    if (i % 11 === 0) {
      glow(c, '#f6dbff50', x, y, 6)
      sparkle(c, x, y, '#ffe9b2', (i % 3) + 1)
    } else box(c, ['#b1b5fe', '#b6ddff88', '#fffae9'][i % 3], x, y)
  }
  const r = Math.min(48, round(h * 0.222))
  glow(c, '#ffb68390', mx, my, r * 3.1)
  glow(c, '#ffda88bb', mx, my, r * 1.65)
  disc(c, '#ffdc90', mx, my, r + 1)
  disc(c, '#fff2b3', mx, my, r)
  disc(c, '#fff9ce', mx - 1, my - 2, r - 2)
  for (let i = 0; i < 45; i++) {
    const a = rand(Math.PI * 2),
      d = rand(r - 5)
    disc(
      c,
      '#ffdc883f',
      mx + Math.cos(a) * d,
      my + Math.sin(a) * d,
      round(rand(4)),
    )
  }
  // Trailing ribbons of cloud catch the light along their upper edges.
  for (let i = 0; i < 36; i++) {
    const x = rand(w),
      y = h * 0.41 + rand(h * 0.45)
    const len = 14 + rand(48)
    if (Math.abs(x - mx) < r && y < my + r * 0.7) continue
    for (let j = 0; j < 8; j++) {
      const dx = rand(len),
        dy = rand(7)
      box(
        c,
        '#ffb4bc46',
        x + dx - len / 2,
        y + dy,
        rand(len * 0.74) + 2,
        rand(3) + 1,
      )
    }
    box(c, '#ffdfb67a', x - len * 0.38, y, len * 0.68)
  }
  // Distant ridges, a lonely castle, and the trees on the far shore.
  for (let layer = 0; layer < 4; layer++) {
    const colors = ['#78619b', '#504c85', '#283564', '#14244b']
    const color = colors[layer]
    let noise = 0
    for (let x = 0; x < w; x++) {
      noise = noise * 0.91 + rand(3) - 1.5
      const u = x / w
      const dy =
        Math.abs(u - 0.5) * 68 +
        14 * Math.sin(x * 0.038 + layer + level) +
        6 * Math.sin(x * 0.091 + layer)
      const y = round(h - 31 + layer * 11 - dy + noise)
      box(c, color, x, y, 1, h - y)
      if (layer > 0 && rand() < 0.3)
        pine(c, x, y + 3, 4 + rand(5 + layer * 4), color, rand)
    }
    if (layer === 1 && level === 0) {
      const x = round(w * (level % 2 ? 0.74 : 0.26))
      for (const [dx, ww, hh] of [
        [-21, 4, 43],
        [15, 5, 49],
        [0, 8, 66],
        [-10, 6, 51],
        [8, 4, 41],
      ]) {
        spire(c, x + dx, h, ww, hh, rand)
      }
    }
    if (layer === 1) landmarks(c, w, h, level)
    if (layer < 3) {
      const mist = c.createLinearGradient(0, h - 46, 0, h)
      mist.addColorStop(0, '#f1bcff00')
      mist.addColorStop(1, '#d7caff4a')
      c.fillStyle = mist
      c.fillRect(0, h - 46, w, 46)
    }
  }
  for (let i = 0; i < 27; i++) {
    const x = rand(w * 0.19)
    pine(
      c,
      i % 2 ? x : w - x,
      h,
      20 + rand(50) + (w * 0.19 - x) * 0.52,
      '#0e1b3d',
      rand,
    )
  }
  // Frame tall displays with pine boughs and keep the HUD clear of stars.
  if (h > 260) {
    for (let i = 0; i < 12; i++) {
      const x = rand(w * 0.13)
      pine(
        c,
        i % 2 ? x : w - x,
        h,
        (h - 100) * (0.4 + rand(0.5)) * (1 - (x / w) * 4),
        '#0c1739',
        rand,
      )
    }
  }
  const shade = c.createLinearGradient(0, 0, 0, Math.min(h * 0.4, 112))
  shade.addColorStop(0, '#090927ce')
  shade.addColorStop(1, '#09092700')
  c.fillStyle = shade
  c.fillRect(0, 0, w, h)
  return c.canvas
}

// Each raised causeway has a moss cap, old masonry and vines down to the lake.
export function bank(
  w: number,
  h: number,
  ground: number,
  row: string,
  side: number,
) {
  const c = surface(w, h),
    rand = random(28 + side)
  const cap = side ? '#f8bcfa' : '#acffd4',
    moss = side ? '#ae71df' : '#38c8ae',
    dark = side ? '#5c409d' : '#1f777d'
  const step = Math.floor(w / 12),
    offset = (w - step * 12) >> 1
  for (let i = 0; i < 12; i++) {
    if (row[i] === '-') continue
    const l = i ? offset + step * i : 0,
      r = i === 11 ? w : offset + step * (i + 1)
    const y = ground
    box(c, '#0b1331', l, y, r - l, h - y)
    for (let j = 0; j < 4; j++) {
      for (let x = l; x < r;) {
        const n = Math.min(r - x, round(6 + rand(13)))
        const color = ['#26315b', '#303963', '#1b284f', '#233562'][
          Math.floor(rand(4))
        ]
        box(c, color, x, y + 3 + j * 7, n - 1, 6)
        box(c, '#4e5479', x + 1, y + 3 + j * 7, n - 2)
        box(c, '#131d40', x, y + 8 + j * 7, n - 1)
        x += n
      }
    }
    for (let x = l; x < r; x++) {
      const len = rand(5) + 2
      box(c, dark, x, y, 1, len)
      box(c, moss, x, y, 1, rand(3) + 1)
      box(c, cap, x, y)
      if (rand() < 0.45) box(c, moss, x, y - rand(3), 1, 3)
      if (rand() < 0.13) {
        const high = rand(6) + 2
        box(c, dark, x, y - high, 1, high)
        box(c, rand() < 0.5 ? '#ffbf6e' : '#f18bac', x, y - high, 2, 2)
      }
      if (rand() < 0.09) {
        const length = 4 + rand(17)
        box(c, '#12324c', x, y + 2, 1, length)
        for (let j = 3; j < length; j += 3) {
          box(c, j < 8 ? moss : dark, x + (j % 2 ? -1 : 0), y + j, 2, 2)
        }
      }
    }
    if (row[i] === '^') {
      // A low tunnel. The lit opening is exactly one tiny wizard high.
      const mid = round((l + r) / 2)
      for (let j = 0; j < 4; j++) {
        box(c, '#131631', mid - 14 + j * 2, y - 31 - j * 3, 28 - j * 4, 12)
        box(c, '#54507b', mid - 13 + j * 2, y - 31 - j * 3, 26 - j * 4, 9)
      }
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          box(c, '#1b1637', mid + sign * 13 - 4, y - j * 6 - 6, 9, 6)
          box(c, '#655682', mid + sign * 13 - 3, y - j * 6 - 6, 7, 5)
          box(c, '#b57697', mid + sign * 13 - 3, y - j * 6 - 6, 6)
        }
      }
      box(c, '#f7adff', mid - 3, y - 31, 7, 2)
      box(c, '#ffc4fe', mid - 2, y - 29, 5, 2)
      box(c, '#ffebfa', mid, y - 27, 1, 2)
    }
  }
  return c.canvas
}
