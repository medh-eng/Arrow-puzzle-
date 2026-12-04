# Changelog

All notable changes to Arrow Bloom. Versions follow [semantic versioning](https://semver.org): while the version starts with 0, the game is in early development and anything may change.

## [0.3.0] - 2026-12-04

Pictures everywhere, and a reason to come back every day.

### Game
- The Daily is now a picture puzzle: one "picture of the day" for everyone, walking through all 14 pictures
- Zen boards are picture boards too, cycling through every picture
- Daily and Zen pictures count towards the Picture album
- New Daily screen: current streak, best streak, and a month calendar with your stars for each day
- Streak rewards on the first Daily clear of the day: +10 coins per streak day from day 2 (up to +70), and a free Shield and Reveal every 7th day in a row
- The Daily win screen shows your streak; "See calendar" takes you to the Daily screen

### Quality
- 442 automated tests (was 435): the Daily recipe is now shared by the game and the tests, a month of Dailies and all Zen picture boards are solved, plus streak rules (month/year ends, leap day, breaking, rewards)
- Browser smoke test also plays the Daily and checks the streak and calendar

## [0.2.0] - 2026-12-04

The Picture Pack: hidden pictures of India instead of plain shapes.

### Game
- Level pack 4 (levels 91–120): every board hides a real colour picture that blooms as you free arrows
- 14 pictures: Peacock, Bengal Tiger, Diya, Lotus, Festival Elephant, Mango, Patang, Rangoli (silhouettes) and Taj Mahal, India Gate, Hawa Mahal, Kerala Backwaters, Kite Festival, Himalayas (scenes)
- The win screen names the picture with a short fact; on picture levels it waits a little longer so you can enjoy the finished picture
- Picture album on the home screen collects every picture you reveal
- New world: Festival of Lights (levels 91–110); levels 111–120 are Genius picture boards
- Level select marks picture levels

### Quality
- 435 automated tests (was 325): all 120 levels solved mistake-free, plus new picture tests (every picture draws at every size, outline matches the board, no repeats next to each other, arrows never reveal the picture)
- Browser smoke test also plays level 94 and checks the picture reaches the album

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

[0.3.0]: https://github.com/medh-eng/Arrow-puzzle-/releases/tag/v0.3.0
[0.2.0]: https://github.com/medh-eng/Arrow-puzzle-/releases/tag/v0.2.0
[0.1.0]: https://github.com/medh-eng/Arrow-puzzle-/releases/tag/v0.1.0
