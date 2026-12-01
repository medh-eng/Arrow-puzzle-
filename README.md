# ARROW BLOOM

A relaxing arrow-escape puzzle. Tap a glowing arrow and it slides out the way it points. If another arrow is in the way, it bumps and you lose a heart. Every arrow you free makes a hidden mosaic picture bloom underneath, and clearing the board reveals the whole shape.

Play it: open `index.html` in a browser, or switch on GitHub Pages (Settings → Pages → main branch). One file, no install, works on phones.

## What's new compared to other arrow puzzles

| Feature | What it does |
|---|---|
| **Hidden picture bloom** | Each level is a shape (heart, moon, star, diamond, honeycomb, plus, ring, clover). Freed cells light up as a coloured mosaic. Clear the board and the full picture glows with confetti |
| **Colour & light** | Arrows are thin neon light-lines in a smooth colour gradient instead of black ink. Each arrow leaves a sparkle trail as it flies out |
| **5 worlds** | Neon City, Sunset Bay, Deep Ocean, Firefly Forest and Cosmos. The palette changes every 10 levels |
| **Flow streak** | Free arrows quickly, one after another, and each escape plays the next note of a melody (shown as "Flow ×3") |
| **Special arrows** | **Ice** needs one tap to crack. A **padlocked** arrow waits until its **golden key** arrow is freed. A **bomb** arrow clears its neighbours when it leaves |
| **Power-ups** | **Hint** shows one free arrow. **Reveal** lights up every free arrow for 4 s. **Shield** forgives your next mistake. Use free ones, or buy with coins |
| **Hard but fair levels** | Level packs where each level is the hardest of 80 candidates, and every one is checked to be solvable |
| **3 modes** | **Journey** (levels with 1–3 stars), **Daily** (one new puzzle a day, bonus coins), **Zen** (no hearts, endless) |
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

## Levels come in packs

Journey levels are fixed puzzles stored in level packs, so every player gets the same level 1, 2, 3 and so on.

| Pack | Levels | File |
|---|---|---|
| 1 | 1–30 | `levels/pack-01.js` |
| 2 | 31–60 | `levels/pack-02.js` |

**To add the next pack** (needs Node.js):

```
node tools/build-pack.js 3 61 30
```

That writes `levels/pack-03.js` (levels 61–90). Then add one line to `index.html`, under the last pack line:

```html
<script src="levels/pack-03.js"></script>
```

When a player finishes the last level in the packs, the game shows a "Pack complete" screen and points them to Daily and Zen until the next pack arrives.

### How a pack is built

- `engine/generator.js` makes the boards. An arrow is only added if its exit line is empty at that moment, and tails only grow into cells that no later arrow needs as its exit. So the remaining arrow that was added last always has a clear way out, and **no level can get stuck**.
- Boards are filled from the centre outwards, so outer arrows trap inner ones. That creates long chains of "free this one first".
- For each level, `tools/build-pack.js` makes 80 candidate boards (160 from pack 2 on) and keeps the **hardest**: deepest chain, fewest arrows free at the start, and the most and longest arrows. It then checks again that the saved level can be solved.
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

## Roadmap

1. Your own music and sounds in `audio/` (list in `audio/README.md`)
2. Pixel-art pictures (animals, Indian festivals, monuments) instead of plain shapes
3. Rewarded-ad slot for extra hearts, daily streak calendar
4. Android build with Capacitor under Medhaneeka Games
