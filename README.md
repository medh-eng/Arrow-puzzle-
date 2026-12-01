# ARROW BLOOM

A relaxing arrow-escape puzzle. Tap a glowing arrow and it slides out the way it points. If another arrow is in the way, it bumps and you lose a heart. Every arrow you free makes a hidden mosaic picture bloom underneath, and clearing the board reveals the whole shape.

Play it: open `index.html` in a browser, or switch on GitHub Pages (Settings → Pages → main branch). One file, no install, works on phones.

## What's new compared to other arrow puzzles

| Feature | What it does |
|---|---|
| **Hidden picture bloom** | Each level is a shape (heart, moon, star, diamond, honeycomb, plus, ring, clover). Freed cells light up as a coloured mosaic. Clear the board and the full picture glows with confetti |
| **Colour & light** | Arrows are neon light-lines in a smooth colour gradient instead of black ink. Each arrow leaves a sparkle trail as it flies out |
| **5 worlds** | Neon City, Sunset Bay, Deep Ocean, Firefly Forest and Cosmos. The palette changes every 10 levels |
| **Flow streak** | Free arrows quickly, one after another, and each escape plays the next note of a melody (shown as "Flow ×3") |
| **Special arrows** | **Ice** needs one tap to crack. A **padlocked** arrow waits until its **golden key** arrow is freed. A **bomb** arrow clears its neighbours when it leaves |
| **Power-ups** | **Hint** shows one free arrow. **Reveal** lights up every free arrow for 4 s. **Shield** forgives your next mistake. Use free ones, or buy with coins |
| **Fair levels** | Every level is generated so it can always be solved. There are endless levels, and each level number is always the same puzzle |
| **3 modes** | **Journey** (levels with 1–3 stars), **Daily** (one new puzzle a day, bonus coins), **Zen** (no hearts, endless) |
| **Rewards** | Stars per level (3 = no mistakes), coins, level select with your stars |
| **Music** | Built-in calm lo-fi track. Replace it with your own files (see `audio/README.md`) |

## How levels are made

An arrow can only be added if its exit line is empty at that moment. Because of this, the remaining arrow that was added last always has a clear way out, so no level can get stuck. Tails then grow into leftover gaps without breaking that rule, which gives dense, maze-like boards. Levels 1–120 were each auto-solved during testing.

## Difficulty curve

| Levels | What changes |
|---|---|
| 1–3 | Tutorial boards with auto-hints |
| 4+ | Picture shapes, bigger boards (up to 12 × 16) |
| 6+ | Ice arrows |
| 10+ | Lock and key |
| 14+ | Bomb arrows on even levels |
| 25+ | Two lock-and-key pairs |

## Roadmap

1. Your own music and sounds in `audio/` (list in `audio/README.md`)
2. Pixel-art pictures (animals, Indian festivals, monuments) instead of plain shapes
3. Rewarded-ad slot for extra hearts, daily streak calendar
4. Android build with Capacitor under Medhaneeka Games
