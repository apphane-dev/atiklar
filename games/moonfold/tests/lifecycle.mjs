import assert from 'node:assert/strict'

function transition(page, type) {
  return page.evaluate((type) => {
    window.dispatchEvent(new PageTransitionEvent(type, { persisted: true }))
  }, type)
}

// Run in a separate page so the playthrough uses the browser's own storage.
export async function testLifecycle(browser) {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage blocked', 'SecurityError')
      },
    })
    const audio = new Set()
    window.AudioContext = class extends AudioContext {
      constructor() {
        super()
        audio.add(this)
      }
      close() {
        audio.delete(this)
        return super.close()
      }
    }
    const frames = new Set()
    const request = window.requestAnimationFrame.bind(window)
    const cancel = window.cancelAnimationFrame.bind(window)
    window.requestAnimationFrame = (draw) => {
      const id = request((time) => {
        frames.delete(id)
        draw(time)
      })
      frames.add(id)
      return id
    }
    window.cancelAnimationFrame = (id) => {
      frames.delete(id)
      cancel(id)
    }
    let created = 0
    const observers = new Set()
    window.ResizeObserver = class extends ResizeObserver {
      observe(node) {
        created++
        observers.add(this)
        super.observe(node)
      }
      disconnect() {
        observers.delete(this)
        super.disconnect()
      }
    }
    window.resources = () => ({
      frames: frames.size,
      observers: observers.size,
      audio: audio.size,
      created,
    })
  })
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  const check = async (active, audio, created) => {
    assert.deepEqual(await page.evaluate(() => window.resources()), {
      frames: active,
      observers: active,
      audio,
      created,
    })
  }
  const sound = () => page.locator('#sound').getAttribute('aria-pressed')
  await check(1, 0, 1)
  await page.keyboard.press('d')
  await page.keyboard.press('ArrowRight')
  await page.locator('#fold:enabled').waitFor({ timeout: 3000 })
  await check(1, 1, 1)
  await page.evaluate(() => document.getElementById('sound').click())
  assert.equal(await sound(), 'false')
  for (let i = 0; i < 2; i++) {
    await transition(page, 'pagehide')
    await check(0, 0, i + 1)
    await page.keyboard.press('Escape')
    await page.evaluate(() => document.getElementById('sound').click())
    await transition(page, 'pageshow')
    await check(1, 0, i + 2)
    assert.equal(await sound(), 'false')
    assert.equal(await page.locator('#fold').isEnabled(), true)
    assert.equal(await page.locator('#chapters').isVisible(), false)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#chapters').isVisible(), true)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#chapters').isVisible(), false)
  }
  await page.evaluate(() => document.getElementById('sound').click())
  assert.equal(await sound(), 'true')
  await check(1, 1, 3)
  await transition(page, 'pagehide')
  await check(0, 0, 3)
  assert.deepEqual(errors, [])
  await page.close()
}

export async function testInputsAndRestore(browser) {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  const rightPressed = () =>
    page.locator('#right').evaluate((b) => b.classList.contains('pressed'))
  await page.keyboard.down('ArrowRight')
  await page.keyboard.press('Space')
  assert.equal(await rightPressed(), true)
  const left = await page.locator('#left').boundingBox()
  await page.mouse.click(left.x + left.width / 2, left.y + left.height / 2)
  assert.equal(await rightPressed(), true)
  await page.keyboard.up('ArrowRight')
  assert.equal(await rightPressed(), false)
  await page.keyboard.press('r')

  // Pause 150 ms into a 225 ms move. The second step unlocks Fold.
  await page.keyboard.press('ArrowRight')
  await page.clock.runFor(150)
  await transition(page, 'pagehide')
  await page.clock.runFor(500)
  await transition(page, 'pageshow')
  await page.keyboard.press('ArrowRight')
  await page.clock.runFor(40)
  assert.equal(await page.locator('#fold').isEnabled(), false)
  await page.clock.runFor(80)
  assert.equal(await page.locator('#fold').isEnabled(), true)

  // Finish Mirror Lake, then pause 500 ms into the 850 ms arrival.
  await page.clock.fastForward(300)
  for (const key of [
    'Space',
    ...Array(6).fill('ArrowRight'),
    'Space',
    'ArrowRight',
  ]) {
    await page.keyboard.press(key)
    await page.clock.fastForward(500)
  }
  await page.clock.fastForward(500)
  await transition(page, 'pagehide')
  await page.clock.fastForward(1000)
  await transition(page, 'pageshow')
  await page.clock.fastForward(200)
  assert.equal(await page.locator('#finish').isVisible(), false)
  await page.clock.fastForward(200)
  assert.equal(await page.locator('#finish').isVisible(), true)
  assert.deepEqual(errors, [])
  await page.close()
}
