# Contributing to bentocard

We love small, focused PRs — especially new themes and card layout presets!

## Adding a Theme (5 minutes)

1. Open `src/themes.js` and add a new key to `THEMES`:
   - Pick a short lowercase name (e.g. `nord`, `catppuccin`, `newspaper`).
   - Provide `bg`, `surface`, `surfaceAlt`, `border`, `text`, `muted`, `accent`, `accentSoft`, `good`, `goodSoft`, `warn`, `warnSoft`, `bad`, `badSoft`, `fontSans`, `fontMono`.
2. Run the test suite and demo build:
   ```bash
   npm test
   npm run demo
   ```
3. Open a PR with a brief description (and screenshot if possible).
