/* The level generator: same seed gives the same board, and freshly generated boards
   (used live for Daily and Zen, and to build new packs) are always solvable. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { Gen, Rules: R } = require('./helpers');

test('hashStr and mulberry are stable (Daily puzzles must match on every phone)', () => {
  assert.equal(Gen.hashStr('daily-2026-12-01'), Gen.hashStr('daily-2026-12-01'));
  assert.notEqual(Gen.hashStr('daily-2026-12-01'), Gen.hashStr('daily-2026-12-02'));
  assert.equal(Gen.hashStr(''), 2166136261);
  const a = Gen.mulberry(42), b = Gen.mulberry(42);
  for (let i = 0; i < 50; i++) { const v = a(); assert.equal(v, b()); assert.ok(v >= 0 && v < 1); }
});

test('the same recipe and seed always give the same board', () => {
  for (const n of [5, 20, 45, 70, 85]) {
    const spec = Gen.packSpec(n), seed = Gen.hashStr('repeat-' + n);
    assert.deepEqual(Gen.encode(Gen.gen(spec, seed)), Gen.encode(Gen.gen(spec, seed)), 'level recipe ' + n);
  }
});

test('the Daily board is the same for everyone on a given date', () => {
  // mirrors startLevel('daily') in index.html
  const daily = date => {
    const h = Gen.hashStr('daily-' + date), sp = Gen.packSpec(21 + h % 9), DS = ['rect', 'heart', 'circle', 'hexagon', 'clover', 'diamond'];
    sp.shape = DS[h % DS.length]; sp.W = sp.shape === 'rect' ? 15 : 16; sp.H = sp.shape === 'rect' ? 21 : 18;
    return Gen.encode(Gen.best(sp, h, 10));
  };
  assert.deepEqual(daily('2026-12-01'), daily('2026-12-01'));
  assert.notDeepEqual(daily('2026-12-01'), daily('2026-12-02'));
});

/* Live boards: Daily uses recipes 21-29, Zen uses 6-27. Pack recipes cover 1-90+. */
const RECIPES = [1, 2, 3, 6, 9, 12, 15, 21, 27, 30, 39, 48, 57, 60];
for (const n of RECIPES) {
  test(`fresh boards from level recipe ${n} are always solvable (25 seeds)`, () => {
    const spec = Gen.packSpec(n);
    for (let k = 0; k < 25; k++) {
      const g = Gen.gen(spec, Gen.hashStr(`t${n}-${k}`));
      assert.ok(g.arrows.length >= 3, 'has arrows');
      assert.equal(Gen.metrics(g).solvable, true, `seed ${k}: metrics says unsolvable`);
      const r = R.solve(g, { useBombs: false });
      assert.equal(r.solved, true, `seed ${k}: stuck with ${r.stuckWith} arrows`);
    }
  });
}

for (const n of [61, 75, 81, 90]) {
  test(`fresh big boards from recipe ${n} (trap-maximising generator) are solvable (4 seeds)`, () => {
    const spec = Gen.packSpec(n);
    for (let k = 0; k < 4; k++) {
      const g = Gen.gen(spec, Gen.hashStr(`big${n}-${k}`));
      assert.equal(R.solve(g, { useBombs: false }).solved, true, `seed ${k}`);
    }
  });
}

test('Zen boards: every recipe Zen can pick is solvable through best()', () => {
  for (let z = 1; z <= 22; z++) {
    const g = Gen.best(Gen.packSpec(6 + (z % 22)), Gen.hashStr('zen-' + z + '-test'), 6);
    assert.equal(R.solve(g).solved, true, 'zen ' + z);
  }
});

test('packSpec keeps phone-sized boards up to level 60 and grows difficulty', () => {
  for (let n = 1; n <= 60; n++) {
    const s = Gen.packSpec(n);
    assert.ok(s.W <= 16 && s.H <= 24, `level ${n}: ${s.W}x${s.H}`);
    assert.ok(s.minLen <= s.maxLen, `level ${n}: arrow lengths`);
  }
  assert.ok(Gen.packSpec(30).maxLen >= Gen.packSpec(4).maxLen);
  assert.equal(Gen.packSpec(81).genius, true);
  assert.equal(Gen.packSpec(80).genius, false);
  assert.equal(Gen.packSpec(90).W, 26, 'level 90 is the 26 x 36 finale');
});

test('metrics: solvable boards report a positive depth and at least one free arrow', () => {
  const g = Gen.gen(Gen.packSpec(10), 7);
  const m = Gen.metrics(g);
  assert.equal(m.solvable, true);
  assert.ok(m.free0 >= 1 && m.depth >= 1 && m.depth <= m.arrows);
});

test('metrics detects an unsolvable board', () => {
  const g = Gen.decode({ w: 5, h: 5, s: 'rect', a: ['0RR', '4LL'] }); // two arrows facing each other on row 0
  assert.equal(Gen.metrics(g).solvable, false);
});
