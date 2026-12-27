# Atıklar

[Atıklar](https://apphane.dev/atiklar/) lists interactive experiments. Each folder in `public/` serves one demo at `/<slug>/`.

## Add a demo

Put the entry point at `public/<slug>/index.html`. Use relative URLs for assets. Include licenses for bundled fonts and media. Keep build tools and source files that visitors do not need outside `public/`.

Run `python3 -m http.server 8000 --directory public` and open [The other Apphane](http://localhost:8000/the-other-apphane/) to try the first demo.

## Publish

Commit the demo to `main`. Run [Deploy](https://github.com/apphane-dev/atiklar/actions/workflows/deploy.yml) on `main` to publish all entries together. The workflow uses the organization’s deployment token and the repository’s account ID.

```sh
gh workflow run deploy.yml --repo apphane-dev/atiklar --ref main
```

Check the published page at `https://atiklar.apphane.dev/<slug>/`.

Add the demo URL to `src/data/atiklar.ts` in [merkez](https://github.com/apphane-dev/merkez). The page embeds the demo in a sandbox. Scripts can run. Links with `target="_top"` can navigate the tab when the visitor activates them.

For a responsive frame, send the content height in CSS pixels whenever the layout changes. Measure the content independently of the frame height.

```js
if (parent !== window) {
  new ResizeObserver(([entry]) => {
    parent.postMessage({ type: 'atiklar:resize', height: Math.ceil(entry.contentRect.height) }, '*');
  }).observe(document.body);
}
```
