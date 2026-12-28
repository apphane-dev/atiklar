import assert from 'node:assert/strict'
import { chromium } from 'playwright'

async function play(width, height, software) {
  const browser = await chromium.launch({
    args: software ? ['--disable-webgl'] : [],
  })
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
    })
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('request', (req) => {
      if (req.url().startsWith('http')) errors.push(req.url())
    })
    await page.goto(new URL('../dist/index.html', import.meta.url).href)
    await page.clock.install()
    const canvas = page.locator('#world')
    const line = () => page.locator('#message').textContent()
    const control = (id) => page.locator('#' + id)
    const advance = async (ms = 1100) => {
      await page.clock.fastForward(ms)
      assert.equal(await canvas.getAttribute('data-busy'), 'false')
      assert.ok(await line())
      const bounds = await page.locator('#controls').boundingBox()
      assert.ok(
        bounds.x >= 0 &&
          bounds.x + bounds.width <= width &&
          bounds.y + bounds.height <= height,
      )
    }
    const tap = async (id, ms) => {
      await control(id).tap({ timeout: 3000 })
      await advance(ms)
    }
    const key = async (code, ms) => {
      await page.keyboard.press(code)
      await advance(ms)
    }
    await advance()
    assert.equal(
      await canvas.evaluate((c) => !!c.getContext('webgl2')),
      !software,
    )
    await tap('sound')
    await tap('hint')
    assert.match(await line(), /clock tower/)
    await tap('mark')
    assert.match(await page.locator('h1').textContent(), /Loft/)
    await tap('pull')
    assert.match(await line(), /different directions/)
    if (software) {
      for (let i = 0; i < 4; i++) await tap('right')
    } else {
      await key('q')
      await key('q')
    }
    await tap('pull', 1800)
    await tap('board')
    assert.match(await line(), /books touch/)
    if (width < height * 0.92) await tap('right')
    // Drag the whole diorama to the boarding angle.
    await page.mouse.move(width * 0.69, height * 0.46)
    await page.mouse.down()
    await page.mouse.move(width * 0.37, height * 0.46, { steps: 5 })
    await page.mouse.up()
    await advance()
    assert.equal(await canvas.getAttribute('data-view'), '3')
    await tap('mark', 2450)
    await tap('brew')
    assert.match(await line(), /empty/)
    await tap('left')
    await tap('brew', 1900)
    await tap('left')
    if (software) await tap('left')
    await tap('mark')
    await tap('sail', 4000)
    assert.match(await line(), /ran out|Back where/)
    await tap(software ? 'right' : 'left')
    assert.match(await line(), /Marmalade/)
    await tap('sail', 6200)
    assert.equal(await page.locator('h1').textContent(), 'Home by Nine')
    await tap('again')
    assert.equal(await page.locator('h1').textContent(), 'The Last Bedboat')
    await control('inspect').tap()
    await tap('restart')
    assert.ok(await control('inspect').isVisible())
    assert.deepEqual(errors, [])
    console.log(width, height, software ? 'Software' : 'WebGL', 'passed')
  } finally {
    await browser.close()
  }
}
await play(1280, 800, false)
await play(360, 650, true)
await play(568, 320, true)
