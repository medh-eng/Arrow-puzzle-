/* The shipped Journey levels: every level is well-formed and can be finished without a mistake.
   This is the most important test: a stuck level means a player who can never progress. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { ROOT, Gen, Rules: R, packFiles, loadLevels } = require('./helpers');
const Pics = require('../engine/pictures.js');

const LEVELS = loadLevels();
const MOVE = 'URDL';

test('there are 120 Journey levels in 4 packs of 30', () => {
  assert.deepEqual(packFiles(), ['pack-01.js', 'pack-02.js', 'pack-03.js', 'pack-04.js']);
  assert.equal(LEVELS.length, 120);
});

test('index.html loads the pictures, engine, rules and every level pack, in that order', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const want = ['engine/pictures.js', 'engine/generator.js', 'engine/rules.js', ...packFiles().map(f => 'levels/' + f)];
  assert.deepEqual(srcs.filter(s => want.includes(s)), want, 'a pack file exists that index.html does not load (or the order is wrong)');
  const inline = html.indexOf('<script>\n');
  for (const s of want) assert.ok(html.indexOf(`src="${s}"`) < inline, s + ' must load before the game script');
});

LEVELS.forEach((lv, idx) => {
  const n = idx + 1;
  test(`level ${n}: well-formed`, () => {
    assert.ok(lv.w >= 5 && lv.h >= 5 && lv.w <= 26 && lv.h <= 36, `board size ${lv.w}x${lv.h}`);
    assert.ok(Gen.SHAPES.includes(lv.s) || lv.s === 'rect' || Pics.isPic(lv.s), 'known shape ' + lv.s);
    if (n > 90) assert.ok(Pics.isPic(lv.s), 'Picture Pack levels show a picture');
    assert.ok(lv.a.length >= 3, 'has arrows');
    const seen = new Set();
    lv.a.forEach((str, id) => {
      const m = /^(\d+)([URDL]+)$/.exec(str);
      assert.ok(m, `arrow ${id} "${str}" is tail cell + moves`);
      let c = +m[1], x = c % lv.w, y = (c / lv.w) | 0;
      const cells = [c];
      for (const ch of m[2]) {
        const [dx, dy] = Gen.DIR[MOVE.indexOf(ch)]; x += dx; y += dy;
        assert.ok(x >= 0 && y >= 0 && x < lv.w && y < lv.h, `arrow ${id} stays on the board`);
        c = y * lv.w + x; cells.push(c);
      }
      assert.equal(new Set(cells).size, cells.length, `arrow ${id} does not cross itself`);
      for (const k of cells) { assert.ok(!seen.has(k), `arrow ${id} overlaps another arrow at cell ${k}`); seen.add(k); }
    });
    const ids = lv.a.length, inRange = i => Number.isInteger(i) && i >= 0 && i < ids;
    (lv.ice || []).forEach(i => assert.ok(inRange(i), 'ice id ' + i));
    (lv.bomb || []).forEach(i => assert.ok(inRange(i), 'bomb id ' + i));
    const locked = new Set();
    (lv.lk || []).forEach(([l, k]) => {
      assert.ok(inRange(l) && inRange(k) && l !== k, `lock pair ${l} -> ${k}`);
      assert.ok(!locked.has(l), `arrow ${l} has only one padlock`);
      locked.add(l);
    });
    // no padlock loops (A waits for B, B waits for A): that would be impossible to open
    const lockOf = new Map((lv.lk || []).map(([l, k]) => [l, k]));
    for (const start of lockOf.keys()) {
      const path = new Set([start]); let cur = lockOf.get(start);
      while (cur !== undefined) { assert.ok(!path.has(cur), `padlock loop through arrow ${start}`); path.add(cur); cur = lockOf.get(cur); }
    }
  });

  test(`level ${n}: can be finished without a single mistake`, () => {
    const g = Gen.decode(lv);
    const r = R.solve(g, { useBombs: false }); // bombs only ever help, so prove it without them
    assert.equal(r.solved, true, `stuck with ${r.stuckWith} arrows left`);
    const extraTaps = (lv.ice || []).length;
    assert.equal(r.taps, lv.a.length + extraTaps, 'one tap per arrow plus one per ice crack');
  });

  test(`level ${n}: encode(decode(level)) gives back the same level`, () => {
    assert.deepEqual(Gen.encode(Gen.decode(lv)), lv);
  });
});

test('levels 1-3 are small tutorial boards with no special arrows', () => {
  for (const lv of LEVELS.slice(0, 3)) {
    assert.ok(lv.w * lv.h <= 7 * 9);
    assert.ok(!lv.ice && !lv.lk && !lv.bomb);
  }
});

const isGenius = n => (n >= 81 && n <= 90) || (n >= 111 && n <= 120);
test('levels 81-90 and 111-120 are the Genius tier and nothing else is', () => {
  LEVELS.forEach((lv, i) => assert.equal(!!lv.g, isGenius(i + 1), `level ${i + 1}`));
});

test('Genius levels have no bombs and use key chains', () => {
  for (const lv of LEVELS.filter((_, i) => isGenius(i + 1))) {
    assert.ok(!lv.bomb, 'no bombs on Genius levels');
    const lockOf = new Map((lv.lk || []).map(([l, k]) => [l, k]));
    const chain = [...lockOf.keys()].some(l => lockOf.has(lockOf.get(l)));
    assert.ok(chain, 'at least one chain of two or more padlocks');
  }
});

test('special arrows arrive on schedule: ice from level 6, locks from 9, bombs from 12', () => {
  const first = key => LEVELS.findIndex(lv => (lv[key] || []).length) + 1;
  assert.equal(first('ice'), 6);
  assert.equal(first('lk'), 9);
  assert.equal(first('bomb'), 12);
});
