import * as T from 'three'

// Orthographic fallback for embedded viewers without WebGL. Use the same
// world matrices, triangle meshes, camera and hit targets as the GPU path.
export function software(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  let w = 0,
    h = 0,
    frame: ImageData,
    pixels: Uint32Array,
    depth: Float32Array
  const screen = new T.Matrix4(),
    world = new T.Matrix4()
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  const normal = new T.Vector3(),
    color = new T.Color()
  const light = new T.Vector3(-3, 12, -10).normalize()
  const rim = new T.Vector3(1, 5, 4).normalize()
  const space = new T.Matrix3()
  const projected = new T.Vector3()
  const gamma = Uint8Array.from({ length: 1025 }, (_, i) =>
    Math.min(255, 255 * Math.pow(i / 512, 1 / 2.2)),
  )
  const rgb = (r: number, g: number, b: number) =>
    0xff000000 |
    gamma[Math.min(1024, (512 * r) | 0)] |
    (gamma[Math.min(1024, (512 * g) | 0)] << 8) |
    (gamma[Math.min(1024, (512 * b) | 0)] << 16)

  function raster(area: number, tint: number) {
    const l = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x))),
      r = Math.min(w - 1, Math.floor(Math.max(a.x, b.x, c.x)))
    const top = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y))),
      bottom = Math.min(h - 1, Math.floor(Math.max(a.y, b.y, c.y)))
    if (l > r || top > bottom) return
    const ux = (c.y - a.y) / area,
      uy = (a.x - c.x) / area
    const vx = (a.y - b.y) / area,
      vy = (b.x - a.x) / area
    for (let y = top; y <= bottom; y++) {
      let u = ux * (l - a.x) + uy * (y - a.y),
        v = vx * (l - a.x) + vy * (y - a.y)
      for (
        let x = l, index = y * w + l;
        x <= r;
        x++, index++, u += ux, v += vx
      ) {
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue
        const z = a.z + u * (b.z - a.z) + v * (c.z - a.z)
        if (z >= depth[index]) continue
        pixels[index] = tint
        depth[index] = z
      }
    }
  }

  function mesh(
    m: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial | T.MeshStandardMaterial>,
  ) {
    const { position, normal: n, color: colors } = m.geometry.attributes
    const mat = m.material
    if (mat.transparent && mat.map) return
    const indices = m.geometry.index?.array
    world.multiplyMatrices(screen, m.matrixWorld)
    space.getNormalMatrix(m.matrixWorld)
    const flat = mat instanceof T.MeshBasicMaterial
    const count = indices?.length ?? position.count
    for (let i = 0; i < count; i += 3) {
      const j = indices?.[i] ?? i
      a.fromBufferAttribute(position, j).applyMatrix4(world)
      b.fromBufferAttribute(position, indices?.[i + 1] ?? i + 1).applyMatrix4(
        world,
      )
      c.fromBufferAttribute(position, indices?.[i + 2] ?? i + 2).applyMatrix4(
        world,
      )
      const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
      if (Math.abs(area) < 0.001 || (area > 0 && mat.side !== T.DoubleSide))
        continue
      if (colors) color.fromBufferAttribute(colors, j)
      else color.copy(mat.color)
      if (mat.map) color.multiply(new T.Color(0x55dfd5))
      if (!flat) {
        normal.fromBufferAttribute(n, j).applyNormalMatrix(space)
        const sun = Math.max(0, normal.dot(light)),
          fill = Math.max(0, normal.dot(rim))
        color.r *= 0.39 + 0.95 * sun + 0.24 * fill
        color.g *= 0.34 + 0.67 * sun + 0.38 * fill
        color.b *= 0.47 + 0.4 * sun + 0.71 * fill
      }
      raster(area, rgb(color.r, color.g, color.b))
    }
  }
  function render(scene: T.Scene, camera: T.OrthographicCamera) {
    pixels.fill(0)
    depth.fill(Infinity)
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
    screen
      .set(w / 2, 0, 0, w / 2, 0, -h / 2, 0, h / 2, 0, 0, 1, 0, 0, 0, 0, 1)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse)
    scene.traverseVisible((o) => {
      if (o instanceof T.Mesh) mesh(o)
    })
    ctx.putImageData(frame, 0, 0)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    scene.traverseVisible((o) => {
      if (!(o instanceof T.Sprite)) return
      const { x, y, z } = projected
        .setFromMatrixPosition(o.matrixWorld)
        .applyMatrix4(screen)
      const radius =
        ((o.scale.x * camera.zoom * w) / (camera.right - camera.left)) * 0.5
      if (radius < 1 || z > depth[(y | 0) * w + (x | 0)] + 0.008) return
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
      gradient.addColorStop(0, o.material.color.getStyle())
      gradient.addColorStop(1, '#00000000')
      ctx.globalAlpha = o.material.opacity * 0.58
      ctx.fillStyle = gradient
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    })
    ctx.restore()
  }
  return {
    render,
    resize(width: number, height: number) {
      const density = Math.min(1.6, 1550 / Math.max(width, height))
      w = canvas.width = Math.round(width * density)
      h = canvas.height = Math.round(height * density)
      frame = ctx.createImageData(w, h)
      pixels = new Uint32Array(frame.data.buffer)
      depth = new Float32Array(w * h)
    },
  }
}
