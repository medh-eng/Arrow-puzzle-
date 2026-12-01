/* Hearts, Shield, stars, coins and buying power-ups. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { Rules: R } = require('./helpers');

const start = (mode = 'journey') => ({ mode, hearts: R.MAX_HEARTS, shield: false, mistakes: 0 });

test('each mistake costs one heart; the third one fails the level', () => {
  let s = start();
  s = R.mistake(s); assert.deepEqual([s.hearts, s.mistakes, s.failed], [2, 1, false]);
  s = R.mistake(s); assert.deepEqual([s.hearts, s.mistakes, s.failed], [1, 2, false]);
  s = R.mistake(s); assert.deepEqual([s.hearts, s.mistakes, s.failed], [0, 3, true]);
});

test('a Shield absorbs one mistake completely, then is used up', () => {
  let s = { ...start(), shield: true };
  s = R.mistake(s);
  assert.equal(s.saved, true);
  assert.equal(s.shield, false);
  assert.equal(s.hearts, 3);
  assert.equal(s.mistakes, 0, 'a shielded bump does not count against your stars');
  s = R.mistake(s);
  assert.equal(s.hearts, 2);
});

test('Zen mode never costs hearts and never fails', () => {
  let s = start('zen');
  for (let i = 0; i < 10; i++) s = R.mistake(s);
  assert.equal(s.hearts, 3);
  assert.equal(s.failed, false);
  assert.equal(s.mistakes, 10);
});

test('mistake() does not change the state it was given', () => {
  const s = start(); const copy = { ...s };
  R.mistake(s);
  assert.deepEqual(s, copy);
});

test('stars: 3 for flawless, 2 for one mistake, 1 for more; Zen is always 3', () => {
  assert.equal(R.stars('journey', 0), 3);
  assert.equal(R.stars('journey', 1), 2);
  assert.equal(R.stars('journey', 2), 1);
  assert.equal(R.stars('daily', 5), 1);
  assert.equal(R.stars('zen', 9), 3);
});

test('coins: first journey clear pays 10 + 5 per star, replays pay 5', () => {
  assert.equal(R.coins('journey', { prevStars: 0, stars: 3 }), 25);
  assert.equal(R.coins('journey', { prevStars: 0, stars: 1 }), 15);
  assert.equal(R.coins('journey', { prevStars: 2, stars: 3 }), 5);
});

test('coins: Daily pays 50 once a day, then 5; Zen pays 5', () => {
  assert.equal(R.coins('daily', { dailyDoneToday: false }), 50);
  assert.equal(R.coins('daily', { dailyDoneToday: true }), 5);
  assert.equal(R.coins('zen'), 5);
});

test('buying a power-up uses a free one first, then coins, and refuses when broke', () => {
  const inv = { hint: 1, reveal: 0, shield: 0 };
  let r = R.buy('hint', inv, 100);
  assert.deepEqual([r.ok, r.inv.hint, r.coins], [true, 0, 100]);
  r = R.buy('hint', r.inv, r.coins);
  assert.deepEqual([r.ok, r.inv.hint, r.coins], [true, 0, 100 - R.COST.hint]);
  r = R.buy('reveal', inv, R.COST.reveal - 1);
  assert.equal(r.ok, false);
  assert.equal(r.coins, R.COST.reveal - 1);
  assert.equal(inv.hint, 1, 'the inventory passed in is not changed');
});

test('power-up prices', () => {
  assert.deepEqual(R.COST, { hint: 30, reveal: 50, shield: 40 });
});
