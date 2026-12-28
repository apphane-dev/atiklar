import * as T from 'three'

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
  student,
  wood,
} from './models'
import { handPositions } from './rules'

function shell(root: T.Group, wall: number) {
  const g = group(root)
  box(g, oak, 0, -0.17, 0, 6.32, 0.32, 4.14)
  box(g, brass, 0, -0.182, 0, 6.36, 0.055, 4.18)
  for (let i = 0; i < 13; i++) {
    box(
      g,
      [0xaf6037, 0xa55737, 0x985139][i % 3],
      0,
      0,
      i * 0.311 - 1.865,
      6.16,
      0.093,
      0.303,
    )
  }
  for (const s of [-1, 1]) {
    box(g, wall, s * 3, 1.14, -0.27, 0.146, 2.25, 3.54)
    for (let i = 0; i < 7; i++)
      box(g, oak, s * 2.915, 0.674, i * 0.532 - 1.88, 0.085, 1.32, 0.061)
    for (const y of [0.14, 1.28, 2.247])
      box(g, wood, s * 2.943, y, -0.267, 0.22, 0.123, 3.6)
    box(g, oak, s * 2.99, 1.19, 1.47, 0.229, 2.4, 0.221)
    ball(g, gold, s * 2.99, 2.44, 1.47, 0.133)
    for (const x of [1.32, 2.94]) {
      box(g, oak, s * x, 1.87, -1.91, 0.158, 3.8, 0.22)
      box(g, brass, s * x, 3.7, -1.91, 0.24, 0.14, 0.27)
    }
  }
  box(g, wall, 0, 1.86, -2, 6.19, 3.74, 0.178)
  for (let i = 0; i < 17; i++)
    box(g, 0x593035, i * 0.364 - 2.91, 0.647, -1.895, 0.322, 1.235, 0.046)
  for (const y of [0.14, 1.26, 3.68])
    box(g, wood, 0, y, -1.877, 6.26, 0.152, 0.213)
  box(g, gold, 0, 3.742, -1.795, 6.25, 0.042, 0.125)
  for (let i = 0; i < 22; i++) {
    const x = -2.835 + i * 0.27
    const y = 3.63 - 0.322 * Math.abs(Math.sin(x * 1.072))
    ball(g, 0xffcb70, x, y, -1.68, 0.041, 0.067, 0.041, true)
  }
  const rug = group(g, 0, 0.056, 0.581)
  for (const [r, y, col] of [
    [1.63, 0, 0x73223b],
    [1.53, 0.014, 0xec9751],
    [1.49, 0.024, 0x8e3044],
    [1.27, 0.03, 0xb54546],
  ]) {
    drum(rug, col, 0, y, 0, r, r, 0.015, 32).scale.z = 0.714
  }
  for (let i = 0; i < 20; i++)
    box(
      rug,
      cream,
      Math.cos(i * 0.314) * 1.375,
      0.043,
      Math.sin(i * 0.314) * 0.981,
      0.075,
      0.016,
      0.075,
    ).rotation.y = 0.785
  for (const s of [-1, 1]) {
    box(g, oak, 2.109 * s, 1.42, -1.578, 1.34, 0.116, 0.476)
    for (let j = 0; j < 7; j++) {
      const tall = 0.314 + 0.25 * Math.abs(Math.sin(j * 23))
      const x = 2.103 * s + (j - 3) * 0.153
      box(
        g,
        [green, red, blue, cream, wood][j % 5],
        x,
        1.483 + tall / 2,
        -1.636,
        0.144,
        tall,
        0.34,
      )
      box(g, gold, x, 1.54, -1.46, 0.126, 0.024, 0.021)
    }
  }
  return g
}
function gear(parent: T.Object3D, x: number, y: number, r: number) {
  const g = group(parent, x, y, -1.58)
  ring(g, brass, 0, 0, 0, r, 0.067)
  ring(g, gold, 0, 0, 0.037, r * 0.86, 0.025)
  for (let j = 0; j < 12; j++) {
    const a = group(g)
    a.rotation.z = (j * Math.PI) / 6
    box(a, brass, 0, r + 0.069, 0, 0.094, 0.127, 0.106)
    if (j % 2 === 0) box(a, wood, 0, r / 2, 0, 0.059, r, 0.089)
  }
  ball(g, gold, 0, 0, 0.04, r * 0.258)
  bake(g)
  return g
}
function owl(root: T.Group) {
  const g = group(root, 1.78, 1.141, 0.51)
  ball(g, 0xc67335, 0, 0.462, 0, 0.373, 0.485, 0.32)
  ball(g, cream, 0, 0.436, 0.152, 0.282, 0.374, 0.205)
  ball(g, 0x93492b, 0, 0.913, 0, 0.473, 0.44, 0.402)
  for (const s of [-1, 1]) {
    ball(g, brass, s * 0.132, 0.018, 0.156, 0.12, 0.064, 0.172)
    ball(g, oak, s * 0.31, 0.437, 0, 0.15, 0.362, 0.254).rotation.z = s * 0.225
    drum(g, oak, s * 0.283, 1.226, 0, 0.009, 0.166, 0.329, 8).rotation.z =
      -s * 0.51
    ball(g, cream, s * 0.188, 0.93, 0.275, 0.232, 0.26, 0.132)
    ball(g, ink, s * 0.171, 0.931, 0.389, 0.121, 0.121, 0.077)
    ball(g, 0xffffff, s * 0.162, 0.975, 0.46, 0.033)
    ring(g, brass, s * 0.186, 0.943, 0.425, 0.179, 0.023)
  }
  drum(g, gold, 0, 0.791, 0.404, 0.088, 0.001, 0.169, 5)
  drum(g, green, 0, 0.644, 0, 0.36, 0.33, 0.109)
  bake(g)
  return g
}
function dial(root: T.Group) {
  const g = group(root, 0, 2.03, -1.373)
  for (const [z, r, col] of [
    [0, 1.395, oak],
    [0.116, 1.347, brass],
    [0.177, 1.248, gold],
    [0.217, 1.18, cream],
  ]) {
    drum(g, col, 0, 0, z, r, r, 0.151, 56).rotation.x = Math.PI / 2
  }
  ring(g, brass, 0, 0, 0.303, 0.798, 0.014)
  for (let i = 0; i < 60; i++) {
    const a = group(g)
    a.rotation.z = (i * Math.PI) / 30
    if (i % 5 === 0)
      box(a, oak, 0, 0.983, 0.307, 0.136, 0.136, 0.03).rotation.z = 0.785
    else box(a, wood, 0, 1.089, 0.306, 0.018, 0.086, 0.02)
  }
  bake(g)
  const loops: T.Group[] = []
  const hands = [0, 1].map((i) => {
    const hand = group(g, 0, 0, 0.378 + i * 0.092)
    box(hand, i ? 0xbf2833 : ink, 0, 0.291, 0, 0.082, 0.939, 0.051)
    box(hand, i ? 0xbf2833 : ink, 0, 0.814, 0, 0.19, 0.19, 0.073).rotation.z =
      0.785
    ball(hand, i ? red : ink, 0, -0.23, 0, 0.093)
    bake(hand)
    const loop = group(hand, 0, 0.793, 0.086)
    ring(loop, 0xff303e, 0, 0, 0, 0.15, 0.037, true)
    bake(loop)
    loops.push(loop)
    return hand
  })
  const pin = group(g)
  ball(pin, gold, 0, 0, 0.557, 0.135)
  bake(pin)
  return { hands, loops }
}
export function workshop() {
  const root = new T.Scene()
  const g = shell(group(root), 0x255365)
  const wheels = [gear(root, -2.16, 2.824, 0.53), gear(root, 2, 2.643, 0.37)]
  // Keep the turning parts separate from the static room.
  for (const s of [-1, 1]) {
    const x = 1.8 * s
    box(g, oak, x, 0.987, 0.47, 1.225, 0.207, 0.89)
    box(g, gold, x, 1.073, 0.47, 1.26, 0.039, 0.92)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        box(
          g,
          wood,
          x + a * 0.472,
          0.528,
          0.457 + b * 0.349,
          0.107,
          0.897,
          0.117,
        )
    cord(
      g,
      brass,
      [
        [x, -0.285, 0.5],
        [x, -0.682, 0.5],
        [x, -1.09, 0.5],
      ],
      0.024,
    )
    drum(g, brass, x, -1.09, 0.5, 0.122, 0.199, 0.41)
    ball(g, gold, x, -1.317, 0.5, 0.092)
  }
  for (const [i, col] of [red, gold, green].entries()) {
    const x = -2.17 + i * 0.36
    drum(g, col, x, 1.321, 0.51, 0.123, 0.123, 0.39)
    for (const y of [1.132, 1.505])
      drum(g, cream, x, y, 0.51, 0.159, 0.159, 0.047)
  }
  bake(g)
  const pip = owl(group(root))
  const { hands, loops } = dial(group(root))
  const pupil = student(root)
  pupil.g.position.set(-0.717, 0.107, 1.013)
  pupil.g.rotation.y = 0.534
  const loop = group(root, 0, 2.03, -0.74)
  const rope = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        Array.from(
          { length: 9 },
          (_, i) => new T.Vector3(i / 8, Math.sin((Math.PI * i) / 8), 0),
        ),
      ),
      24,
      0.026,
      6,
    ),
    new T.MeshBasicMaterial({ color: 0xff3541 }),
  )
  loop.add(rope)
  const lantern = glow(root, 0, 2.02, -0.52, 2.94, 0xffbe56, 0.18)
  return {
    root,
    pose(t: number, ticks: number, release: number) {
      const [big, small] = handPositions(ticks)
      const advance = (from: number, to: number) =>
        ((from + ((((to - from) % 12) + 12) % 12) * release) * Math.PI) / 6
      const hour = advance(big, 9),
        minute = advance(small, 12)
      for (const eye of loops)
        eye.scale.setScalar(Math.max(0.001, 1 - release * 4))
      hands[0].rotation.z = -hour
      hands[1].rotation.z = -minute
      const x = Math.sin(hour) * 0.79,
        y = Math.cos(hour) * 0.79
      const dx = Math.sin(minute) * 0.79 - x,
        dy = Math.cos(minute) * 0.79 - y
      rope.position.set(x, y, 0)
      rope.rotation.z = Math.atan2(dy, dx)
      const length = Math.hypot(dx, dy)
      rope.scale.set(Math.max(0.001, length), Math.max(0.001, 0.24 * length), 1)
      rope.visible = length > 0.05 && release === 0
      lantern.material.opacity = length < 0.05 ? 0.53 : 0.162
      wheels.forEach((g, i) => (g.rotation.z = ticks * (i ? 1.571 : -0.524)))
      pip.rotation.y = -0.43 + 0.146 * Math.sin(2 * t)
      pip.rotation.z = 0.09 * Math.sin(t * 2.7)
      pupil.pose(t, false, 0)
    },
  }
}

