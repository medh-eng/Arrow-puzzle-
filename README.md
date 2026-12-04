# ARROW BLOOM

A relaxing arrow-escape puzzle. Tap a glowing arrow and it slides out the way it points. If another arrow is in the way, it bumps and you lose a heart. Every arrow you free makes a hidden mosaic picture bloom underneath, and clearing the board reveals the whole shape.

Play it: open `index.html` in a browser, or switch on GitHub Pages (Settings → Pages → main branch). One file, no install, works on phones.

## What's new compared to other arrow puzzles

| Feature | What it does |
|---|---|
| **Hidden picture bloom** | Levels 1–90 are shapes (heart, moon, star, diamond, honeycomb, plus, ring, clover). From level 91, and in every Daily and Zen board, a **real colour picture of India** is hidden. Freed cells light up as a coloured mosaic. Clear the board and the full picture glows with confetti |
| **Picture Pack & Album** | 14 pictures: Peacock, Bengal Tiger, Diya, Lotus, Festival Elephant, Mango, Patang, Rangoli, Taj Mahal, India Gate, Hawa Mahal, Kerala Backwaters, Kite Festival, Himalayas. The board takes the picture's outline, the win screen names it with a short fact, and it goes into your **Picture album** on the home screen. The Daily walks through all 14 pictures, one per day |
| **Colour & light** | Arrows are thin neon light-lines in a smooth colour gradient instead of black ink. Each arrow leaves a sparkle trail as it flies out |
| **6 worlds** | Neon City, Sunset Bay, Deep Ocean, Firefly Forest, Cosmos, and Festival of Lights (levels 91–110). The palette changes every 10 levels |
| **Flow streak** | Free arrows quickly, one after another, and each escape plays the next note of a melody (shown as "Flow ×3") |
| **Special arrows** | **Ice** needs one tap to crack. A **padlocked** arrow waits until its **golden key** arrow is freed. A **bomb** arrow clears its neighbours when it leaves |
| **Power-ups** | **Hint** shows one free arrow. **Reveal** lights up every free arrow for 4 s. **Shield** forgives your next mistake. Use free ones, or buy with coins |
| **Hard but fair levels** | Level packs where each level is the hardest of 80 candidates, and every one is checked to be solvable |
| **Genius levels** | Levels 81–90 and 111–120 are a separate tier: 24 × 34 boards, arrows up to 36 cells long, key chains, and **no Hint or Reveal**. Built to be beaten only by very patient, sharp players |
| **Zoom & pan** | Pinch, mouse wheel or the + / − buttons to zoom; drag to move. A tap that's too close to two arrows zooms in instead of risking a heart |
| **3 modes** | **Journey** (levels with 1–3 stars), **Daily** (one new picture puzzle a day, the same for everyone), **Zen** (no hearts, endless picture boards) |
| **Daily streak & calendar** | The Daily screen shows your streak, your best streak and a month calendar with your stars. From day 2 of a streak you earn +10 bonus coins per day (up to +70), and every 7th day in a row brings a free Shield and Reveal |
| **Rewards** | Stars per level (3 = no mistakes), coins, level select with your stars |
| **Music** | Built-in calm lo-fi track. Replace it with your own files (see `audio/README.md`) |

## Difficulty curve

| Levels | What changes |
|---|---|
| 1–3 | Tutorial boards with auto-hints |
| 4+ | Picture shapes, big boards |
| 6+ | Ice arrows |
| 8+ | Arrows at least 4 cells long |
| 9+ | Lock and key (3 pairs by level 25) |
| 12+ | Bomb arrows on every 3rd level |
| 61+ | Big boards (18 × 25 up to 22 × 29) with zoom, arrows of 4–26 cells, key chains from 71 |
| 81–90 | **Genius**: 24 × 34 to 26 × 36, arrows up to 36 cells, 3–4 key chains + locks, no bombs, no Hint/Reveal |
| 91–110 | **Picture Pack**: same big-board difficulty as 61–80, every board is a hidden picture |
| 111–120 | **Genius pictures**: Genius rules on picture boards, finishing with a 26 × 36 Himalayas |

## Levels come in packs

Journey levels are fixed puzzles stored in level packs, so every player gets the same level 1, 2, 3 and so on.

| Pack | Levels | File |
|---|---|---|
| 1 | 1–30 | `levels/pack-01.js` |
| 2 | 31–60 | `levels/pack-02.js` |
| 3 | 61–90 (81–90 Genius) | `levels/pack-03.js` |
| 4 | 91–120 Picture Pack (111–120 Genius) | `levels/pack-04.js` |

**To add the next pack** (needs Node.js):

```
node tools/build-pack.js 5 121 30
```

That writes `levels/pack-05.js` (levels 121–150). From level 91 on, every level automatically gets a picture. Then add one line to `index.html`, under the last pack line:

```html
<script src="levels/pack-05.js"></script>
```

When a player finishes the last level in the packs, the game shows a "Pack complete" screen and points them to Daily and Zen until the next pack arrives.

### Hidden pictures (levels 91+)

The pictures live in `engine/pictures.js`. Each one is drawn by a small function, not a fixed image, so it stays sharp on every board size from 18 × 20 up to 26 × 36. Tall boards get a **scene** (sky and ground included, e.g. Taj Mahal); the others get a **silhouette** (e.g. Peacock) and the board takes its outline. The arrows keep the world's neon colours, so the picture stays a surprise until it blooms. To add a picture, write one more function there and add it to the list: new packs pick it up automatically.

