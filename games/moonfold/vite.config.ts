import { readFileSync } from 'node:fs'

import { defineConfig } from 'vite'

// Keep the built adventure playable from disk, even offline.
export default defineConfig({
  build: { assetsInlineLimit: 100000 },
  plugins: [
    {
      name: 'pocket-edition',
      enforce: 'post',
      generateBundle(_, bundle) {
        const html = bundle['index.html']
        if (html.type !== 'asset') return
        let code = String(html.source)
        for (const [file, item] of Object.entries(bundle)) {
          if (item.type === 'chunk' && item.isEntry) {
            code = code.replace(
              /<script [^>]+src="[^"]+"><\/script>/,
              () => '<script type="module">' + item.code + '</script>',
            )
          }
          if (item.type === 'asset' && file.endsWith('.css')) {
            code = code.replace(
              /<link rel="stylesheet"[^>]+>/,
              () => '<style>' + item.source + '</style>',
            )
          }
        }
        const notices = [
          './LICENSE.md',
          './src/reatom/LICENSE.md',
          import.meta.resolve('@fontsource/pixelify-sans/LICENSE'),
        ].map((file) => readFileSync(new URL(file, import.meta.url), 'utf8'))
        html.source = code + '\n<!--\n' + notices.join('\n') + '\n-->'
      },
    },
  ],
})
