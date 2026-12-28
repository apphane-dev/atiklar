import './style.css'

import { action, atom, effect, wrap } from '@reatom/core'

import { paintSky } from './landscape'
import { renderer } from './render'
import {
  act,
  aligned,
  canBrew,
  type Game,
  hint,
  joins,
  type Move,
  reachable,
  seam,
  start,
} from './rules'
const el = (id: string) => document.getElementById(id)!
const button = (id: string) => el(id) as HTMLButtonElement
const canvas = el('world') as HTMLCanvasElement
const scene = renderer(canvas)

const repaint = () => {
  scene.resize()
  paintSky(el('sky') as HTMLCanvasElement)
}
window.onresize = repaint
repaint()

const initial = () =>
  start(canvas.clientWidth < canvas.clientHeight * 0.92 ? 1 : 2)
const player = atom(initial(), 'academy.student')
const firstLine =
  'At nine, the beds sail home. My cat will be waiting. Why did the clock stop when I mended my quilt?'
const note = atom(firstLine, 'academy.note')
const speaker = atom('Tansy · First-year mender', 'academy.speaker')
const home = atom(false, 'academy.home')
const say = (line: string, who = 'Tansy') => {
  speaker.set(who)
  note.set(line)
}
const sound = atom(true, 'academy.sound')
const locked = atom(false, 'academy.busy')
let audio: AudioContext | undefined
function chime(notes: number[]) {
  if (!sound() || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  for (const [i, n] of notes.entries()) {
    const a = audio,
      osc = a.createOscillator(),
      gain = a.createGain()
    const time = a.currentTime + 0.115 * i
    osc.frequency.value = 440 * 2 ** (n / 12)
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(0.054, time + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.8)
    osc.connect(gain)
    gain.connect(a.destination)
    osc.start(time)
    osc.stop(time + 0.85)
  }
}
let orbit = player().view
let drag: { x: number; y: number; base: number } | undefined
let motion:
  | {
      before: Game
      key: Move
      start: number
      seconds: number
      from: number
      to: number
    }
  | undefined
let last: ReturnType<typeof scene.draw>
const now = () => performance.now() / 1000
const reset = action(() => {
  home.set(false)
  canvas.style.opacity = '1'
  motion = undefined
  drag = undefined
  orbit = initial().view
  locked.set(false)
  player.set(initial())
  say(firstLine, 'Tansy · First-year mender')
}, 'academy.reset')

const play = action((key: Move) => {
  if (locked() || drag || home()) return
  const s = player(),
    next = act(s, key)
  if (typeof next === 'string') {
    say(next)
    chime([-9])
    return
  }
  player.set(next)
  if (key === 'stitch') {
    chime(next.thread ? [2, 9, 14] : [9, 2])
    say(
      next.thread
        ? 'One stitch. That should hold these two ends together.'
        : 'I have my thread back.',
    )
    return
  }
  locked.set(true)
  const turn = key === 'right' ? 1 : key === 'left' ? -1 : 0
  const seconds = turn
    ? s.clock === 'inside'
      ? 0.43
      : 0.69
    : key === 'board'
      ? 2.17
      : key === 'brew'
        ? 1.65
        : key === 'pull'
          ? 1.55
          : key === 'inspect'
            ? 0.92
            : next.home
              ? 5.75
              : reachable(s) === 2
                ? 3.5
                : 2.05
  motion = {
    before: s,
    key,
    start: now(),
    from: orbit,
    to: turn && s.clock !== 'inside' ? s.view + turn : orbit,
    seconds,
  }
  if (turn) chime(s.clock === 'inside' ? [-9, -5] : [0, 5])
  if (key === 'inspect') chime([0, 5, 12])
  if (key === 'pull') chime([-12, -5, 0, 4, 7, 12, 16, 19, 24])
  if (key === 'board') {
    say(
      'The river ran dry while the clock was stuck. I’ll have to brew some moon tea.',
    )
    chime([0, 4, 7, 12])
  }
  if (key === 'brew') {
    say('One sleepy moon, steeped in starlight…')
    chime([3, 5, 10, 14, 17, 22])
  }
  if (key === 'sail') {
    say('Hold on to your hat!', 'Pip · Clockkeeper')
    chime([12, 19, 24, 12])
  }
}, 'academy.play')

function arrived(key: Move) {
  const s = player(),
    pip = 'Pip · Clockkeeper'
  if (s.home) {
    chime([0, 4, 7, 12, 16, 19, 24])
    home.set(true)
    say(
      'I promised Marmalade I’d be home by nine. Luckily, I was the one who set the clock.',
    )
  } else if (key === 'inspect') {
    say(
      'Your spell stitched the quilt to my clock! Make the hands look like one to free the thread.',
      pip,
    )
  } else if (s.clock === 'inside') {
    say(
      aligned(s.ticks)
        ? 'One hand, one loop. Quick, before it slips!'
        : 'The red hand moves three marks for every one the black hand moves.',
      pip,
    )
  } else if (key === 'pull') {
    say(
      'Keep that thread. Here, if two things look joined, they are joined. Even books and beds.',
      pip,
    )
  } else if (s.clock === 'stuck') {
    say('That red thread on the clock… it’s the same colour as my quilt!')
  } else if (key === 'sail') {
    chime([4, 0, -5])
    say(
      reachable(s) === 2
        ? 'We ran out of river at the clock. How can I keep that first join when I turn?'
        : 'Back where I started. There’s a gap just ahead of my bed.',
    )
  } else if (key === 'brew') {
    say(
      'The pipes are full! One ring sends a bed all the way home, if the water runs unbroken.',
      pip,
    )
  } else if (s.aboard && !s.brewed) {
    say(
      canBrew(s.view)
        ? 'A moon in a teacup. Just like the picture in my potions book.'
        : 'Mum’s recipe calls for a cup of moonlight. I’ll have to catch the moon’s reflection.',
    )
  } else if (!s.aboard) {
    if (joins(s.view, 0)) chime([7, 14])
    say(
      joins(s.view, 0)
        ? 'The last book touches my bed. I could walk right across!'
        : 'The books don’t quite reach my bed. Maybe from another angle…',
    )
  } else if (reachable(s) === 3) {
    chime([4, 7, 12, 19])
    say('Marmalade’s window! I can see the river running all the way home.')
  } else if (seam(s.view)) {
    chime([7, 14])
    say(
      s.thread
        ? 'The stitch held. There’s another gap somewhere.'
        : 'These two ends meet. I’ve got enough thread for one stitch.',
    )
  } else
    say(
      s.thread
        ? 'It held! Even from here, the water runs along the thread.'
        : 'Two gaps, one thread. I can only sew edges that touch.',
    )
}

function primary(): Move {
  const s = player()
  if (s.clock !== 'free') return s.clock === 'stuck' ? 'inspect' : 'pull'
  return s.aboard ? (s.brewed ? 'sail' : 'brew') : 'board'
}
const actions: Move[] = [
  'left',
  'right',
  'inspect',
  'pull',
  'board',
  'brew',
  'stitch',
  'sail',
]
effect(() => {
  const s = player()
  el('speaker').textContent = speaker()
  el('message').textContent = note()
  el('place').textContent = home()
    ? 'Lamplight Lane'
    : s.clock === 'inside'
      ? 'Latchmere · Clock Tower'
      : 'Latchmere Academy'
  document.querySelector('h1')!.textContent = home()
    ? 'Home by Nine'
    : s.clock === 'inside'
      ? 'The Clockkeeper’s Loft'
      : 'The Last Bedboat'
  el('again').hidden = !home()
  for (const key of actions) {
    const node = button(key)
    node.hidden =
      home() ||
      !(
        key === 'left' ||
        key === 'right' ||
        key === primary() ||
        (key === 'stitch' && s.brewed)
      )
    node.disabled = locked()
  }
  el('stitch').querySelector('span')!.textContent =
    s.thread && s.thread === seam(s.view) ? 'Unsew' : 'Sew'
  el('hint').hidden = home()
  button('sound').setAttribute('aria-pressed', String(sound()))
  el('waves').style.display = sound() ? '' : 'none'
  canvas.setAttribute(
    'aria-label',
    home()
      ? 'Tansy and Marmalade at home'
      : s.clock === 'inside'
        ? 'Turn the gears to untangle the thread.'
        : 'Rotate the floating dormitory to join the paths.',
  )
  canvas.dataset.view = String(s.view)
  canvas.dataset.busy = String(locked())
}, 'academy.hud')

function frame() {
  const t = now(),
    s = player()
  let brewing = s.brewed ? 1 : 0,
    boarding = s.aboard ? 1 : 0,
    voyage = s.home ? 1 : 0,
    turn = drag ? orbit - drag.base : 0,
    ticks = s.ticks
  let shown = s,
    closeup = home(),
    zoom = 0,
    release = 0
  if (motion) {
    const u = Math.min(1, (t - motion.start) / motion.seconds)
    const { key, from, to } = motion
    if (key === 'board') boarding = u
    else if (key === 'brew') brewing = u
    else if (key === 'sail' && !s.home) voyage = u
    else if (key === 'inspect' || key === 'pull' || key === 'sail') {
      // Cross between the cutaway and its tower through the same window.
      const cut = key === 'sail' ? 0.91 : key === 'pull' ? 0.69 : 0.5
      const progress = u / cut
      if (key === 'sail') {
        voyage = Math.min(1, progress)
        closeup = u >= cut
      } else if (u < cut) shown = motion.before
      if (key === 'pull') release = Math.min(1, progress * 1.27)
      zoom =
        u < cut
          ? Math.pow(progress, key === 'sail' ? 14 : 3)
          : Math.pow((1 - u) / (1 - cut), 3)
    } else if (key === 'left' || key === 'right') {
      const blend = u * u * (3 - 2 * u)
      if (s.clock === 'inside')
        ticks += (key === 'right' ? -1 : 1) * (1 - blend)
      else orbit = from + (to - from) * blend
      turn = Math.sin(u * Math.PI)
    }
    if (u >= 1) {
      motion = undefined
      orbit = s.view
      turn = 0
      locked.set(false)
      arrived(key)
    }
  }
  canvas.style.opacity = String(1 - zoom * zoom)
  last = scene.draw(shown, t, {
    q: orbit,
    boarding,
    voyage,
    turn,
    brewing,
    ticks,
    closeup,
    zoom,
    release,
  })
  const mark = el('mark')
  const spot =
    last &&
    (s.clock === 'stuck'
      ? last.clock
      : s.aboard
        ? s.brewed && !s.thread
          ? last.stitch
          : undefined
        : joins(s.view, 0)
          ? last.bed
          : undefined)
  mark.hidden = !spot || locked() || !!drag
  if (spot && !mark.hidden) {
    mark.style.left = spot.x + 'px'
    mark.style.top = spot.y - (s.clock === 'free' && !s.aboard ? 18 : 0) + 'px'
    mark.setAttribute(
      'aria-label',
      s.clock === 'stuck'
        ? 'Look inside'
        : s.aboard
          ? 'Sew water'
          : 'Board the bed',
    )
  }
  requestAnimationFrame(tick)
}
const tick = wrap(frame)
button('mark').onclick = wrap(() =>
  play(player().brewed ? 'stitch' : primary()),
)
for (const key of actions) button(key).onclick = wrap(() => play(key))
button('restart').onclick = button('again').onclick = reset
button('sound').onclick = wrap(() => {
  sound.set(!sound())
  chime([7, 12])
})
button('hint').onclick = wrap(() => {
  if (!locked()) say(hint(player()), 'Pip’s hint')
})
const keys: Record<string, Move> = {
  KeyQ: 'left',
  KeyE: 'right',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyS: 'stitch',
  KeyB: 'sail',
}
window.onkeydown = wrap((e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
  if (keys[e.code]) play(keys[e.code])
  if (e.code === 'KeyR') reset()
  if (e.code === 'KeyH') button('hint').click()
  if (e.code === 'Space') {
    e.preventDefault()
    play(primary())
  }
})
canvas.onpointerdown = (e) => {
  if (locked() || drag || !e.isPrimary || e.button !== 0 || home()) return
  canvas.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, base: orbit }
}
canvas.onpointermove = (e) => {
  if (!drag || !e.isPrimary || player().clock === 'inside') return
  orbit =
    drag.base +
    Math.max(
      -1,
      Math.min(
        1,
        (drag.x - e.clientX) / Math.min(canvas.clientWidth * 0.29, 280),
      ),
    )
}
canvas.onpointerup = wrap((e) => {
  if (!drag || !e.isPrimary) return
  const d = drag
  drag = undefined
  if (Math.abs(e.clientX - d.x) > 24) {
    play(e.clientX < d.x ? 'right' : 'left')
    return
  }
  orbit = d.base
  if (Math.abs(e.clientY - d.y) > 14) return
  if (!last) {
    if (player().clock === 'inside')
      play(
        aligned(player().ticks)
          ? 'pull'
          : e.clientX > canvas.clientWidth / 2
            ? 'right'
            : 'left',
      )
    return
  }
  const near = (p: { x: number; y: number }) =>
    Math.hypot(p.x - e.clientX, p.y - e.clientY) < 60
  if (
    near(last.house) &&
    !near(last.cup) &&
    !near(last.bed) &&
    (!player().aboard || !near(last.moon))
  )
    say(
      'That’s our attic window. Marmalade waits there every night for the sound of the bell.',
    )
  else if (player().clock === 'stuck' && (near(last.clock) || near(last.cup)))
    play('inspect')
  else if (
    player().aboard &&
    !player().brewed &&
    (near(last.cup) || near(last.moon))
  )
    play('brew')
  else if (
    last.stitch &&
    near(last.stitch) &&
    player().brewed &&
    reachable(player()) !== 3
  )
    play('stitch')
  else if (!player().aboard && near(last.student))
    say(
      'I only meant to mend my quilt. The needle went right through the page of my spellbook.',
    )
  else if (player().clock === 'stuck' && near(last.bed))
    say('My quilt makes a fine sail. If only I could get the clock going.')
  else if (near(last.bed) || near(last.student)) play(primary())
})
canvas.onpointercancel = () => {
  if (drag) orbit = drag.base
  drag = undefined
}
tick()
