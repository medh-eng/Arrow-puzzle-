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

/* Daily streak */
test('finishing the Daily on following days grows the streak; missing a day starts again', () => {
  let s = R.streak(undefined, '2026-12-01');
  assert.deepEqual(s, { count: 1, best: 1, last: '2026-12-01' });
  s = R.streak(s, '2026-12-02'); assert.equal(s.count, 2);
  s = R.streak(s, '2026-12-02'); assert.equal(s.count, 2, 'a second clear on the same day changes nothing');
  s = R.streak(s, '2026-12-03'); assert.equal(s.count, 3);
  s = R.streak(s, '2026-12-05'); assert.deepEqual([s.count, s.best], [1, 3], 'missed the 4th: back to 1, best kept');
});

test('streaks run across month and year ends', () => {
  assert.equal(R.streak({ count: 4, best: 4, last: '2026-11-30' }, '2026-12-01').count, 5);
  assert.equal(R.streak({ count: 9, best: 9, last: '2026-12-31' }, '2027-01-01').count, 10);
  assert.equal(R.streak({ count: 2, best: 2, last: '2028-02-28' }, '2028-02-29').count, 3, 'leap day');
});

test('the streak shown today stays alive until a full day is missed', () => {
  const s = { count: 6, best: 8, last: '2026-12-03' };
  assert.equal(R.streakNow(s, '2026-12-03'), 6);
  assert.equal(R.streakNow(s, '2026-12-04'), 6, 'still playable today');
  assert.equal(R.streakNow(s, '2026-12-05'), 0, 'broken');
  assert.equal(R.streakNow(undefined, '2026-12-05'), 0);
});

test('streak rewards: +10 coins per day from day 2, capped at +70, and a gift every 7th day', () => {
  assert.deepEqual(R.streakReward(1), { coins: 0, gift: null });
  assert.equal(R.streakReward(2).coins, 20);
  assert.equal(R.streakReward(7).coins, 70);
  assert.equal(R.streakReward(30).coins, 70);
  assert.deepEqual(R.streakReward(7).gift, { shield: 1, reveal: 1 });
  assert.deepEqual(R.streakReward(14).gift, { shield: 1, reveal: 1 });
  assert.equal(R.streakReward(8).gift, null);
});
