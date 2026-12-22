# Baby Doll Care

A doll care game for toddlers. Installable web app that works offline.

Run locally: `npm start`, then open http://localhost:3000

## Tests

Browser tests live in `tests/` and run against `public/index.html` in headless Chromium. They have their own `package.json`, so the app's deploy is not affected.

```
cd tests
npm install
npx playwright install chromium
npm test
```

What they cover:

- `drag-walkthrough.js`: feeding (wrong food refused, wanted food eaten), diaper change, owies, toys and dress up by dragging, at phone and iPad landscape sizes
- `wipes-and-pacifier.js`: scrubbing with a single wipe, diaper smudges, and the pacifier spit and flex
- `keyboard.js`: a full diaper change with only the keyboard
- `v5-features.js`: needs on the home screen, bedtime, car ride, sticker chart, Tap helper mode, name, volume and the play timer
- `v6-features.js`: the doll friends gallery, body part taps, peekaboo, Copy me, singing back a song, popping bubbles, rocking to sleep, the daily routine path, car and diaper surprises, needs that build over time, room timers and the stuck-busy watchdog
- `voice.js`: the talking voice against a fake Safari speech engine (late voices, slow lines, late end events): no lines cut off, best voice picked, voice and pitch settings
- `lint.js`: ESLint on the app script, fails on undefined names and similar slips
- `accessibility.js`: axe-core WCAG 2.1 AA scan of home, dress up, bedtime, car, stickers and the grown-up settings

Screenshots are saved to `tests/shots/`.

The v6 test opens the page with `?seed=7`, which makes every random choice repeat run to run and turns on a small test hook. Normal visits never have it.

GitHub Actions runs the whole suite on every push to `main` (`.github/workflows/test.yml`).
