import type * as T from 'three'

import {
  bake,
  ball,
  blue,
  box,
  brass,
  cord,
  cream,
  drum,
  glow,
  gold,
  green,
  group,
  ink,
  oak,
  red,
  ring,
  wood,
} from './models'
import { paths } from './rules'
const slate = 0x30416d,
  ivory = 0xffd69c,
  copper = 0xd66a33,
  light = 0xffc15e

function book(
  p: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  col: number,
  a: number,
) {
  const g = group(p, x, y, z)
  g.rotation.y = a
  box(g, cream, 0, -h / 2, 0, w - 0.08, h - 0.05, d - 0.1)
  for (const yy of [-0.025, -h + 0.025]) box(g, col, 0, yy, 0, w, 0.05, d)
  box(g, col, -w / 2 + 0.033, -h / 2, 0, 0.09, h, d)
  for (const end of [-1, 1]) {
    for (const k of [0.1, 0.16])
      box(
        g,
        gold,
        -w / 2 + 0.027,
        -h / 2,
        end * (d / 2 - k),
        0.123,
        h + 0.01,
        0.025,
      )
    box(
      g,
      brass,
      w / 2 - 0.055,
      -0.02,
      end * (d / 2 - 0.055),
      0.115,
      0.047,
      0.115,
    )
    box(
      g,
      0xbd8757,
      0.015,
      -0.56 * h,
      end * (d / 2 - 0.049),
      w - 0.09,
      0.019,
      0.006,
    )
  }
  for (const k of [1, -1])
    box(g, gold, k * (w / 2 - 0.116), 0, 0, 0.017, 0.007, d - 0.225)
}
function lantern(g: T.Group, x: number, y: number, z: number) {
  const o = group(g, x, y, z)
  drum(o, ink, 0, 0.036, 0, 0.14, 0.12, 0.08, 6)
  drum(o, light, 0, 0.224, 0, 0.126, 0.099, 0.302, 6, true)
  for (let i = 0; i < 6; i++)
    box(
      o,
      brass,
      Math.sin((i * Math.PI) / 3) * 0.116,
      0.227,
      Math.cos((i * Math.PI) / 3) * 0.116,
      0.022,
      0.315,
      0.022,
    )
  drum(o, brass, 0, 0.43, 0, 0.048, 0.17, 0.138, 6)
  ring(o, gold, 0, 0.539, 0, 0.061, 0.014)
}
export function schoolbooks(parent: T.Object3D) {
  const shelf = group(parent),
    g = group(shelf)
  const covers = [green, red, slate, 0x964032, 0x1b7474, 0xa03948]
  for (let i = 0; i < 4; i++)
    book(
      g,
      -0.15,
      -0.34 - i * 0.315,
      -0.36,
      2.1 - i * 0.15,
      0.327,
      2.21 - i * 0.14,
      covers[i],
      Math.sin(i * 4) * 0.21,
    )
  book(g, -0.16, 0, -0.37, 2.05, 0.34, 2.09, covers[5], 0)
  book(g, 0, 0, -1.96, 1.15, 0.235, 1.08, green, 0)
  for (let i = 0; i < 3; i++) {
    box(
      g,
      0xffcf6d,
      0,
      0.014,
      -0.8 - 0.39 * i,
      0.115,
      0.014,
      0.115,
    ).rotation.y = Math.PI / 4
    book(
      g,
      -0.858,
      0.135 + i * 0.14,
      -0.94,
      0.546,
      0.14,
      0.689,
      covers[i],
      Math.sin(i) * 0.3,
    )
  }
  lantern(g, -0.922, 0.43, -0.93)
  box(g, red, 0.391, -0.184, 0.824, 0.19, 0.045, 0.546)
  box(g, red, 0.391, -0.498, 1.077, 0.19, 0.632, 0.039)
  box(g, gold, 0.391, -0.758, 1.099, 0.19, 0.039, 0.015)
  bake(g)
  glow(shelf, -0.92, 0.67, -0.93, 1.14)
  return shelf
}
function clock(p: T.Group, x: number, y: number, z: number) {
  const g = group(p, x, y, z)
  for (const [r, d, col] of [
    [0.352, 0, oak],
    [0.322, 0.023, gold],
    [0.283, 0.047, cream],
  ]) {
    drum(g, col, 0, 0, d, r, r, 0.045, 24).rotation.x = Math.PI / 2
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    box(
      g,
      oak,
      Math.sin(a) * 0.235,
      Math.cos(a) * 0.235,
      0.074,
      0.023,
      0.058,
      0.022,
    ).rotation.z = -a
  }
  box(g, ink, 0, 0.083, 0.086, 0.029, 0.205, 0.02)

  ball(g, brass, 0, 0, 0.091, 0.037)
}
function windowPane(
  p: T.Group,
  x: number,
  y: number,
  z: number,
  w = 0.31,
  h = 0.58,
) {
  box(p, oak, x, y, z, w + 0.095, h + 0.09, 0.072)
  box(p, light, x, y, z + 0.04, w, h, 0.03, true)
  box(p, wood, x, y, z + 0.073, 0.033, h, 0.06)
  box(p, wood, x, y + 0.055, z + 0.076, w, 0.031, 0.056)
  box(p, gold, x, y - h / 2 - 0.029, z + 0.056, w + 0.136, 0.065, 0.132)
}
function turret(
  p: T.Group,
  x: number,
  z: number,
  r: number,
  clockface = false,
) {
  const g = group(p, x, 0, z)
  drum(g, 0xa35944, 0, -0.99, 0, r, r * 0.91, 1.52, 8).rotation.y = Math.PI / 8
  for (const [y, rad, h, c] of [
    [-0.31, 1.12, 0.166, oak],
    [-0.44, 1.085, 0.045, gold],
    [-1.53, 1.045, 0.12, oak],
    [-1.623, 1, 0.053, gold],
  ])
    drum(g, c, 0, y, 0, r * rad, r * rad, h, 8).rotation.y = Math.PI / 8
  for (let i = 0; i < 8; i++) {
    const wall = group(g)
    wall.rotation.y = (i * Math.PI) / 4
    if (i % 2 === 0 && clockface) clock(wall, 0, -0.974, r * 0.922)
    else windowPane(wall, 0, -0.937, r * 0.911, r * 0.371, 0.627)
    box(wall, oak, r * 0.373, -1, r * 0.905, 0.067, 1.11, 0.083)
  }
  drum(g, blue, 0, -1.92, 0, r, 0.273, 0.584, 8)
  drum(g, gold, 0, -2.208, 0, 0.29, 0.25, 0.082, 8)
  drum(g, slate, 0, -2.423, 0, 0.227, 0.011, 0.394, 8)
  ball(g, gold, 0, -2.646, 0, 0.094)
}

