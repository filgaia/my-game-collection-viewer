# My Game Collection Viewer

![Cover](public/images/cover.png)

## Visiting the Site

See the site [online](https://filgaia.github.io/my-game-collection-viewer).

## Install on a phone

The same React app serves desktop and mobile. Open the site above in Chrome on Android and choose **Install app** or **Add to Home screen** from the menu. On iPhone, open it in Safari, tap **Share**, then **Add to Home Screen**.

After the first online visit finishes caching, you can reopen the viewer offline with the default build snapshot or bundled fallback collection. Live updates, other share keys and remote cover images require a connection. Close all open copies and reopen to pick up a downloaded update.

To test installation locally, run `npm run build` and `npm run preview` from the repository root. Use the localhost URL Vite prints. The service worker runs only in production builds and requires HTTPS or localhost.

## Development

The app uses React Hooks, TypeScript, Chakra UI and Vite. Tests use Vitest and Testing Library. Run commands from the repository root with Node.js 26 and npm. If you use nvm, run `nvm use` to select the version in `.nvmrc`. The GitHub Pages workflow reads the same file.

```sh
npm ci
npm start
```

Run the tests and production build with:

```sh
npm test -- --run
npm run build
```

The GitHub Pages workflow builds the app from the repository root and deploys the `build/` directory.

### Optional Codex skills

To use OrchestKit with Codex, follow the [OrchestKit installation guide](https://github.com/yonatangross/orchestkit#install) and run the starter-set command from this repository root. Choose Codex and project scope if prompted. Git ignores the installed skills and the installer's lockfile.

## Data sources

The web app loads your collection and wishlist from the public share links of [Deku Deals](https://www.dekudeals.com/). With your share key:

You can find the share key under your collection or wishlist as Share: https://www.dekudeals.com/wishlist/<key> or https://www.dekudeals.com/collection/<key>

No login or cookie is needed. If the data cannot be loaded (no key, invalid key), the app falls back to `src/data/db.json` and the **Unlocks** tab is disabled.

Next to the **Total** count there is a **Load your own collection** field: paste a share key (or a Deku Deals collection/wishlist URL) and press **Load!** to view someone else's lists. If it fails, the current data stays.


Deku Deals sends no CORS headers, so the browser can't call it directly:

- **Dev (`npm start`)**: a Vite middleware ([devApi.ts](devApi.ts)) proxies the Deku Deals lists and item pages.
- **Production (GitHub Pages)**: requests go through the public CORS proxy `api.allorigins.win`.

Covers are resolved in two layers. At build time, `npm run snapshot:covers` ([scripts/snapshot-covers.mjs](scripts/snapshot-covers.mjs)) looks them up on SteamGridDB for the snapshotted lists (and for the "Unlocks" targets named in the notes) and ships `covers.json`; it runs as its own workflow step, reuses the `covers.json` of the deployed site and only looks up new games (removed ones are dropped). It needs the `SGDB_API_KEY` repository secret, which is only used in the Action and never reaches the bundle; manual fixes go in [scripts/covers.overrides.json](scripts/covers.overrides.json) (`{ "<item link or search:name>": "<image url>" }`). Any game without a build-time cover (and every game of another share key) falls back to the Deku Deals lookup: its `og:image` (hosted on `cdn.dekudeals.com`), looked up in the browser as cards appear (for games only mentioned in "Unlocks" notes, the first Deku Deals search result is used), through the public CORS proxy, with a timeout, a few automatic retries, and a `localStorage` cache. The proxy is free and can be flaky: when a lookup fails, the card shows a **retry** button over the cover. Games Deku Deals doesn't have show a placeholder.

### Local setup

Create a git-ignored `.env.local`:

```
VITE_DEKUDEALS_KEY=<your Deku Deals share key>
```

## Available Scripts

- `npm start` - Starts the Vite dev server at [http://localhost:3000](http://localhost:3000).
- `npm test` - Runs tests in watch mode ([Vitest](https://vitest.dev/)).
- `npm run test:coverage` - Runs the tests once and collects coverage.
- `npm run build` - Type-checks and creates a production build in `build/`.
- `npm run preview` - Serves the production build locally.

## Testing

- Place `debugger;` statements in any test and run:

`npm run test:debug`

- This starts Vitest in a single worker and pauses before executing so a debugger can attach.
- Open `chrome://inspect` in Chrome and select **inspect** on the process.

## Links of interest

- [Chakra UI](https://chakra-ui.com/)
- [React Icons](https://react-icons.github.io/react-icons)