### How a pack is built

- `engine/generator.js` makes the boards. An arrow is only added if its exit line is empty at that moment, and tails only grow into cells that no later arrow needs as its exit. So the remaining arrow that was added last always has a clear way out, and **no level can get stuck**.
- Boards are filled from the centre outwards, so outer arrows trap inner ones. That creates long chains of "free this one first".
- For each level, `tools/build-pack.js` makes 80 candidate boards (160 in pack 2; 200 in pack 3, and 600 for each Genius level) and keeps the **hardest**: deepest chain, fewest arrows free at the start, and the most and longest arrows. It then checks again that the saved level can be solved.
- From pack 3, a **trap-maximising** generator is used: among many possible new arrows it keeps the one that blocks the most arrows that are currently free, and arrows wind tightly around their neighbours. The difficulty score also plays 3 random solves to count how many real choices a player has per move (fewer = harder) and counts "traps" (arrows that look free but are blocked far down their path).
- Later packs automatically get bigger boards (up to 16 × 23, the limit for comfortable tapping on a phone), longer arrows and more locks and bombs. From pack 2 the small star shape is dropped, because big shapes hold more arrows.

### Packs at a glance

| Levels | Board | Arrows | Avg. arrow length (cells) | Free at start | Chain depth |
|---|---|---|---|---|---|
| 1–3 (tutorial) | 5×6 to 7×9 | 4–17 | 2.5–3.5 | 3–5 | 2–4 |
| 4–10 | 10×15 to 13×15 | 18–35 | 3.8–5.3 | 4–8 | 7–10 |
| 11–20 | 12×17 to 16×18 | 21–47 | 4.7–6 | 5–12 | 7–13 |
| 21–30 | 15×22 to 16×23 | 27–60 | 5.2–7.1 | 6–13 | 7–13 |
| **31–60 (pack 2)** | 16×18 to 16×23 | 23–56 | 5.1–7.8 | 2–11 | 7–16 |

| Pack | Avg. arrows | Avg. chain depth | Avg. arrow length | Locks | Bombs |
|---|---|---|---|---|---|
| 1 | 32 | 9.0 | 5.2 | 42 | 7 |
| 2 | 38 | 10.9 | 6.3 | 118 | 17 |
| 3 (61–80) | 39 | 18.4 | 9.2 | longest arrow ~24 | 7 |
| 3 Genius (81–90) | 57 | 25.3 | 11.2 | longest arrow ~31, 3 free choices per move | 0 |
| 4 Pictures (91–110) | 32 | 15.5 | 8.4 | longest arrow ~26 | 6 |
| 4 Genius pictures (111–120) | 55 | 25.0 | 10.5 | longest arrow ~36 | 0 |

## Tests

The game rules live in `engine/rules.js` (tapping, blocking, ice, locks and keys, bombs, hearts, Shield, stars, coins). The game and the tests both use that file, so the tests check exactly what players get.

```
npm test
```

runs 442 checks in about a second (Node 18 or newer, nothing to install):

| Test file | What it proves |
|---|---|
| `tests/levels.test.js` | **Every one of the 120 levels can be finished without a mistake** (played move by move with the real rules), every level file is well-formed (no overlapping arrows, arrows stay on the board, valid lock pairs, no padlock loops), saving and loading a level changes nothing, Genius is exactly levels 81–90 and 111–120, and `index.html` loads every pack |
| `tests/generator.test.js` | The same seed always gives the same board (so the Daily is identical on every phone), the Daily shows all 14 pictures in 14 days, a whole month of Dailies and every Zen picture board can be solved, and freshly generated pack boards are always solvable |
| `tests/rules.test.js` | Blocking, ice, padlocks and key chains, bomb blast area, hint choice, and that the solver spots a deadlocked board |
| `tests/pictures.test.js` | All 14 pictures draw at every board size they are used on, the board outline matches the picture, levels 91–110 show all 14, no two neighbouring levels repeat a picture, and arrows never give the picture away |
| `tests/rewards.test.js` | Hearts, Shield, Zen, stars, coins, power-up buying, and the Daily streak (across month and year ends, leap day, when it breaks, bonus coins and the 7-day gift) |

`npm run test:browser` is an extra check that opens the real game in a browser and plays levels 1, 2, 9, 12 and 94 (a picture level) and today's Daily by tapping (needs Playwright: `npm i --no-save playwright && npx playwright install chromium`). GitHub runs both on every push (see the Actions tab).

**After building a new level pack**, run `npm test`: it fails if the new pack has a stuck level or if you forgot to add its `<script>` line to `index.html`.

## Releases

See `CHANGELOG.md`. Current version: **v0.3.0**.

## Roadmap

1. Your own music and sounds in `audio/` (list in `audio/README.md`)
2. ~~Pixel-art pictures (animals, Indian festivals, monuments) instead of plain shapes~~ Done in v0.2.0 (Picture Pack), and in Daily and Zen since v0.3.0
3. Rewarded-ad slot for extra hearts (daily streak calendar done in v0.3.0)
4. Android build with Capacitor under Medhaneeka Games
