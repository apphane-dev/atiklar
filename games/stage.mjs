import { cpSync, globSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'

const license = readFileSync('LICENSE.md', 'utf8')
for (const manifest of globSync('*/package.json', { exclude: ['node_modules'] })) {
  const game = dirname(manifest)
  const destination = join('../public/games', game)
  cpSync(join(game, 'dist'), destination, { recursive: true })

  let notices = license
  const { dependencies } = JSON.parse(readFileSync(manifest, 'utf8'))
  if (dependencies.three) {
    const entry = createRequire(resolve(manifest)).resolve('three')
    notices += '\n' + readFileSync(join(dirname(entry), '../LICENSE'), 'utf8')
  }
  writeFileSync(join(destination, 'LICENSE.txt'), notices)
}