export function channels(parent: T.Object3D) {
  const g = group(parent)
  for (let j = 1; j < 4; j++) {
    const row = paths[j]
    row.forEach(([x, y, z], i) => {
      const seg = group(g, x, y, z)
      box(seg, oak, 0, -0.184, 0, 1, 0.26, 1)
      box(seg, brass, 0, -0.247, 0, 1.024, 0.053, 1.024)
      box(seg, 0x0b6580, 0, -0.067, 0, 0.998, 0.115, 0.998)

      for (const [a, b] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ]) {
        const open =
          row.some(([u, , v]) => u === x + a && v === z + b) ||
          (i === 0 && (j === 3 ? b === -1 : a === 1)) ||
          (i === row.length - 1 && (j === 1 ? a === -1 : b === 1))
        if (open) continue
        const wall = group(seg, 0.458 * a, 0, 0.458 * b)
        wall.rotation.y = Math.atan2(a, b)
        box(wall, wood, 0, 0.004, 0, 1, 0.171, 0.09)
        box(wall, gold, 0, 0.088, 0, 1, 0.031, 0.104)
        box(wall, oak, 0, -0.17, 0.046, 0.928, 0.089, 0.056)
        for (const s of [-1, 1]) {
          box(wall, brass, 0.411 * s, 0.014, 0, 0.073, 0.22, 0.115)
          ball(wall, gold, 0.411 * s, 0.131, 0, 0.058)
        }
      }
    })
  }
  turret(group(g, 0, 2, 0), -3.84, 0, 0.845)
  turret(group(g, 0, 1, 0), -8, 1.36, 0.812, true)
  turret(group(g, 0, 2, 0), -7, 6.56, 0.932)
  for (const [x, y, z] of [
    [-4.91, 2, 0],
    [-7, 1, 1],
    [-8, 1, 2.92],
    [-7, 2, 5.08],
  ]) {
    const support = group(g, x, y, z)
    box(support, wood, 0, -0.329, 0, 0.883, 0.104, 0.886)
    box(support, gold, 0, -0.396, 0, 0.721, 0.052, 0.728)
    drum(support, oak, 0, -0.491, 0, 0.388, 0.114, 0.152, 4).rotation.y =
      Math.PI / 4
  }
  bake(g)
  const faces = Array.from({ length: 4 }, (_, i) => {
    const face = group(parent, -8, 0.026, 1.36)
    face.rotation.y = (i * Math.PI) / 2
    const hand = group(face, 0, 0, 0.85)
    box(hand, ink, -0.072, 0, 0, 0.174, 0.031, 0.023)
    bake(hand)
    const thread = group(face, 0, 0, 0.877)
    cord(
      thread,
      0xff3049,
      [
        [-0.145, -0.079, 0],
        [-0.186, 0.151, 0],
        [0, 0.188, 0],
      ],
      0.017,
      true,
    )
    bake(thread)
    return { hand, thread }
  })
  return (stopped: boolean) => {
    for (const { hand, thread } of faces) {
      hand.rotation.z = stopped ? Math.PI / 6 : 0
      thread.visible = stopped
    }
  }
}

