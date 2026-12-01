# Changelog

All notable changes to Arrow Bloom. Versions follow [semantic versioning](https://semver.org): while the version starts with 0, the game is in early development and anything may change.

## [0.1.0] - 2026-12-01

First tagged release: the core game works end to end and is covered by automated tests.

### Game
- Tap-to-escape arrow puzzle with a hidden picture mosaic that blooms as arrows leave
- 90 fixed Journey levels in 3 packs, including the Genius tier (levels 81–90: 24 × 34 to 26 × 36 boards, key chains, no Hint or Reveal)
- Special arrows: ice (one tap to crack), padlock and golden key (including chains), bomb (clears a 3 × 3 area around its head)
- Hearts (3 per level), Shield, Hint and Reveal power-ups, coins and 1–3 stars per level
- Daily puzzle (same board for everyone each day) and endless Zen mode
- 5 colour worlds plus the Genius Vault, zoom and pan for big boards, flow-streak melody
- Music: your menu and game tracks, cut on a bar line and crossfaded so they loop seamlessly, loudness-matched for a calm mood

### Quality
- Game rules moved into `engine/rules.js`, shared by the game and the tests
- 325 automated tests (`npm test`), including a full mistake-free solve of all 90 shipped levels, level-file checks (no overlaps, valid locks, no padlock loops), generator determinism and solvability, hearts/Shield/stars/coins rules
- Browser smoke test (`npm run test:browser`) that plays levels 1, 2, 9 and 12 by tapping and checks a mistake costs a heart
- GitHub Actions runs the tests on every push (Node 18, 20 and 22) plus the browser test

### Fixed
- A bomb's delayed blast could hit the next board if you restarted or changed level within 140 ms of it leaving

[0.1.0]: https://github.com/medh-eng/Arrow-puzzle-/releases/tag/v0.1.0
