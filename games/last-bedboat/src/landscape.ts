// The campus far below is painted in layers behind the 3D room.
export function paintSky(canvas: HTMLCanvasElement) {
  const scale = Math.min(2, window.devicePixelRatio)
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  canvas.width = w * scale
  canvas.height = h * scale
  const c = canvas.getContext('2d')!
  c.scale(scale, scale)
  let seed = 127
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const gradient = c.createLinearGradient(0, 0, 0, h)
  ;['#100f26', '#212144', '#424477', '#a66982', '#292441', '#111126'].forEach(
    (col, i) => gradient.addColorStop([0, 0.27, 0.54, 0.73, 0.89, 1][i], col),
  )
  c.fillStyle = gradient
  c.fillRect(0, 0, w, h)
  function mist(x: number, y: number, r: number, col: string) {
    const cloud = c.createRadialGradient(x, y, 0, x, y, r)
    cloud.addColorStop(0, col)
    cloud.addColorStop(1, col.slice(0, 7) + '00')
    c.fillStyle = cloud
    c.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  mist(0.53 * w, 0.43 * h, 0.45 * w, '#3b86a359')
  for (let i = 0; i < 380; i++) {
    const x = rand() * w,
      y = rand() * h * 0.683
    c.fillStyle = rand() < 0.3 ? '#ffcfa5aa' : '#d5e5ff83'
    c.beginPath()
    c.arc(x, y, 0.23 + rand() * 0.83, 0, Math.PI * 2)
    c.fill()
    if (i % 19 === 0) {
      mist(x, y, 12, '#ffc07958')
      c.fillStyle = '#ffedcdba'
      c.fillRect(x - 2.7, y - 0.45, 5.4, 0.9)
      c.fillRect(x - 0.47, y - 4, 0.94, 8)
    }
  }
  for (let i = 0; i < 64; i++) {
    c.save()
    c.translate(w * rand(), h * (0.34 + 0.42 * rand()))
    c.scale(1, 0.11 + 0.24 * rand())
    mist(0, 0, (0.044 + rand() * 0.14) * w, '#f3bfd217')
    c.restore()
  }
  function tower(x: number, y: number, r: number, tone: string, n: number) {
    c.fillStyle = tone
    c.fillRect(x - r, y, 2 * r, h - y)
    c.fillRect(x - r * 1.14, y, r * 2.28, r * 0.24)
    c.beginPath()
    c.moveTo(x - r * 1.28, y)
    c.quadraticCurveTo(x - r * 0.44, y - 0.73 * r, x, y - r * 3.54)
    c.quadraticCurveTo(x + r * 0.44, y - 0.73 * r, x + r * 1.28, y)
    c.fill()
    c.fillRect(x - 0.65, y - r * 4.06, 1.3, 1.02 * r)
    c.beginPath()
    c.moveTo(x, y - r * 4.06)
    c.lineTo(x + r * 0.79, y - r * 3.83)
    c.lineTo(x, y - r * 3.64)
    c.fill()
    for (let i = 0; i < 6; i++)
      for (const d of [-0.52, 0, 0.52]) {
        if (rand() < 0.46) continue
        const u = x + r * d,
          v = y + r * (0.61 + i * 0.69)
        c.fillStyle = rand() < 0.55 ? '#ffcd7866' : '#ffb35a45'
        c.fillRect(u, v, 0.117 * r, 0.287 * r)
        mist(u, v, 0.46 * r, '#ffb05827')
      }
    if (n === 0) mist(x, y, r * 2, '#ac8ead24')
  }
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 39; j++) {
      const x = w * rand(),
        d = Math.abs(x / w - 0.5)
      const y = h * (0.84 + i * 0.09 - d * rand() * 0.542)
      tower(
        x,
        y,
        (0.008 + rand() * 0.014) * (1 + i * 0.36) * h,
        ['#54436a', '#362f52', '#201e3c'][i],
        i,
      )
    }
    mist(w * 0.51, h * 0.8, w * 0.41, '#71679a4a')
  }
  tower(w * 0.043, h * 0.57, h * 0.037, '#1c1c38', 1)
  tower(w * 0.97, h * 0.51, h * 0.042, '#1f203e', 1)
  const dark = c.createLinearGradient(0, h * 0.53, 0, h)
  dark.addColorStop(0, '#100e2200')
  dark.addColorStop(0.83, '#100e22b8')
  dark.addColorStop(1, '#0c0a1dfc')
  c.fillStyle = dark
  c.fillRect(0, 0, w, h)
}
