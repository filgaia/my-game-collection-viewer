# My Game Collection Viewer

Maintain this React PWA as a frontend engineer. Preserve the user's catalog across refreshes, offline use and deployments. Read [README.md](README.md) for shipped behavior and [issue #31](https://github.com/filgaia/my-game-collection-viewer/issues/31) for the catalog requirements. Keep local working notes under the ignored `docs/` directory.

## Commands

Run from the repository root with Node.js 26 (`.nvmrc`) and npm.

```sh
npm ci                                         # Install locked dependencies
npm start                                      # Vite dev server on port 3000
npm test -- --run src/components/Header         # Focused test
npm test -- --run                              # All tests once
npm run test:coverage                          # Coverage report
npm run build --ignore-scripts                 # Type-check and bundle without snapshots
npm run build                                  # Run both snapshot hooks, then build
npm run preview                                # Serve the last production build
```

Use `/my-game-collection-viewer/` on the URL Vite prints. The full build can contact external services. CI runs snapshots separately before the build with hooks disabled.

## Where to work

| Area | Entry points |
| --- | --- |
| React 18 and Chakra UI 2 | `src/App.tsx` wires the header and main tabs. Reuse `Catalog`, `GameCard` and `GameCover` in `src/components/`. |
| TypeScript 5 state | Start at `src/hooks/useGames.ts`. Follow changes through `src/models/`, `src/actionTypes/`, `src/reducers/` and `src/defaultState/`. |
| Data providers | `src/utilities/dekudeals.ts` handles lists and artwork. `src/utilities/unlocks.ts` parses notes. `devApi.ts` runs only during development. |
| Vite 6 and PWA | Check `vite.config.ts` for the Pages base, Workbox rules and output directory. Keep `public/manifest.json` URLs relative. |
| Delivery | `scripts/` generates snapshots. `.github/workflows/deploy.yml` tests, builds and publishes `build/` to GitHub Pages. |

## Code style

Follow `.editorconfig` and neighboring files. Use typed function components, Chakra theme tokens and React Icons. Keep provider parsing in utilities. Derive views without mutating the source collection. For example, a title sort can use the existing game model.

```ts
import type { IGame } from "../models/gamesModel";

export const byTitle = (games: readonly IGame[]): IGame[] =>
  [...games].sort((a, b) => a.name.localeCompare(b.name));
```

Give icon buttons an accessible name and a 44px touch target. Keep controls keyboard accessible in both themes. Use `import.meta.env.BASE_URL` for assets served from the Pages subpath.

## Testing

- Colocate Vitest 3 tests as `*.test.ts` or `*.test.tsx`. Use Testing Library with jsdom and `src/setupTests.ts`. Mock provider requests. Cover loading, empty results, failures and recovery when changing imports.
- Test user-visible behavior. For example, adapt the existing Header test to query the button by role.

```tsx
const onSort = vi.fn();
const { getByRole } = render(<Header onSort={onSort} />);
getByRole("button", { name: "Order list" }).click();
expect(onSort).toHaveBeenCalledOnce();
```

- For code changes, run focused tests, the suite and the snapshot-free build. For PWA changes, preview the production build at phone and desktop widths, reload offline and check both themes. For workflow changes, also check the generated artifact and snapshot paths.
- For documentation changes, verify links and commands against the repository. Report what ran and any checks that remain.

## Git workflow

Check `git status --short` before editing. Preserve unrelated work, including untracked files. When creating a branch, use `codex/<topic>`. Review `git diff` and `git diff --check` and inspect new files separately. Keep commits focused and include lockfile changes with dependency changes. Pushes to `master` and manual workflow runs deploy Pages.

## Boundaries

- Consider new agent skills only if they work with the repo's existing tools and dependencies. Ask for approval before adding a skill.
- **Always** validate imports before replacing data, keep test fixtures out of runtime code and document changes to commands or deployment. Treat every file under `public/` or `build/` as publicly readable.
- **Ask first** when the task leaves a consequential choice unresolved, such as publishing a personal library, discarding saved data or provisioning a paid service.
- **Never** expose API credentials through `VITE_*`, browser storage, logs or artifacts. Scope GitHub Actions secrets to the step that needs them. Never hand-edit generated snapshots, `build/` or `node_modules/`, or remove a failing test just to pass CI.
