import * as T from 'three'

import { glow, group, shadow, student } from './models'
import { bedroom, workshop } from './rooms'
import {
  cup,
  type Game,
  joins,
  moon,
  paths,
  type Point,
  reachable,
  seam,
} from './rules'
import {
  bed,
  channels,
  home,
  schoolbooks,
  sleepingMoon,
  teacup,
} from './school'
import { software } from './software'

const v = (p: Point) => new T.Vector3(...p)
const up = new T.Vector3(0, 1, 0)
const smooth = (t: number) => t * t * (3 - 2 * t)
const edge = (i: number) => new T.Vector3(i === 2 ? 0 : -1, 0, i === 2 ? 1 : 0)
const end = (i: number) => v(paths[i].at(-1)!)
const mid = (i: number) => end(i).addScaledVector(edge(i), 0.5)
const other = (i: number) => v(paths[i + 1][0]).addScaledVector(edge(i), -0.5)

function ribbon(i: number) {
  const first = mid(i),
    last = other(i),
    dir = edge(i)
  const curve = new T.CubicBezierCurve3(
    first,
    first.clone().addScaledVector(dir, 0.58).addScaledVector(up, 0.17),
    last.clone().addScaledVector(dir, -0.58).addScaledVector(up, 0.21),
    last,
  )
  const g = new T.Group()
  const side = new T.Vector3().crossVectors(dir, up)
  // Give the cloth a half-bank. A flat strip would be edge-on in the
  // second alignment, where its projected width follows the stream.
  const point = (t: number, k: number) => {
    const across = side.clone()
    if (i === 1) across.x -= 1.84 * Math.sin(Math.PI * t)
    return curve.getPoint(t).addScaledVector(across.normalize(), k)
  }
  const verts: number[] = [],
    idx: number[] = []
  for (let n = 0; n <= 36; n++) {
    for (const k of [-0.36, 0.36]) verts.push(...point(n / 36, k).toArray())
    const a = 2 * n
    if (n) idx.push(a - 2, a - 1, a, a, a - 1, a + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setIndex(idx)
  const material = new T.MeshBasicMaterial({
    color: 0x47e9e9,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.83,
  })
  g.add(new T.Mesh(geo, material))
  for (const s of [-1, 1]) {
    const thread = Array.from({ length: 45 }, (_, n) =>
      point(n / 44, s * (0.36 + 0.044 * Math.cos(n * 1.6))).addScaledVector(
        up,
        0.063 * Math.sin(n * 1.6),
      ),
    )
    g.add(
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(thread), 96, 0.042, 6),
        new T.MeshBasicMaterial({ color: 0xff383c }),
      ),
    )
  }
  const sparkle = new T.Mesh(
    new T.SphereGeometry(0.044),
    new T.MeshBasicMaterial({ color: 0xfffbc3 }),
  )
  g.add(sparkle)
  return {
    g,
    curve,
    update(t: number) {
      sparkle.position.copy(point(t % 1, 0.14)).y += 0.035
    },
  }
}
const vec = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

