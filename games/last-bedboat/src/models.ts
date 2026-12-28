import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Parent = T.Object3D
export const gold = 0xe6a348,
  brass = 0xa35027,
  oak = 0x71322c,
  wood = 0xb65d36,
  ink = 0x231e35,
  blue = 0x264f66,
  cream = 0xffdb99,
  red = 0xc03636,
  green = 0x157065
const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })
const lights = new T.MeshBasicMaterial({ vertexColors: true })
const unit = new T.BoxGeometry()
const globe = new T.SphereGeometry(1, 14, 10)
export function group(p: Parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  p.add(g)
  g.position.set(x, y, z)
  return g
}
// Parts use shared primitives until their parent is baked into two draw calls.
export function piece(
  p: Parent,
  geo: T.BufferGeometry,
  col: number,
  x: number,
  y: number,
  z: number,
  lit = false,
) {
  const m = new T.Mesh(geo, lit ? lights : paint)
  m.position.set(x, y, z)
  m.userData.tint = col
  p.add(m)
  return m
}
export function box(
  p: Parent,
  col: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  lit = false,
) {
  const o = piece(p, unit, col, x, y, z, lit)
  o.scale.set(w, h, d)
  return o
}
export function ball(
  p: Parent,
  col: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
  lit = false,
) {
  const o = piece(p, globe, col, x, y, z, lit)
  o.scale.set(w, h, d)
  return o
}
export function drum(
  p: Parent,
  col: number,
  x: number,
  y: number,
  z: number,
  top: number,
  bottom: number,
  h: number,
  sides = 16,
  lit = false,
) {
  return piece(
    p,
    new T.CylinderGeometry(top, bottom, h, sides),
    col,
    x,
    y,
    z,
    lit,
  )
}
export function ring(
  p: Parent,
  col: number,
  x: number,
  y: number,
  z: number,
  r: number,
  t: number,
  lit = false,
) {
  return piece(p, new T.TorusGeometry(r, t, 6, 24), col, x, y, z, lit)
}
export function cord(
  p: Parent,
  col: number,
  points: number[][],
  width: number,
  lit = false,
) {
  const path = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => new T.Vector3(x, y, z)),
  )
  return piece(
    p,
    new T.TubeGeometry(path, 20, width, 6, false),
    col,
    0,
    0,
    0,
    lit,
  )
}
export function bake(root: T.Group) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  const parts = [[], []] as T.BufferGeometry[][]
  root.traverse((o) => {
    if (!(o instanceof T.Mesh) || o.userData.tint === undefined) return
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    g.applyMatrix4(inv.clone().multiply(o.matrixWorld))
    const color = new T.Color(o.userData.tint)
    const data = new Float32Array(3 * g.attributes.position.count)
    for (let i = 0; i < data.length; i += 3) color.toArray(data, i)
    g.setAttribute('color', new T.BufferAttribute(data, 3))
    parts[Number(o.material === lights)].push(g)
  })
  root.clear()
  parts.forEach((list, i) => {
    if (!list.length) return
    const mesh = new T.Mesh(mergeGeometries(list), i ? lights : paint)
    mesh.castShadow = mesh.receiveShadow = !i
    root.add(mesh)
  })
}
const texture = (shadow: boolean) => {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!,
    g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'white')
  g.addColorStop(0.38, shadow ? '#ffffffb0' : '#ffffff55')
  g.addColorStop(1, '#ffffff00')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
}
const shine = texture(false),
  shade = texture(true)
export function glow(
  g: Parent,
  x: number,
  y: number,
  z: number,
  r: number,
  col = 0xff952b,
  opacity = 0.6,
) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: shine,
      color: col,
      opacity,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  sprite.scale.setScalar(r)
  sprite.position.set(x, y, z)
  g.add(sprite)
  return sprite
}
export function shadow(
  p: Parent,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: shade,
      color: 0x261126,
      transparent: true,
      opacity: 0.66,
      depthWrite: false,
    }),
  )
  m.position.set(x, y, z)
  m.rotation.x = -Math.PI / 2
  p.add(m)
  return m
}

