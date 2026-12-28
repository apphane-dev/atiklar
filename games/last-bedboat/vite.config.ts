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
        const license = [
          '../../LICENSE.md',
          './node_modules/three/LICENSE',
          './node_modules/@fontsource/nunito-sans/LICENSE',
          './node_modules/@fontsource/cormorant-garamond/LICENSE',
        ]
          .map((path) => readFileSync(new URL(path, import.meta.url), 'utf8'))
          .join('\n')
        html.source = code + '\n<!-- ' + license + ' -->'
      },
    },
  ],
})