export function home(parent: T.Object3D) {
  const g = group(parent, -7, 2, 7.36)
  const house = group(g)
  box(house, oak, 0, -0.145, 0, 1.94, 0.25, 1.72)
  box(house, gold, 0, -0.151, 0, 1.98, 0.055, 1.755)
  box(house, ivory, 0, 0.648, 0, 1.52, 1.32, 1.29)
  box(house, wood, 0, 0.127, 0, 1.58, 0.224, 1.34)
  for (let i = 0; i < 4; i++) {
    const side = group(house)
    side.rotation.y = (i * Math.PI) / 2
    const z = i % 2 ? 0.768 : 0.657
    if (i % 2 === 0) {
      box(side, oak, 0, 0.54, z, 0.734, 1.071, 0.11)
      box(side, 0xffba57, 0, 0.503, z + 0.064, 0.596, 0.99, 0.042, true)
      box(side, 0xffe6a1, 0, 0.49, z + 0.095, 0.466, 0.926, 0.011, true)
      ball(side, gold, 0.226, 0.474, z + 0.144, 0.06)
      box(side, oak, 0, 1.54, z, 0.247, 0.69, 0.15)
      drum(side, gold, 0, 1.588, z + 0.12, 0.236, 0.236, 0.081, 16).rotation.x =
        Math.PI / 2
      drum(
        side,
        light,
        0,
        1.588,
        z + 0.179,
        0.186,
        0.186,
        0.08,
        16,
        true,
      ).rotation.x = Math.PI / 2
      box(side, oak, 0, 1.588, z + 0.235, 0.04, 0.382, 0.046)
      box(side, oak, 0, 1.588, z + 0.238, 0.382, 0.04, 0.046)
      for (const k of [-1, 1]) {
        windowPane(side, k * 0.558, 0.682, z, 0.189, 0.491)
        box(side, oak, 0.732 * k, 0.697, z, 0.106, 1.41, 0.138)
      }
    } else {
      for (const k of [-1, 1])
        windowPane(side, k * 0.27, 0.667, z, 0.291, 0.629)
    }
    box(side, oak, 0, 1.19, z, i % 2 ? 1.38 : 1.55, 0.106, 0.114)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const beam = box(
        house,
        i % 2 ? slate : blue,
        s * (0.092 + 0.168 * i),
        2.204 - i * 0.185,
        0,
        0.351,
        0.127,
        1.78,
      )
      beam.rotation.z = -s * 0.841
    }
    for (let i = 0; i < 5; i++) {
      const shingle = group(house, s * (0.105 + i * 0.198), 2.235 - i * 0.22, 0)
      shingle.rotation.z = -s * 0.835
      for (let j = 0; j < 7; j++) {
        box(
          shingle,
          [0x185064, 0x2d6875, 0x244864][(i + j * 7) % 3],
          0,
          0.024,
          -0.754 + 0.249 * j,
          0.354,
          0.047,
          0.237,
        )
      }
    }
    box(
      house,
      copper,
      s * 0.522,
      1.77,
      -0.898,
      1.563,
      0.103,
      0.119,
    ).rotation.z = -s * 0.841
    box(house, copper, s * 0.522, 1.77, 0.898, 1.563, 0.103, 0.119).rotation.z =
      -s * 0.841
  }
  box(house, oak, 0, 1.464, 0, 1.232, 1.232, 1.308).rotation.z = Math.PI / 4
  box(house, gold, 0, 2.369, 0, 0.158, 0.092, 1.907)
  box(house, 0xb65a41, 0.579, 2.132, 0.33, 0.32, 1.16, 0.334)
  box(house, oak, 0.579, 2.708, 0.33, 0.404, 0.173, 0.428)
  lantern(house, -0.747, 0.015, -0.746)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const y = 0.18 + 0.141 * i
      ball(
        house,
        i % 2 ? 0x4e8d4a : 0x287359,
        s * 0.736,
        y,
        -0.751,
        0.108,
        0.13,
        0.087,
      )
      if (i % 2 === 0)
        ball(house, i === 2 ? 0xf37946 : 0xf8c553, s * 0.749, y, -0.83, 0.059)
    }
  }
  bake(house)
  for (const s of [-1, 1]) glow(g, 0, 0.68, s * 0.902, 1.91, 0xff9830, 0.43)
  return g
}
export function bed(parent: T.Object3D) {
  const boat = group(parent),
    g = group(boat)
  box(g, oak, 0, 0.152, 0, 1.242, 0.216, 0.842)
  box(g, gold, 0, 0.125, 0, 1.258, 0.05, 0.851)
  box(g, ivory, 0, 0.304, 0, 1.2, 0.155, 0.829)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const colors = [red, cream, green, copper]
      box(
        g,
        colors[(i + j * 3) % 4],
        -0.473 + 0.243 * i,
        0.376,
        -0.322 + 0.214 * j,
        0.242,
        0.077,
        0.212,
      )
    }
  ball(g, 0xffefcd, 0.407, 0.434, 0, 0.176, 0.115, 0.344)
  for (const s of [-1, 1]) {
    box(g, wood, s * 0.611, 0.324, 0, 0.09, s > 0 ? 0.51 : 0.32, 0.835)
    for (const k of [-1, 1]) {
      drum(g, brass, s * 0.597, 0.355, k * 0.39, 0.048, 0.048, 0.615, 8)
      ball(g, gold, s * 0.597, 0.688, k * 0.39, 0.073)
    }
  }
  bake(g)
  const sail = group(boat, 0.522, 0, 0.342)
  const cloth = group(sail, -0.522, 0, -0.342)
  // Patchwork lateen sail, hoisted from a four-poster bed.
  drum(cloth, oak, 0.522, 1.066, 0.342, 0.02, 0.036, 1.533)
  ball(cloth, gold, 0.522, 1.853, 0.342, 0.067)
  for (let j = 0; j < 4; j++) {
    const count = 4 - j
    for (let i = 0; i < count; i++) {
      const col = [red, cream, green, 0xe6982b][(j + 2 * i) % 4]
      box(
        cloth,
        col,
        0.423 - i * 0.18,
        1.001 + j * 0.192,
        0.343 + 0.027 * i,
        0.189,
        0.196,
        0.046,
      )
    }
  }
  cord(
    cloth,
    gold,
    [
      [-0.279, 0.883, 0.437],
      [0.105, 1.341, 0.424],
      [0.517, 1.797, 0.342],
    ],
    0.018,
  )
  box(cloth, red, 0.331, 1.796, 0.342, 0.352, 0.114, 0.038)
  bake(sail)
  glow(boat, -0.61, 0.709, -0.39, 0.458)
  return { boat, sail }
}

