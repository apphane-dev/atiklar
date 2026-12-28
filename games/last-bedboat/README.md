# The Last Bedboat

A first-year student at Latchmere Academy tries to mend a quilt. The spell
catches the school clock and strands the last bedboat. Help Tansy get home
to Marmalade in this short 3D puzzle story.

Drag sideways to turn the school. In the clockkeeper’s loft, the same
gesture turns the gears. Tap the objects or use the controls below the scene.
Pip, the school clockkeeper, offers a hint when you tap the question mark.

| Key            | Action                                    |
| -------------- | ----------------------------------------- |
| Q / E or ← / → | Turn the school or the gears              |
| Space          | Use the main action shown below the scene |
| S              | Sew or undo a stitch                      |
| B              | Ring the bell                             |
| H              | Ask Pip for a hint                        |
| R              | Start again                               |

The camera snaps to four isometric views. Two edges that meet in a view
allow passage, even when they are far apart in space. One piece of thread
can hold a single join after the camera turns. An unfinished voyage returns
the bed to the dock with the stitch intact.

## Run from the workspace root

```sh
pnpm install
pnpm --filter moonfold dev
```

The build produces a self-contained `examples/moonfold/dist/index.html`.
Open it in a browser to play offline. The game uses WebGL 2 when available.
The software renderer uses the same geometry and camera, with simpler
lighting and water effects.

```sh
pnpm --filter moonfold build
pnpm --filter moonfold test
pnpm --filter moonfold exec playwright install chromium
pnpm --filter moonfold test:play
```

The rule tests check projection, clock mechanics, both solutions and
reachability. The browser test plays the game on desktop and phone layouts.
