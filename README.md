# Atıklar

[Atıklar](https://apphane.dev/atiklar/) lists interactive experiments. Each project has a folder in `public/`. Each experiment has a stable address within its project.

## Add a demo

Choose a short name for the concept, such as `tape-recorder` for ses. Use lowercase letters, digits and hyphens. Keep the path when the title changes.

Put the page at `public/<project>/<concept>/index.html`. Use relative URLs for assets. For a film, put `film.mp4` and a 16:9 `poster.jpg` beside the page. Include licenses for bundled fonts and media. Keep build tools outside `public/`.

Run `python3 -m http.server 8000 --directory public` and open [The other Apphane](http://localhost:8000/apphane/bosphorus/) to try the first demo.

## Games

Each folder in [games](games) contains the source, tests and a cover image for one game. Lanternturn also imports the puzzle rules and artwork from Lanternfold.

Use Node.js 24. From the repository root, run

```sh
cd games
npm ci
npm test
npm run stage
```

The deploy job runs the same commands. It publishes the builds at `/games/<folder>/`. To work on one game, run `npm run dev -w winkwater` from `games/`. Use the folder name as the workspace name.

For a new game, add a workspace with a relative asset path, a build that writes to `dist/`, and an 800 × 540 screenshot at `public/poster.webp`. Include the license notices for any bundled libraries and assets. Run `npm install` in `games/` and commit the lockfile with the source.

## Publish

Commit the demo to `main`. Run [Deploy](https://github.com/apphane-dev/atiklar/actions/workflows/deploy.yml) on `main` to publish all entries together. The workflow uses the organization’s deployment token and the repository’s account ID.

```sh
gh workflow run deploy.yml --repo apphane-dev/atiklar --ref main
```

Check the published page at `https://atiklar.apphane.dev/<project>/<concept>/`.

Add the path and display mode to `src/data/atiklar.ts` in [merkez](https://github.com/apphane-dev/merkez). The page embeds the demo in a sandbox. Scripts can run. Links with `target="_top"` can navigate the tab when the visitor activates them.

For a responsive frame, send the content height in CSS pixels whenever the layout changes. Measure the content independently of the frame height.

```js
if (parent !== window) {
  new ResizeObserver(([entry]) => {
    parent.postMessage({ type: 'atiklar:resize', height: Math.ceil(entry.contentRect.height) }, '*');
  }).observe(document.body);
}
```

## Бюро находок на Босфоре

The deploy job installs the Turkish game at `/games/lokumoynu/`. The two language games together exceed the file limit for a single Pages project. The archive hosts this game and the main site hosts Wortlinge.

For an update, attach a tarball of the production files to a new release. Put `index.html` at the root of the tarball. Include the voice files, credits and license notices. Keep the source in the private repository. Update the download URL and SHA-256 in `.github/workflows/deploy.yml`.
