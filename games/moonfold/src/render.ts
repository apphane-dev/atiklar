import {
  bank,
  box,
  type Ctx,
  disc,
  glow,
  random,
  round,
  sky,
  sparkle,
  surface,
} from './landscape'
import { levels, type Move, starBit, starsLeft, type State } from './rules'
import {
  cottage,
  door,
  portal,
  potion,
  scroll,
  tinyWizard,
  wizard,
} from './sprites'

export type Motion = { from: State; key: Move; start: number; duration: number }
function star(c: Ctx, x: number, y: number, t: number) {
  const dy = round(y - 19 + Math.sin(t * 3) * 2)
  glow(c, '#ffb62fde', x, dy, 23)
  for (const [i, len] of [1, 1, 2, 2, 3, 6, 8, 6, 3, 2, 2, 1, 1].entries()) {
    box(c, '#bf5d31', x - len, dy + i - 7, 2 * len + 1, 3)
    box(c, '#ffcd53', x - len + 1, dy + i - 7, 2 * len - 1, 2)
  }
  sparkle(c, x, dy, '#fffac9', 5)
  disc(c, '#ffffea', x, dy, 2)
  sparkle(c, x + 8, dy - 8, '#ffec85')
  sparkle(c, x - 7, dy + 6, '#ffec85', 1)
}