export function renderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  const renderer = context
    ? new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
    : null
  const fallback = renderer ? null : software(canvas)
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120)
  if (renderer) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
  }
  scene.add(new T.HemisphereLight(0xffe6e2, 0xa295ed, 1.66))
  const key = new T.DirectionalLight(0xffe0b0, 2.52)
  key.position.set(-7, 13, -8)
  key.castShadow = true
  Object.assign(key.shadow.camera, {
    left: -10,
    right: 10,
    top: 10,
    bottom: -10,
    far: 48,
  })
  key.shadow.mapSize.set(1536, 1536)
  key.shadow.normalBias = 0.021
  key.shadow.bias = -0.00015
  key.target.position.set(-4, 1, 2)
  scene.add(key, key.target)
  const rim = new T.DirectionalLight(0xaccfff, 1.82)
  rim.position.set(1, 5, 4)
  scene.add(rim)
  const loft = workshop(),
    room = bedroom()
  const roomCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
  for (const interior of [loft, room]) {
    const lamp = new T.DirectionalLight(0xffdb9e, 2.38)
    lamp.position.set(-4, 7, 5)
    lamp.castShadow = true
    lamp.shadow.normalBias = 0.021
    lamp.shadow.mapSize.set(1024, 1024)
    interior.root.add(lamp, new T.HemisphereLight(0xfff0f3, 0xda98a5, 1.53))
  }
  const shelf = schoolbooks(scene)
  const showClock = channels(scene)
  home(scene)
  const { boat, sail } = bed(scene)
  const porcelain = teacup(scene)
  const lunar = sleepingMoon(scene)
  const steam = Array.from({ length: 13 }, () =>
    glow(scene, 0, 0, 0, 0.19, 0xffd67b, 0.95),
  )
  const flow = water(scene)
  const pupil = student(scene)
  const under = shadow(scene, 0, 0.026, 0, 1.12, 0.816)
  const bridges = [ribbon(1), ribbon(2)]
  const stitches = [1, 2].map((i) => {
    const knot = group(scene)
    knot.position.copy(mid(i))
    knot.rotation.y = i === 1 ? 0 : Math.PI / 2
    for (const z of [-0.25, 0, 0.25])
      for (const sign of [-1, 1]) {
        const cross = new T.Mesh(
          new T.BoxGeometry(0.265, 0.04, 0.043),
          new T.MeshBasicMaterial({ color: 0xff3847 }),
        )
        cross.position.set(0, 0.05, z)
        cross.rotation.y = sign * 0.71
        knot.add(cross)
      }
    return knot
  })
  bridges.forEach((b) => scene.add(b.g))
  const spark = glow(scene, 0, 0, 0, 1.35, 0x6cfff5, 0.92)
  const endGlints = paths.slice(0, 3).flatMap((_, i) =>
    [mid(i), other(i)].map((pos) => {
      const dot = glow(
        scene,
        pos.x,
        pos.y + 0.12,
        pos.z,
        0.35,
        i ? 0x79ffff : 0xffdc66,
        0.98,
      )
      return dot
    }),
  )
  const positions = new Float32Array(150 * 3)
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = Math.random() * 16 - 12
    positions[i + 1] = Math.random() * 11 - 5
    positions[i + 2] = Math.random() * 13 - 4
  }
  const dustGeometry = new T.BufferGeometry()
  dustGeometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  const dust = new T.Points(
    dustGeometry,
    new T.PointsMaterial({
      color: 0xffda86,
      size: 2,
      transparent: true,
      opacity: 0.75,
    }),
  )
  scene.add(dust)
  let width = 0,
    height = 0
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (fallback) fallback.resize(width, height)
    renderer?.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer?.setSize(width, height, false)
  }
  resize()
  // Fit the projected bounds throughout the orbit, without changing elevation.
  const bounds = [
    [0, 0, 0, 1.17, -1.7, 1.99],
    [0, 0, -2, 0.67, -0.29, 0],
    [-3, 2, 0, 0.87, -0.33, 1.95],
    [-5, 2, 0, 0.7, -0.42, 0.09],
    [-3.84, 2, 0, 0.6, -2.62, 0],
    [-7, 1, 1, 0.68, -0.46, 0.12],
    [-8, 1, 1.38, 0.84, -2.68, 0.17],
    [-8, 1, 3, 0.68, -0.46, 0.12],
    [-7, 2, 5, 0.65, -0.42, 0.12],
    [-7, 2, 7.36, 1.25, -2.67, 2.64],
  ]
  function orbit(q: number, leave: number, moonlight: number) {
    const a = ((q + 0.5) * Math.PI) / 2,
      cs = Math.cos(a),
      sn = Math.sin(a)
    const forward = vec(sn * Math.SQRT2, 1, cs * Math.SQRT2).normalize(),
      right = vec(cs, 0, -sn)
    const sky = new T.Vector3().crossVectors(forward, right)
    const fit = (hide: boolean) => {
      let l = Infinity,
        b = Infinity,
        r = -Infinity,
        t = -Infinity
      for (const [x, y, z, rad, floor, top] of bounds.slice(hide ? 2 : 0)) {
        const p = vec(x, y, z)
        const u = p.dot(right),
          v = p.dot(sky)
        l = Math.min(l, u - rad)
        r = Math.max(r, u + rad)
        b = Math.min(b, v + floor * 0.817 - 0.14)
        t = Math.max(t, v + top * 0.817 + 0.16)
      }
      const sphere = v(moon)
      if (hide) {
        const mix = (a: number, b: number) => a + (b - a) * moonlight
        l = mix(l, Math.min(l, sphere.dot(right) - 0.68))
        r = mix(r, Math.max(r, sphere.dot(right) + 0.68))
        t = mix(t, Math.max(t, sphere.dot(sky) + 0.62))
      }
      const top = height < 500 ? 52 : width < 580 ? 98 : 94
      const bottom = height < 500 ? 83 : width < 580 ? 156 : 132
      const zoom = Math.min(
        (width * 0.91) / (r - l),
        Math.max(height * 0.47, height - top - bottom) / (t - b),
      )
      return {
        x: (l + r) * 0.5,
        y: (t + b) * 0.5 - ((bottom - top) * 0.5) / zoom,
        zoom,
      }
    }
    const a1 = fit(false),
      a2 = fit(true)
    const mix = (u: number, v: number) => u * (1 - leave) + v * leave
    const scale = mix(a1.zoom, a2.zoom)
    camera.left = -(camera.right = width / (2 * scale))
    camera.bottom = -(camera.top = height / (2 * scale))
    const center = right
      .multiplyScalar(mix(a1.x, a2.x))
      .addScaledVector(sky, mix(a1.y, a2.y))
    camera.position.copy(center).addScaledVector(forward, 35)
    camera.zoom = 1
    camera.lookAt(center)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return Math.atan2(sn, cs)
  }
  function screen(p: T.Vector3) {
    const pos = p.clone().project(camera)
    return { x: ((pos.x + 1) * width) / 2, y: ((1 - pos.y) * height) / 2 }
  }
  function route(s: Game) {
    const points = [v(paths[1][0])]
    for (let i = 1; i <= reachable(s); i++) {
      for (const p of paths[i].slice(1)) points.push(v(p))
      if (i === reachable(s)) break
      if (s.thread === i && !joins(s.view, i)) {
        points.push(...bridges[i - 1].curve.getPoints(8))
      }
      points.push(v(paths[i + 1][0]))
    }
    return points
  }
  function draw(
    s: Game,
    t: number,
    animation: {
      q: number
      boarding: number
      voyage: number
      turn: number
      brewing: number
      ticks: number
      closeup: boolean
      zoom: number
      release: number
    },
  ) {
    const {
      q,
      boarding,
      voyage,
      turn,
      brewing,
      ticks,
      closeup,
      zoom: focus,
      release,
    } = animation
    const failed = !s.home
    const indoors = s.clock === 'inside' || closeup
    if (indoors) {
      const target = closeup ? room : loft
      const zoom = Math.max(
        7.7 / width,
        6.14 / Math.max(164, height - (height < 500 ? 108 : 198)),
      )
      roomCam.left = -(roomCam.right = (width * zoom) / 2)
      roomCam.bottom = -(roomCam.top = (height * zoom) / 2)
      const midY = 1.48 - zoom * (height < 500 ? 14 : 32)
      roomCam.position.set(
        Math.sin(t * 0.34) * 1.32 + (closeup ? 2.45 : -1.44),
        midY + 4.4,
        13.4,
      )
      roomCam.lookAt(0, midY, 0)
      roomCam.zoom = 1 - 0.28 * focus
      roomCam.updateProjectionMatrix()
      if (closeup) room.pose(t)
      else loft.pose(t, ticks, release)
      if (renderer) renderer.render(target.root, roomCam)
      else fallback!.render(target.root, roomCam)
      return
    }
    const leave = s.aboard ? smooth(Math.max(0, boarding * 4 - 3)) : 0
    const angle = orbit(q, leave, 1 - brewing)
    showClock(s.clock === 'stuck')
    if (focus) {
      const target = s.home ? vec(-7, 2.4, 6.6) : vec(-8, 0.1, 1.36)
      const location = target.project(camera)
      const offset = vec(
        location.x * camera.right * focus,
        location.y * camera.top * focus,
        0,
      ).applyQuaternion(camera.quaternion)
      camera.position.add(offset)
      camera.updateMatrixWorld()
    }
    camera.zoom = 1 + 1.6 * focus
    camera.updateProjectionMatrix()
    porcelain.visible = brewing < 0.85
    porcelain.rotation.y = angle + 0.13
    porcelain.scale.setScalar(
      1 - smooth(Math.max(0, Math.min(1, (brewing - 0.41) / 0.44))),
    )
    const caught = smooth(Math.min(1, brewing * 2.35))
    lunar.visible = leave > 0 && caught < 1
    lunar.position.lerpVectors(
      v(moon),
      v(cup).addScaledVector(up, -0.35),
      caught,
    )
    lunar.quaternion.copy(camera.quaternion)
    lunar.scale.setScalar(leave * (1 - caught))
    steam.forEach((star, i) => {
      const u = brewing * 1.53 - i * 0.033
      star.visible = u >= 0 && u < 1
      if (star.visible) {
        const a = i * 2.43 + u
        star.position
          .copy(v(cup))
          .add(
            vec(
              Math.sin(a) * u,
              1.3 * Math.sin(u * Math.PI) - 0.26,
              Math.cos(a) * u,
            ),
          )
        star.scale.setScalar(0.32 * Math.sin(u * Math.PI))
      }
    })
    flow(t, brewing, voyage > 0)
    sail.scale.setScalar(1 - 0.51 * leave)
    shelf.position.y = -leave * 12
    shelf.visible = leave < 1
    dust.position.y = 0.38 * Math.sin(t * 0.43)
    dust.rotation.y = 0.041 * Math.sin(t * 0.27)
    const stitch = seam(s.view)
    bridges.forEach((b, k) => {
      stitches[k].visible =
        s.thread === k + 1 && joins(s.view, k + 1) && Math.abs(turn) < 0.01
      b.g.visible =
        s.thread === k + 1 && (!joins(s.view, k + 1) || Math.abs(turn) > 0.01)
      b.update(t * 0.47)
    })
    const join =
      s.clock === 'stuck'
        ? undefined
        : s.aboard
          ? s.brewed
            ? stitch
            : undefined
          : joins(s.view, 0)
            ? 0
            : undefined
    spark.visible = join !== undefined && turn === 0 && s.thread !== join
    if (join !== undefined) spark.position.copy(mid(join)).y += 0.118
    spark.scale.setScalar(1.05 + Math.sin(4 * t) * 0.2)
    endGlints.forEach((dot, i) => {
      dot.visible = s.clock === 'free' && (s.aboard ? i > 1 && s.brewed : i < 2)
      dot.scale.setScalar(0.52 + 0.128 * Math.cos(3 * t + i))
    })
    const launch = v(paths[1][0])
    boat.position.copy(launch)
    boat.rotation.y = 0
    if (voyage > 0) {
      const pts = route(s)
      const u =
        (failed ? Math.sin(voyage * Math.PI) : smooth(voyage)) *
        (pts.length - 1)
      const j = Math.min(Math.floor(u), pts.length - 2)
      boat.position.lerpVectors(pts[j], pts[j + 1], u - j)
      const corner = pts.findIndex((p) => p.x === -8 && p.z === 1)
      if (corner !== -1)
        boat.rotation.y =
          (Math.PI / 2) * smooth(Math.min(1, Math.max(0, u - corner + 0.5)))
      if (failed)
        boat.position.y -= 0.36 * Math.pow(Math.sin(voyage * Math.PI), 20)
    }
    boat.position.y += 0.038 + 0.026 * Math.sin(t * 2.7)
    boat.rotation.z = 0.034 * Math.sin(t * 2.23)
    boat.rotation.x = 0.021 * Math.cos(t * 2.16)
    const walking = s.aboard && boarding < 0.74
    const actor = pupil.g
    const sitting = s.aboard
      ? smooth(Math.min(1, Math.max(0, (boarding - 0.53) * 4.8)))
      : 0
    actor.scale.setScalar(1 - 0.23 * sitting)
    const place = boat.position
      .clone()
      .add(vec(-0.22, 0.401, -0.09).applyAxisAngle(up, boat.rotation.y))
    if (!s.aboard) actor.position.set(0, 0.01, 0)
    else if (walking) {
      const u = (boarding / 0.74) * 3
      const j = Math.floor(u)
      actor.position.lerpVectors(
        v(paths[0][j]),
        j === 2 ? place : v(paths[0][j + 1]),
        u - j,
      )
      actor.position.y += Math.sin(Math.PI * (u - j)) * (j === 2 ? 0.18 : 0.033)
    } else actor.position.copy(place)
    const look =
      smooth(Math.min(1, boarding / 0.14)) -
      smooth(Math.min(1, Math.max(0, (boarding - 0.59) / 0.19)))
    actor.rotation.set(
      -0.19,
      angle + 0.32 + look * (-Math.PI - angle - 0.32),
      0,
      'YXZ',
    )
    pupil.pose(t, walking, turn)
    under.visible = !s.aboard || boarding < 0.5
    under.position.copy(actor.position)
    under.position.y = 0.018
    if (s.home && voyage > 0.86) {
      actor.scale.multiplyScalar(1 - smooth((voyage - 0.86) / 0.14))
      boat.scale.copy(actor.scale).multiplyScalar(1 / 0.77)
    } else boat.scale.setScalar(1)
    if (renderer) renderer.render(scene, camera)
    else fallback!.render(scene, camera)
    return {
      house: screen(vec(-7, 3, 7.36)),
      clock: screen(vec(-8, 0.1, 1.36)),
      cup: screen(v(cup)),
      moon: screen(v(moon)),
      bed: screen(launch.addScaledVector(up, 0.5)),
      stitch: join === undefined ? undefined : screen(mid(join)),
      student: screen(actor.position.clone().addScaledVector(up, 0.89)),
    }
  }
  return { draw, resize }
}

