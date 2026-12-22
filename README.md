# My Game Collection Viewer

![Cover](public/images/cover.png)

## Visiting the Site

See the site [online](https://filgaia.github.io/my-game-collection-viewer).

## Install on a phone

The same React app serves desktop and mobile. Open the site above in Chrome on Android and choose **Install app** or **Add to Home screen** from the menu. On iPhone, open it in Safari, tap **Share**, then **Add to Home Screen**.

After the first online visit finishes caching, you can reopen the viewer offline with the default build snapshot or bundled fallback collection. Live updates, other share keys and remote cover images require a connection. Close all open copies and reopen to pick up a downloaded update.

To test installation locally, run `npm run build` and `npm run preview` from the repository root. Use the localhost URL Vite prints. The service worker runs only in production builds and requires HTTPS or localhost.

## Steam import setup (planned)

These steps describe the proposed release. The current app still uses [Deku Deals](#data-sources). The Steam workflow step, settings and import controls are pending implementation. Adding a secret alone will have no effect today.

| How you open the app | Steam collection | Saved games | First launch without a collection |
| --- | --- | --- | --- |
| Browser tab, including mobile | Site owner's published snapshot | Project-specific `localStorage` | Labeled sample catalog |
| Installed app, including desktop | Your own Steam account | Private `catalog.json` with JSON export | Empty catalog with import and manual entry |

### Browser setup for the site owner

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) serves static files. GitHub Actions will fetch the library during deployment. **Anyone who can access the site can download the published game list.** Skip this setup if you want to keep that list private.

1. Sign in to [Steam's Web API key page](https://steamcommunity.com/dev/apikey) and obtain a key for your application. Find your numeric SteamID64 in [Steam account details](https://store.steampowered.com/account/). The key authorizes requests and the ID identifies the library.
2. In the GitHub repository, open **Settings → Secrets and variables → Actions**. Under **Secrets**, choose [New repository secret](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) and save the key as `STEAM_API_KEY`. Under **Variables**, create `STEAM_ID64` with the numeric ID. Never put the key in a `VITE_*` variable.
3. Open **Actions → Build and Deploy → Run workflow**, select `master` and run it. After deployment, open the site in a browser tab. A first visit loads the published collection and saves it to that browser's local storage.
4. To refresh from Steam, rerun the workflow. In the browser choose **Check for updates** to merge the latest published games with your edits. Other visitors never need your key.

### Installed app setup for a player

1. [Install the app](#install-on-a-phone) and launch it from its icon. Obtain your own [Steam Web API key](https://steamcommunity.com/dev/apikey) and [SteamID64](https://store.steampowered.com/account/).
2. Open **Settings → Steam**. Select a compatible local browser extension or enter the HTTPS address of a CORS proxy you control. The extension must support the installed app on your device. If neither is available, choose **Open JSON** or **Add game**.
3. Enter your SteamID64 and paste your key into the masked field. Choose **Import games**. Review the game count before changing an existing collection. The app clears the key after the request. Enter it again for each refresh.
4. Reopen the app to use your saved collection offline. Choose **Export JSON** for a portable backup. If private file storage is unavailable, use **Save JSON** and reopen the downloaded file with **Open JSON**.

**Keep the key private.** A proxy can read credentials it forwards. Never use a public CORS relay, including the one described below for Deku Deals. Review [Steam's API terms](https://steamcommunity.com/dev/apiterms) before use. The key stays out of catalog files, browser storage and logs.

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

Use [Vite React Best Practices](https://github.com/claudiocebpaz/vite-react-best-practices) for Vite and React guidance, [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) for frontend review and development workflows, and [`set-up-pwa`](https://github.com/VelimirMueller/code-context-mcp/tree/main/vendor/skills/frontend/set-up-pwa) for PWA installability and offline support. Install them for Codex from the repository root.

```sh
npx skills add claudiocebpaz/vite-react-best-practices --agent codex --yes
npx skills add vercel-labs/agent-skills --agent codex --yes
npx skills add VelimirMueller/code-context-mcp --skill set-up-pwa -a codex -y
```

Git ignores the installed skills and the installer's lockfile.

Use [Microsoft Playwright CLI](https://github.com/microsoft/playwright-cli#installing-skills) for browser checks such as offline reloads and catalog persistence. Install the CLI and its Codex skill from the repository root.

```sh
npm install -g @playwright/cli@latest
playwright-cli install --skills=agents
```

The installer puts the skill in `.agents/skills/`. Git ignores the local Playwright CLI config and browser output.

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