export function renderer(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d', { alpha: false })!
  let w = 0,
    h = 0,
    water = 0,
    ground = 0,
    step = 0,
    level = -1
  let scenes: HTMLCanvasElement[] = []
  let layers: Ctx[] = []
  const center = (x: number) => round(w / 2 + (x - 5.5) * step)
  function resize() {
    const scale = Math.min(canvas.clientWidth / 480, canvas.clientHeight / 272)
    if (!scale) return
    const width = round(canvas.clientWidth / scale)
    const height = round(canvas.clientHeight / scale)
    if (width === w && height === h) return
    w = canvas.width = width
    h = canvas.height = height
    c.imageSmoothingEnabled = false
    step = Math.floor(w / 12)
    ground = round(h * 0.49)
    water = ground + 24
    layers = [surface(w, water), surface(w, water)]
    level = -1
  }
  function load(index: number) {
    level = index
    scenes = levels[level].rows.map((row, side) => {
      const scene = sky(w, water, level, side)
      scene.getContext('2d')!.drawImage(bank(w, water, ground, row, side), 0, 0)
      return scene
    })
  }
  resize()
  function column(clientX: number) {
    const x = clientX - canvas.getBoundingClientRect().left
    return Math.max(
      0,
      Math.min(11, round(((x / canvas.clientWidth) * w - center(0)) / step)),
    )
  }
  function frame(
    s: State,
    facing: number,
    t: number,
    motion?: Motion,
    arrival = 0,
  ) {
    if (!w) return
    if (level !== s.level) load(s.level)
    const p = motion ? Math.min(1, (t - motion.start) / motion.duration) : 1
    const from = motion?.from ?? s
    const blend = p * p * (3 - 2 * p)
    const walk = motion?.key === 'left' || motion?.key === 'right'
    const warp = motion?.key === 'portal'
    const folded = s.side !== from.side
    const x = warp
      ? center(p < 0.5 ? from.x : s.x)
      : center(from.x + (s.x - from.x) * p)
    const scale =
      (from.small ? 0.5 : 1) +
      (Number(from.small) - Number(s.small)) * 0.5 * blend
    const state = p < 0.76 ? from : s
    for (const [side, layer] of layers.entries()) {
      layer.drawImage(scenes[side], 0, 0)
      const row = levels[level].rows[side]
      const rand = random(55)
      for (let i = 0; i < 60; i++) {
        const fx = rand(w) + 6 * Math.sin(i + t * 0.45)
        const fy = ground * (0.25 + rand(0.75)) + 4 * Math.cos(i + t * 0.66)
        const opacity = Math.sin(i * 21 + t * 1.6)
        if (opacity > 0) {
          layer.globalAlpha = opacity
          if (i % 3 === 0) sparkle(layer, fx, fy, '#ffe9b5')
          else {
            glow(layer, '#fffba466', fx, fy, 5)
            box(layer, '#fffabd', fx, fy)
          }
        }
      }
      layer.globalAlpha = 1
      for (let i = 0; i < row.length; i++) {
        const cx = center(i)
        const pos = { ...s, x: i, side }
        switch (row[i]) {
          case 'D':
            glow(
              layer,
              starsLeft(state) ? '#f2a4ff70' : '#ffb450ab',
              cx,
              ground - 16,
              42,
            )
            if (level === levels.length - 1) cottage(layer, cx, ground, t)
            else door(layer, cx, ground, t, !starsLeft(state))
            if (starsLeft(state)) {
              sparkle(layer, cx, ground - 19, '#ffe084', 5)
            }
            break
          case 's':
          case 'r':
            if (row[i] === 'r' ? state.portal : state.fold) break
            glow(layer, '#ffe271b0', cx, ground - 13, 24)
            scroll(layer, cx, ground - 2, t)
            for (let j = 0; j < 3; j++)
              box(
                layer,
                '#fff0a1',
                cx - 3 + j,
                ground - 31 + round(Math.sin(t * 4) * 2) + j,
                7 - j * 2,
                2,
              )
            break
          case 'p':
            if (!state.size) {
              glow(layer, '#ef75ffe0', cx, ground - 12, 26)
              potion(layer, cx, ground - 2, t)
            }
            break
          case 'o':
            glow(layer, '#37f3ffd0', cx, ground - 19, 28)
            portal(layer, cx, ground, t)
            break
          case '*':
            if (!(state.stars & starBit(pos))) star(layer, cx, ground, t)
        }
      }
      layer.save()
      layer.translate(x, ground)
      layer.globalAlpha = 1 - arrival
      const size = scale * (warp ? Math.abs(1 - p * 2) : 1)
      if (size === 0.5 && s.small) {
        glow(layer, '#dca1ff6b', 0, -8, 14)
        tinyWizard(layer, t, facing, walk)
      } else {
        layer.scale(size, size)
        glow(layer, '#dca1ff6b', 0, -16, 28)
        wizard(layer, 0, 0, t, facing, walk)
      }
      layer.restore()
      if (arrival > 0 && arrival < 1) {
        for (let i = 0; i < 17; i++) {
          const a = i * 2.4
          const d = arrival * (20 + i)
          sparkle(
            layer,
            x + Math.cos(a) * d,
            ground - 14 - 35 * arrival + Math.sin(a) * d,
            '#ffec88',
            round(3 * (1 - arrival)) + 1,
          )
        }
      }
      if (
        motion &&
        (motion.key === 'size' ||
          warp ||
          s.stars !== from.stars ||
          from.size !== s.size ||
          from.fold !== s.fold ||
          from.portal !== s.portal)
      ) {
        for (let i = 0; i < 15; i++) {
          const a = i * 2.4
          const d = (warp ? Math.abs(1 - 2 * p) : p) * (10 + i)
          sparkle(
            layer,
            x + Math.cos(a) * d,
            ground - 14 + Math.sin(a) * d,
            warp ? '#8bffff' : '#ffee91',
            1 + round(Math.sin(Math.PI * p)),
          )
        }
      }
    }
    const active = p < 0.5 ? from.side : s.side
    c.drawImage(layers[active].canvas, 0, 0)
    // The lake always shows the other path. Keep the upper reflection legible.
    const reflection = layers[1 - active].canvas
    for (let i = 0; i < h - water; i++) {
      const dx = round(
        (Math.sin(t * 2 + i * 0.57) + Math.sin(i * 0.18 - t * 1.5)) *
          (0.46 + i * 0.009),
      )
      c.drawImage(reflection, 0, water - i - 1, w, 1, dx, water + i, w, 1)
    }
    const deep = c.createLinearGradient(0, water, 0, h)
    deep.addColorStop(0, '#1b528a77')
    deep.addColorStop(0.26, '#101e5260')
    deep.addColorStop(0.7, '#0d103cc2')
    deep.addColorStop(1, '#080d27')
    c.fillStyle = deep
    c.fillRect(0, water, w, h - water)
    box(c, '#88dafb', 0, water, w)
    const rand = random(123)
    for (let i = 0; i < w * 0.42; i++) {
      const px = rand(w) + Math.sin(i + t * 0.95) * 3
      const y = water + rand() ** 2 * (h - water)
      box(c, i % 5 ? '#87c6ff46' : '#ffeeb4a3', px, y, rand(12) + 1)
    }
    if (folded) {
      const f = Math.sin(Math.PI * p)
      c.globalAlpha = 0.48 * f * f
      box(c, '#69ccfc', 0, 0, w, h)
      for (let i = 0; i < 38; i++)
        box(
          c,
          '#ffffff',
          rand(w),
          water + (rand(h) - water) * (1 - f),
          rand(34) + 8,
          2,
        )
      c.globalAlpha = 1
    }
  }
  return { frame, resize, column }
}