// A repeating hand-painted strip follows the tangent of each gutter.
function water(scene: T.Scene) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const p = c.getContext('2d')!
  const gradient = p.createLinearGradient(0, 0, 0, 256)
  for (const [u, color] of [
    [0, '#136c89'],
    [0.11, '#1da9b4'],
    [0.31, '#70edda'],
    [0.73, '#47dfd6'],
    [0.91, '#25b7bd'],
    [1, '#166a92'],
  ] as const)
    gradient.addColorStop(u, color)
  p.fillStyle = gradient
  p.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 34; i++) {
    p.beginPath()
    p.ellipse(
      (i * 97) % 256,
      (i * 139) % 256,
      6 + (i % 23),
      1 + (i % 3) * 0.51,
      0.03,
      0,
      Math.PI * 2,
    )
    p.fillStyle = i % 4 ? '#17609126' : '#e6fff6cb'
    p.fill()
  }
  const map = new T.CanvasTexture(c)
  map.wrapS = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshBasicMaterial({ map })
  const floor = new T.PlaneGeometry(1.002, 1.002)
  const channels = group(scene)
  for (const [i, row] of paths.entries()) {
    if (!i) continue
    for (const [x, y, z] of row) {
      const o = new T.Mesh(floor, mat)
      o.position.set(x, y + 0.008, z)
      o.rotation.order = 'YXZ'
      o.rotation.x = -Math.PI / 2
      o.rotation.y = i === 3 || (i === 2 && x === -8) ? -Math.PI / 2 : Math.PI
      channels.add(o)
    }
  }
  const foam = Array.from({ length: 12 }, () =>
    glow(channels, 0, 0, 0, 0.095, 0xfbffe8, 0.75),
  )
  let prev = 0
  return (time: number, fill: number, running: boolean) => {
    channels.visible = fill > 0.42
    mat.color.setScalar(
      0.15 + 0.85 * smooth(Math.min(1, Math.max(0, (fill - 0.42) / 0.55))),
    )
    map.offset.x -= (time - prev) * (running ? 0.86 : 0.22)
    prev = time
    for (const [i, bubble] of foam.entries()) {
      const u = (time * 1.32 + i * 0.41) % 1
      bubble.position
        .copy(mid((i % 2) + 1))
        .addScaledVector(edge((i % 2) + 1), 0.093 * u)
      bubble.position.y -= u * 0.57
      bubble.position.z += i % 2 === 0 ? 0.34 * Math.sin(i) : 0
      bubble.position.x += i % 2 === 1 ? 0.34 * Math.sin(i) : 0
      bubble.material.opacity = (1 - u) * 0.7
    }
  }
}
