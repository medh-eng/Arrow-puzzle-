# Arrow Bloom audio files

**Status (1 Dec 2026):** in the game: `music-game.mp3` and `music-menu.mp3`. Both originally ended with a fade-out, which would have caused a dip and a jump every time they looped, so each was cut just before its fade on a bar line found by matching the rhythm (game: exactly 40 bars at 75 BPM = 2:08; menu: 1:24) and blended back into its start with a short crossfade for a seamless loop. Both were loudness-matched to a calm -18 LUFS (the game track was quite loud) and re-encoded at 128 kbps, about half the size. Sound effects still use the built-in sounds until you add files from the list below.

Put the files in this folder with **exactly these names**. The game picks up each file it finds. Anything missing falls back to the built-in sound, so you can add them one at a time.

Format: **.mp3**, 44.1 kHz. Trim the silence at the start of every sound effect. This is a calm puzzle, so keep effects soft and pleasant, never harsh. Write down the Pixabay page link for every file you use (in the "Source" column).

## Music (loops)

| File | What it should sound like | Pixabay search terms | Source |
|---|---|---|---|
| `music-game.mp3` | Main track. Calm lo-fi / chill electronic, 75–90 BPM, soft piano or keys, gentle beat, no vocals, loops cleanly, 2–3 min. **Most important file**: players hear it for hours | "lofi chill", "relaxing puzzle", "calm study beat", "chillhop loop" | |
| `music-menu.mp3` | Softer, dreamier version for the home screen, no drums | "dreamy piano ambient", "calm ambient pad" | |

## Sound effects

| File | When it plays | What to look for | Pixabay search terms |
|---|---|---|---|
| `escape.mp3` | Arrow slides out. **Most important effect** | Soft pluck or bell with a clear musical note plus a light whoosh. The game raises its pitch for Flow streaks | "soft pluck", "marimba note", "bell whoosh", "kalimba" |
| `blocked.mp3` | Arrow bumps into another | Soft, dull thud (not a harsh buzzer) | "soft thud", "wood knock", "bump" |
| `heart-lost.mp3` | Heart lost | Short gentle down-swoop | "lose life soft", "negative soft" |
| `tap.mp3` | Any tap | Tiny click | "soft tap", "ui tap" |
| `ice-crack.mp3` | Ice arrow cracked | Short ice/glass crack | "ice crack", "glass crack short" |
| `locked.mp3` | Tapping a padlocked arrow | Small lock rattle | "lock rattle", "locked door" |
| `unlock.mp3` | Key frees a padlock | Key turn + click | "unlock", "key turn" |
| `bomb.mp3` | Bomb arrow clears its neighbours | Soft pop-explosion with sparkle (friendly, not scary) | "magic pop explosion", "cartoon boom" |
| `hint.mp3` | Hint used | Light twinkle | "twinkle", "magic hint" |
| `reveal.mp3` | Reveal used | Shimmering sweep | "shimmer", "magic reveal" |
| `shield.mp3` | Shield on / shield saves you | Soft energy hum rising | "shield up", "force field" |
| `coin.mp3` | Coins earned / spent | Coin ding | "coin", "collect coin" |
| `star.mp3` | Each star on the win screen | Bright single ding (the game pitches it up for stars 2 and 3) | "star collect", "ding" |
| `level-complete.mp3` | Board cleared | Happy short fanfare / chime cascade, 2–3 s | "level complete", "success chime" |
| `fail.mp3` | Out of hearts | Soft descending tune | "game over soft" |
| `click.mp3` | Menu buttons | Clean UI click | "button click" |

## If you generate music with Gemini (or another music AI)

- **Game:** "Calm lo-fi chillhop for a relaxing puzzle game, 82 BPM, soft electric piano chords, warm bass, gentle brushed drums, no vocals, seamless loop, cosy and focused"
- **Menu:** "Dreamy ambient piano with soft pads, 72 BPM, no drums, no vocals, seamless loop, peaceful night mood"

Note: files only load when the game runs from a web address (GitHub Pages, for example), not when you double-click `index.html` on your computer.
