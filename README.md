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
- `accessibility.js`: axe-core WCAG 2.1 AA scan of home, dress up, bedtime, car, stickers and the grown-up settings

Screenshots are saved to `tests/shots/`.
