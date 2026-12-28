# Moonfold

Help a lost wizard get home through six puzzles. The lake shows the other
world. You can swap the paths wherever both have stone under your feet.

Tap a destination or hold a direction to walk. Pick up scrolls and a potion
to learn new abilities. Gather every star and reach the door at full height.

| Key            | Action                         |
| -------------- | ------------------------------ |
| ← / → or A / D | Walk                           |
| Space          | Fold the two worlds            |
| X              | Shrink or grow                 |
| C              | Travel between blue rings      |
| H              | Show one move toward the exit  |
| R              | Restart this chapter           |
| Esc            | Open or close the chapter menu |

## Run locally

Use Node.js 22.18 or later with npm. From the games folder, run

```sh
npm ci
npm run dev -w moonfold
```

Open the local URL that Vite prints. The game saves unlocked chapters and
the sound setting when the browser allows local storage.

## Play offline

Run these commands from the moonfold folder.

Run `npm run build` after installation. Open `dist/index.html` in a browser.
You can copy this single file to another device. It includes the game, artwork,
font and license notices.

## Code layout

- [Puzzle rules](src/rules.ts) define the chapters, legal moves and hint search.
- [The game model](src/game/game.ts) owns one playthrough. Call a command such
  as `game.commands.right()` for a single step. For continuous walking, call
  `game.commands.right.press('ArrowRight')` and then `game.release('ArrowRight')`
  when the player lets go. Each key or pointer has its own ID. Call
  `game.release()` to release all inputs.
- [Controls](src/ui/controls.ts) use each command's keys, label and availability
  for keyboard input and buttons.
- [The scene](src/scene/scene.ts) runs while the page subscribes to it.
  It draws each frame and calls `game.settle()` when a move or arrival animation
  ends. The last unsubscribe saves the elapsed animation time, stops the frame
  loop, removes listeners, disconnects the resize observer and closes the audio
  context. The scene resumes the same animation when the page reconnects.

## Test

The rule tests check that every reachable state has a solution and that each
chapter requires its intended powers. Model tests run without a browser.
The browser test plays all six chapters offline with touch and keyboard
controls. It checks saved progress, sound settings, overlapping inputs and
animation timing across page restores. A separate page blocks storage and
checks scene cleanup across two remounts.

```sh
npm test
npm run build
npx playwright install chromium
npm run test:play
```

## Credits and licenses

The game and Reatom use the [MIT license](LICENSE.md).
The instance and command helpers come from [Reatom Reusables](https://github.com/reatom/reusables)
under its [MIT license](src/reatom/LICENSE.md).
The Pixelify Sans Project Authors distribute Pixelify Sans under the
SIL Open Font License 1.1.