export function teacup(parent: T.Object3D) {
  const g = group(parent, -8, 1.065, 1),
    p = group(g)
  const china = 0xffebd5
  drum(p, china, 0, 0.056, 0, 0.594, 0.434, 0.113, 36)
  drum(p, gold, 0, 0.109, 0, 0.593, 0.593, 0.029, 36)
  drum(p, blue, 0, 0.164, 0, 0.224, 0.255, 0.098)
  drum(p, china, 0, 0.301, 0, 0.411, 0.213, 0.212, 32)
  drum(p, china, 0, 0.545, 0, 0.522, 0.411, 0.281, 32)
  drum(p, blue, 0, 0.614, 0, 0.513, 0.49, 0.077, 32)
  drum(p, gold, 0, 0.697, 0, 0.539, 0.539, 0.048, 32)
  drum(p, oak, 0, 0.729, 0, 0.481, 0.481, 0.022, 32)
  ring(p, gold, 0.542, 0.47, 0, 0.177, 0.054)
  for (let i = 0; i < 14; i++) {
    const decor = group(p)
    decor.rotation.y = (i * Math.PI) / 7
    box(decor, blue, 0, 0.463, 0.439, 0.101, 0.101, 0.027).rotation.z =
      Math.PI / 4
    ball(decor, gold, 0, 0.471, 0.451, 0.034)
  }
  bake(p)
  return g
}

