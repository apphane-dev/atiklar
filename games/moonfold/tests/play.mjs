import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { testInputsAndRestore, testLifecycle } from './lifecycle.mjs'
import { hint, levels, move, start, won } from '../src/rules.ts'

const browser = await chromium.launch()
try {
  await testLifecycle(browser)
  await testInputsAndRestore(browser)
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (req) => assert.ok(!req.url().startsWith('http')))
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.clock.install()
  const tap = async (id) => page.locator('#' + id).tap({ timeout: 3000 })
  await tap('menu')
  assert.equal(await page.locator('#list button:enabled').count(), 1)
  await tap('resume')
  await tap('sound')
  await tap('hint')
  await page
    .locator('#message')
    .getByText('Take one step right.')
    .waitFor({ timeout: 2000 })
  await tap('restart')
  for (const [i, l] of levels.entries()) {
    if (i === 1) {
      await page.reload()
      assert.equal(
        await page.locator('#sound').getAttribute('aria-pressed'),
        'false',
      )
      await tap('menu')
      assert.equal(await page.locator('#list button:enabled').count(), 2)
      await tap('resume')
    }
    const [width, height] = [
      [390, 844],
      [1280, 720],
      [568, 320],
      [844, 390],
      [320, 568],
      [1440, 900],
    ][i]
    await page.setViewportSize({ width, height })
    await page.clock.fastForward(500)
    let s = start(i)
    let actions = 0
    assert.match(
      await page.locator('#chapter').textContent(),
      new RegExp(l.name),
    )
    while (!won(s)) {
      const key = hint(s)
      assert.ok(key && ++actions < 60)
      if (i === 1)
        await page.keyboard.press(
          { left: 'ArrowLeft', right: 'ArrowRight', fold: 'Space', size: 'x' }[
            key
          ],
        )
      else await tap(key)
      await page.clock.fastForward(600)
      s = move(s, key)
      assert.ok((await page.locator('#message').textContent()).trim())
    }
    await page.clock.fastForward(1100)
    await page.locator('#finish[open]').waitFor({ timeout: 3000 })
    console.log(l.name, actions, 'moves', width, height)
    await tap('next')
  }
  await tap('menu')
  assert.equal(
    await page.locator('#list button:enabled').count(),
    levels.length,
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