export function student(parent: Parent) {
  const g = group(parent),
    body = group(g),
    coat = group(body)
  const felt = 0x12514b,
    moss = 0x309478,
    hair = 0x64261c,
    curl = 0xad4622,
    skin = 0xffae76
  // Flared school cloak, brass toggle, tiny leather book bag.
  drum(coat, felt, 0, 0.49, 0, 0.185, 0.315, 0.57, 12)
  drum(coat, gold, 0, 0.231, 0, 0.316, 0.32, 0.034, 12)
  drum(coat, moss, 0, 0.62, 0, 0.16, 0.32, 0.26, 12)
  box(coat, cream, 0, 0.57, 0.244, 0.14, 0.29, 0.04).rotation.x = -0.25
  box(coat, red, 0, 0.56, 0.27, 0.055, 0.25, 0.04).rotation.x = -0.25
  box(coat, oak, 0, 0.49, -0.262, 0.41, 0.38, 0.16)
  box(coat, wood, 0, 0.545, -0.35, 0.44, 0.17, 0.036)
  box(coat, gold, 0, 0.505, -0.38, 0.07, 0.07, 0.04)
  for (const s of [-1, 1]) {
    ball(coat, felt, 0.251 * s, 0.507, 0.064, 0.095, 0.173, 0.1).rotation.z =
      s * 0.35
    ball(coat, skin, s * 0.311, 0.421, 0.15, 0.076, 0.08, 0.08)
  }
  for (let i = 0; i < 3; i++)
    drum(
      coat,
      i === 1 ? 0xffba39 : red,
      0,
      0.72 + i * 0.046,
      0,
      0.246,
      0.254,
      0.055,
    )
  for (let i = 0; i < 6; i++)
    box(
      coat,
      i % 2 ? red : gold,
      -0.195 - i * 0.012,
      0.662 - i * 0.06,
      0.214,
      0.119,
      0.065,
      0.044,
    )
  // Silver sewing needle and a loose loop of scarlet thread.
  cord(
    coat,
    0xffebd1,
    [
      [0.31, 0.39, 0.15],
      [0.39, 0.7, 0.33],
      [0.46, 0.93, 0.5],
    ],
    0.018,
    true,
  )
  ring(coat, 0xffe6aa, 0.454, 0.92, 0.494, 0.048, 0.012, true).scale.y = 1.5
  cord(
    coat,
    0xff3932,
    [
      [0.454, 0.92, 0.5],
      [0.65, 0.83, 0.44],
      [0.68, 0.54, 0.39],
      [0.49, 0.37, 0.31],
      [0.385, 0.51, 0.245],
    ],
    0.016,
    true,
  )
  bake(coat)
  const head = group(body, 0, 1.116, 0)
  ball(head, hair, 0, 0.034, -0.061, 0.403, 0.404, 0.37)
  ball(head, skin, 0, -0.018, 0.059, 0.361, 0.34, 0.321)
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.356, -0.05, 0.048, 0.075, 0.096, 0.066)
    ball(head, 0xee7550, s * 0.207, -0.125, 0.318, 0.074, 0.035, 0.019)
    ball(head, ink, s * 0.135, -0.051, 0.367, 0.036, 0.061, 0.025)
    ball(
      head,
      0xfffbea,
      s * 0.135 + 0.011,
      -0.032,
      0.389,
      0.012,
      0.014,
      0.006,
      true,
    )
    ring(head, ink, s * 0.143, -0.052, 0.389, 0.119, 0.018)
    ring(head, gold, s * 0.143, -0.05, 0.394, 0.118, 0.008)
    for (let j = 0; j < 4; j++)
      ball(
        head,
        j % 2 ? curl : hair,
        s * (0.29 + j * 0.022),
        0.175 - j * 0.076,
        0.18 - j * 0.031,
        0.102,
        0.136,
        0.112,
      )
  }
  ball(head, skin, 0, -0.101, 0.385, 0.044, 0.032, 0.029)
  box(head, ink, 0, -0.036, 0.393, 0.07, 0.023, 0.021)
  for (let i = 0; i < 6; i++)
    ball(
      head,
      i % 2 ? curl : hair,
      -0.27 + 0.102 * i,
      0.188 + Math.cos(i) * 0.041,
      0.232,
      0.129,
      0.117,
      0.11,
    )
  const hat = group(head, 0, 0.253, -0.03)
  hat.rotation.z = -0.125
  ball(hat, felt, 0, 0, 0, 0.51, 0.063, 0.486)
  drum(hat, felt, 0, 0.164, 0, 0.201, 0.355, 0.343)
  drum(hat, red, 0, 0.102, 0, 0.299, 0.338, 0.095)
  drum(hat, gold, 0, 0.156, 0, 0.296, 0.302, 0.019)
  box(hat, gold, 0, 0.115, 0.313, 0.117, 0.089, 0.028)
  box(hat, brass, 0, 0.115, 0.332, 0.066, 0.048, 0.012)
  drum(hat, felt, -0.08, 0.41, 0, 0.095, 0.215, 0.24).rotation.z = 0.62
  drum(hat, felt, -0.238, 0.484, 0, 0.012, 0.118, 0.235).rotation.z = 1.7
  ball(hat, gold, -0.362, 0.47, 0, 0.039)
  bake(head)
  glow(body, 0.46, 0.94, 0.5, 0.38, 0xffac40)
  const feet = [-1, 1].map((s) => {
    const foot = group(g, s * 0.134, 0.21, 0)
    drum(foot, s === 1 ? red : cream, 0, -0.07, 0, 0.069, 0.061, 0.17)
    drum(foot, gold, 0, -0.084, 0, 0.069, 0.068, 0.035)
    ball(foot, 0x391c24, 0, -0.146, 0.041, 0.094, 0.069, 0.139)
    bake(foot)
    return foot
  })
  return {
    g,
    pose(t: number, walk: boolean, turn: number) {
      const stride = walk ? Math.sin(15 * t) : 0
      body.position.y = 0.019 * Math.sin(2.6 * t) + Math.abs(stride) * 0.047
      head.rotation.z = 0.055 * Math.sin(t * 1.52) + 0.19 * turn
      head.rotation.y = 0.18 * Math.sin(t * 1.1)
      feet.forEach((f, i) => (f.rotation.x = (i ? 1 : -1) * stride * 0.78))
    },
  }
}