export function bedroom() {
  const root = new T.Scene(),
    g = shell(group(root), 0x376459)
  // Home has the same bedding, books and lanterns as the ferry.
  box(g, oak, -1.15, 0.509, -0.71, 2.72, 0.665, 1.665)
  box(g, cream, -1.15, 0.834, -0.71, 2.64, 0.286, 1.589)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++)
      box(
        g,
        [red, gold, green, cream][(i + j) % 4],
        -1.76 + i * 0.428,
        1,
        -1.308 + j * 0.393,
        0.419,
        0.158,
        0.388,
      )
  for (const x of [-2.46, 0.196])
    for (const z of [-1.486, 0.051]) {
      drum(g, wood, x, 0.709, z, 0.071, 0.071, 1.324)
      ball(g, gold, x, 1.399, z, 0.118)
    }
  ball(g, 0xfff0cc, -2.151, 1.056, -0.746, 0.287, 0.196, 0.651)
  box(g, oak, 1.736, 0.782, -1.31, 1.85, 1.492, 1.018)
  box(g, ink, 1.736, 0.659, -0.792, 1.285, 1.196, 0.06)
  box(g, wood, 1.736, 1.489, -1.204, 2.082, 0.159, 1.228)
  for (let i = 0; i < 7; i++)
    drum(
      g,
      i % 2 ? 0xff7c26 : 0xffd24b,
      1.16 + i * 0.18,
      0.357,
      -0.652,
      0.008,
      0.163,
      0.42 + Math.sin(3 * i) * 0.23,
      8,
      true,
    )
  for (let i = 0; i < 3; i++) {
    drum(g, cream, 1.356 + i * 0.316, 1.8, -1, 0.088, 0.096, 0.452)
    ball(g, 0xffbb39, 1.356 + i * 0.316, 2.102, -1, 0.054, 0.113, 0.054, true)
  }
  box(g, oak, -0.37, 2.48, -1.767, 1.435, 1.47, 0.17)
  box(g, blue, -0.37, 2.48, -1.63, 1.27, 1.311, 0.088)
  ball(g, 0xffda73, -0.148, 2.783, -1.559, 0.22, 0.22, 0.04, true)
  for (const k of [-1, 1])
    box(g, wood, -0.37, 2.48, -1.494, 0.084, 1.29, 0.081).rotation.z =
      k > 0 ? Math.PI / 2 : 0
  bake(g)
  const cat = group(root, 0.834, 0.135, 0.777)
  ball(cat, 0xd66a25, 0, 0.328, 0, 0.33, 0.42, 0.342)
  ball(cat, 0xed863b, 0, 0.791, 0, 0.374, 0.341, 0.311)
  for (const s of [-1, 1]) {
    drum(cat, 0xd66a25, s * 0.196, 1.092, 0, 0.012, 0.16, 0.286, 6).rotation.z =
      -s * 0.296
    ball(cat, ink, s * 0.146, 0.804, 0.299, 0.033, 0.053, 0.025)
    ball(cat, cream, s * 0.132, 0.079, 0.256, 0.115, 0.084, 0.144)
  }
  ball(cat, 0x824035, 0, 0.724, 0.312, 0.046, 0.026, 0.028)
  cord(
    cat,
    0xd66a25,
    [
      [0.169, 0.197, 0],
      [0.624, 0.174, 0],
      [0.739, 0.594, 0],
      [0.603, 0.664, 0],
    ],
    0.081,
  )
  bake(cat)
  const pupil = student(root)
  pupil.g.position.set(-0.44, 0.125, 1.06)
  pupil.g.rotation.y = 1
  const fire = glow(root, 1.75, 0.54, -0.453, 3.32, 0xff7623)
  return {
    root,
    pose(t: number) {
      cat.rotation.y = -0.788 + 0.15 * Math.sin(t * 2)
      cat.rotation.z = 0.076 * Math.sin(t * 3)
      fire.material.opacity = 0.62 + 0.073 * Math.sin(17 * t)
      pupil.pose(t, false, 0)
    },
  }
}
