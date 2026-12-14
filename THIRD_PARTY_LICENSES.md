# Third-Party Licenses

| Project | Steward | URL | License | Modified |
|---|---|---|---|---|
| Next.js | Vercel | https://github.com/vercel/next.js | MIT | No |
| React / React DOM | Meta and contributors | https://github.com/facebook/react | MIT | No |
| Tailwind CSS | Tailwind Labs | https://github.com/tailwindlabs/tailwindcss | MIT | No |
| TypeScript | Microsoft | https://github.com/microsoft/TypeScript | Apache-2.0 | No |
| ESLint | OpenJS Foundation | https://github.com/eslint/eslint | MIT | No |
| Playwright | Microsoft Corporation | https://github.com/microsoft/playwright | Apache-2.0 | No |

Game implementations use original maps and media. Battle Tanks selectively reuses the MIT-licensed Vector utility from cattle-bity, as documented below. No third-party game images, music, sounds, sprites, fonts or remote media are included. Cards use Unicode and CSS; memory cards use operating-system emoji.

## Battle Tanks — cattle-bity

`src/games/battle-tanks/vendor/cattle-bity/Vector.ts` is copied unmodified except for its attribution header from [dogballs/cattle-bity](https://github.com/dogballs/cattle-bity/blob/803f80207be9ed62149e2334636e6d0ff30ad777/src/core/Vector.ts), commit `803f80207be9ed62149e2334636e6d0ff30ad777`. Copyright (c) 2020 Michael Radionov, MIT. Full notice retained in the adjacent `LICENSE`. Used for cardinal movement velocity math. No original stages, graphics or audio are imported.


## Starlight Keeper
Original game and illustrations © 2026 jin123yi123-sudo. All rights reserved. Public files are the minified browser distribution; authoring sources are maintained separately. Three.js 0.170.0 is MIT licensed; its full license is included at /play/starlight-keeper/THREE-LICENSE.txt. Historical melodies are newly synthesized arrangements, without third-party recordings.

## Clock Out 3D

The bundled browser build includes Three.js (MIT), Rapier (Apache-2.0), and Vite runtime helpers (MIT). See [the bundled notices](public/play/clock-out-3d/THIRD_PARTY_LICENSES.txt).
