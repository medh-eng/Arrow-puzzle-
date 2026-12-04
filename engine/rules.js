/* Arrow Bloom game rules: pure logic with no drawing, sound or timers.
   The game (index.html) and the automated tests (tests/) both use this file, so the
   tests check exactly the rules players get.

   A "board" is any object with W, H, occ and arrows, as made by ArrowGen.decode/gen:
     occ[cell]  = id of the arrow on that cell, or -1
     arrows[id] = { id, cells (tail ... head), dir (0 up, 1 right, 2 down, 3 left),
                    alive, ice, lock (id of the key arrow or -1), key (id of the arrow it unlocks or -1), bomb, moving } */
(function (root) {
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const MAX_HEARTS = 3;
  const COST = { hint: 30, reveal: 50, shield: 40 };

  const head = a => a.cells[a.cells.length - 1];
  const xy = (b, i) => [i % b.W, (i / b.W) | 0];

  /* First arrow in the way of `a`, walking from its head in the direction it points.
     Returns { dist, id } (dist = empty cells before the blocker) or null when the path is clear. */
  function rayBlock(b, a) {
    const [dx, dy] = DIR[a.dir];
    let [x, y] = xy(b, head(a)), d = 0;
    x += dx; y += dy;
    while (x >= 0 && y >= 0 && x < b.W && y < b.H) {
      const o = b.occ[y * b.W + x];
      if (o >= 0 && o !== a.id) return { dist: d, id: o };
      d++; x += dx; y += dy;
    }
    return null;
  }

  /* A padlocked arrow stays locked while its golden key arrow is still on the board. */
  const isLocked = (b, a) => a.lock >= 0 && b.arrows[a.lock].alive;

  /* Can this arrow leave right now if tapped? (Ice arrows count as free: the tap only cracks them.) */
  const isFree = (b, a) => a.alive && !a.moving && !isLocked(b, a) && !rayBlock(b, a);

  /* What a tap on arrow `a` does. Only cracking ice changes the board here; the caller then runs
     escape() or treats 'blocked' as a mistake once its bump animation lands.
     Returns { kind: 'crack' | 'locked' | 'escape' | 'blocked', blocker?: { dist, id } } */
  function tap(b, a) {
    if (!a.alive || a.moving) return { kind: 'ignored' };
    if (a.ice) { a.ice = 0; return { kind: 'crack' }; }
    if (isLocked(b, a)) return { kind: 'locked' };
    const blocker = rayBlock(b, a);
    return blocker ? { kind: 'blocked', blocker } : { kind: 'escape' };
  }

  /* Remove an arrow from the board. Returns the id of the padlocked arrow it opened, or -1. */
  function remove(b, a) {
    a.alive = false;
    for (const i of a.cells) if (b.occ[i] === a.id) b.occ[i] = -1;
    return a.key;
  }
  const escape = remove;

  /* Bomb: when a bomb arrow leaves, every other arrow with a cell within 1 cell (a 3 x 3 square)
     of the bomb's head is cleared too. Returns the arrows it cleared (already removed). */
  function blast(b, bomb) {
    const [hx, hy] = xy(b, head(bomb)), hit = [];
    for (const o of b.arrows) {
      if (!o.alive || o.moving || o.id === bomb.id) continue;
      if (o.cells.some(i => { const [x, y] = xy(b, i); return Math.abs(x - hx) <= 1 && Math.abs(y - hy) <= 1; })) { remove(b, o); hit.push(o); }
    }
    return hit;
  }

  /* A bump. Zen never costs hearts, a Shield absorbs one mistake, otherwise lose a heart;
     at 0 hearts the level is failed. Returns the new state plus what happened. */
  function mistake(s) {
    const out = { mode: s.mode, hearts: s.hearts, shield: s.shield, mistakes: s.mistakes + 1, failed: false, saved: false };
    if (s.mode === 'zen') return out;
    if (s.shield) { out.shield = false; out.saved = true; out.mistakes = s.mistakes; return out; }
    out.hearts = s.hearts - 1;
    out.failed = out.hearts <= 0;
    return out;
  }

  /* Stars: 3 with no mistakes, 2 with one, 1 otherwise. Zen always gives 3. */
  const stars = (mode, mistakes) => mode === 'zen' ? 3 : mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;

  /* Coins for a win. Journey: 10 + 5 per star the first time, 5 for a replay.
     Daily: 50 the first win of the day, then 5. Zen: 5. */
  function coins(mode, { prevStars = 0, stars: st = 3, dailyDoneToday = false } = {}) {
    if (mode === 'journey') return prevStars ? 5 : 10 + st * 5;
    if (mode === 'daily') return dailyDoneToday ? 5 : 50;
    return 5;
  }

  /* Paying for a power-up: use a free one from the inventory first, then coins.
     Returns { ok, inv, coins } without changing the inputs. */
  function buy(kind, inv, wallet) {
    if (inv[kind] > 0) return { ok: true, inv: { ...inv, [kind]: inv[kind] - 1 }, coins: wallet };
    if (wallet >= COST[kind]) return { ok: true, inv: { ...inv }, coins: wallet - COST[kind] };
    return { ok: false, inv: { ...inv }, coins: wallet };
  }

  /* Hint picks the free arrow added last by the generator (highest id), which is always safe. */
  function hintTarget(b) {
    let best = null;
    for (const a of b.arrows) if (isFree(b, a) && (!best || a.id > best.id)) best = a;
    return best;
  }

  /* Play a whole board using only the rules above, never making a mistake: tap the hint arrow
     (cracking ice when needed) until the board is empty. Bombs blast as in the game.
     Returns { solved, taps, stuckWith } and leaves the board as it ended. */
  function solve(b, { useBombs = true } = {}) {
    let taps = 0, guard = b.arrows.length * 3 + 10;
    while (b.arrows.some(a => a.alive)) {
      if (guard-- <= 0) return { solved: false, taps, stuckWith: b.arrows.filter(a => a.alive).length };
      const a = hintTarget(b);
      if (!a) return { solved: false, taps, stuckWith: b.arrows.filter(a => a.alive).length };
      const r = tap(b, a); taps++;
      if (r.kind === 'crack') continue;
      if (r.kind !== 'escape') return { solved: false, taps, stuckWith: b.arrows.filter(a => a.alive).length };
      escape(b, a);
      if (useBombs && a.bomb) blast(b, a);
    }
    return { solved: true, taps, stuckWith: 0 };
  }

  /* Daily streak. Dates are 'YYYY-MM-DD' (the player's own calendar day).
     streak(prev, date): the streak after finishing the Daily on `date`. Finishing again the same day changes nothing;
     finishing the day after the last one adds a day; missing a day starts again at 1. */
  const dayNo = d => Math.round(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5);
  function streak(prev = {}, date) {
    const count = prev.count || 0, best = prev.best || 0;
    if (prev.last === date) return { count, best, last: date };
    const next = prev.last && dayNo(date) - dayNo(prev.last) === 1 ? count + 1 : 1;
    return { count: next, best: Math.max(best, next), last: date };
  }
  /* The streak as it stands today: still alive if the last Daily was today or yesterday, otherwise 0. */
  function streakNow(prev = {}, date) {
    if (!prev.last) return 0;
    const gap = dayNo(date) - dayNo(prev.last);
    return gap === 0 || gap === 1 ? prev.count || 0 : 0;
  }
  /* Extra reward for the first Daily clear of the day: +10 coins per streak day from day 2 (up to +70),
     and every 7th day in a row a free Shield and a free Reveal. */
  function streakReward(count) {
    return { coins: count >= 2 ? Math.min(count, 7) * 10 : 0, gift: count > 0 && count % 7 === 0 ? { shield: 1, reveal: 1 } : null };
  }

  const api = { streak, streakNow, streakReward, DIR, MAX_HEARTS, COST, head, rayBlock, isLocked, isFree, tap, escape, remove, blast, mistake, stars, coins, buy, hintTarget, solve };
  root.ArrowRules = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
