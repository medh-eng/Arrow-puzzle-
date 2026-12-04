/* Picture Pack (levels 91+): every hidden picture draws properly, and the levels use them well. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { ROOT, Gen, loadLevels } = require('./helpers');
const P = require('../engine/pictures.js');

const LEVELS = loadLevels();
const HEX = /^#[0-9a-f]{6}$/;

test('there are 14 pictures with unique ids, a name and a fact', () => {
  assert.equal(P.LIST.length, 14);
  assert.equal(new Set(P.LIST.map(p => p.id)).size, 14);
  for (const p of P.LIST) {
    assert.ok(p.name && p.fact && p.fact.endsWith('.'), p.id);
    assert.ok(['shape', 'scene'].includes(p.kind), p.id);
  }
});

for (const p of P.LIST) {
  test(`picture ${p.id}: draws at every board size it is used on`, () => {
    const sizes = p.kind === 'scene' ? [[18, 25], [21, 29], [24, 34], [26, 36]] : [[19, 21], [22, 24], [26, 28]];
    for (const [W, H] of sizes) {
      const c = P.colours(P.PREFIX + p.id, W, H), filled = c.filter(Boolean);
      filled.forEach(v => assert.match(v, HEX));
      if (p.kind === 'scene') assert.equal(filled.length, W * H, 'a scene colours every cell');
      else assert.ok(filled.length > W * H * .25 && filled.length < W * H, `silhouette covers ${filled.length} of ${W * H} cells`);
      assert.ok(new Set(filled).size >= 4, 'at least 4 colours, so it reads as a picture');
      assert.deepEqual([...Gen.makeMask(P.PREFIX + p.id, W, H)], c.map(v => v ? 1 : 0), 'board outline = picture outline');
    }
  });
}

test('levels 91-110 show every one of the 14 pictures', () => {
  const first = LEVELS.slice(90, 110).map(lv => lv.s);
  assert.equal(new Set(first).size, 14);
});

test('neighbouring Picture Pack levels never show the same picture', () => {
  for (let i = 91; i < LEVELS.length; i++) assert.notEqual(LEVELS[i].s, LEVELS[i - 1].s, `levels ${i} and ${i + 1}`);
});

test('tall boards show scenes and square boards show silhouettes', () => {
  LEVELS.slice(90).forEach((lv, i) => {
    const tall = lv.h / lv.w > 1.25;
    assert.equal(P.get(lv.s).kind, tall ? 'scene' : 'shape', `level ${91 + i} (${lv.w}x${lv.h})`);
  });
});

test('the pack recipe and the shipped pack agree on every picture', () => {
  LEVELS.slice(90).forEach((lv, i) => assert.equal(Gen.packSpec(91 + i).shape, lv.s, `level ${91 + i}`));
});

test('the arrows are never coloured by the picture (it stays hidden until it blooms)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(html, /a\.col=L\.color\[/, 'arrow colour comes from the theme gradient');
});