export function sleepingMoon(parent: T.Object3D) {
  const g = group(parent),
    orb = group(g)
  ball(orb, 0xffdb77, 0, 0, 0, 0.399, 0.399, 0.399, true)
  for (const s of [-1, 1]) {
    cord(
      orb,
      0x733125,
      [
        [0.076 * s, 0.013, 0.393],
        [0.149 * s, -0.033, 0.377],
        [0.225 * s, 0.02, 0.332],
      ],
      0.015,
    )
    ball(orb, 0xfb975a, s * 0.199, -0.081, 0.336, 0.06, 0.029, 0.022, true)
  }
  cord(
    orb,
    0x97452f,
    [
      [-0.055, -0.132, 0.38],
      [0, -0.152, 0.375],
      [0.055, -0.132, 0.38],
    ],
    0.01,
  )
  for (const [x, y, r] of [
    [-0.17, 0.246, 0.05],
    [-0.257, 0.174, 0.025],
    [0.236, 0.161, 0.035],
  ])
    ball(
      orb,
      0xf5b45e,
      x,
      y,
      Math.sqrt(0.16 - x * x - y * y),
      r,
      r,
      r * 0.44,
      true,
    )
  bake(orb)
  glow(g, 0, 0, 0, 2.39, 0xffb534, 0.75)
  return g
}
