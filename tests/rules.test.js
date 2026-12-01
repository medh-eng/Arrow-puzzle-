/* Core tap rules: blocking, ice, locks, bombs, hints. Small hand-built boards with known answers. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { Rules: R, board } = require('./helpers');

test('an arrow with a clear path escapes and leaves the board', () => {
  const b = board(5, 5, [{ cells: [[1, 2], [2, 2]] }]); // points right, nothing in front
  assert.equal(R.rayBlock(b, b.arrows[0]), null);
  assert.equal(R.tap(b, b.arrows[0]).kind, 'escape');
  R.escape(b, b.arrows[0]);
  assert.equal(b.arrows[0].alive, false);
  assert.ok([...b.occ].every(v => v === -1), 'its cells are emptied');
});

test('an arrow is blocked by the first arrow in its path, with the right distance', () => {
  const b = board(6, 3, [
    { cells: [[0, 1], [1, 1]] },          // 0: points right
    { cells: [[4, 0], [4, 1], [4, 2]] },  // 1: vertical wall at x=4, points down
  ]);
  const hit = R.rayBlock(b, b.arrows[0]);
  assert.deepEqual(hit, { dist: 2, id: 1 }, 'two empty cells (x=2,3) before the wall');
  const t = R.tap(b, b.arrows[0]);
  assert.equal(t.kind, 'blocked');
  assert.equal(t.blocker.id, 1);
  assert.equal(b.arrows[0].alive, true, 'a blocked tap does not remove the arrow');
});

test('an arrow is never blocked by its own body', () => {
  // a U-shape whose tail sits beside the head's path would not block; a body cell ahead is impossible
  // by construction, but cells behind the head must be ignored
  const b = board(5, 5, [{ cells: [[3, 3], [2, 3], [1, 3]] }]); // points left
  assert.equal(R.rayBlock(b, b.arrows[0]), null);
});

test('arrows block only along the exact line they point, not diagonally', () => {
  const b = board(5, 5, [
    { cells: [[0, 0], [0, 1]] },  // 0: points down along x=0
    { cells: [[1, 3], [2, 3]] },  // 1: sits at x=1..2, off the line
  ]);
  assert.equal(R.isFree(b, b.arrows[0]), true);
});

test('freeing the blocker frees the arrow behind it', () => {
  const b = board(6, 3, [
    { cells: [[0, 1], [1, 1]] },
    { cells: [[4, 0], [4, 1], [4, 2], [5, 2]] }, // ends pointing right, off the board
  ]);
  assert.equal(R.isFree(b, b.arrows[0]), false);
  assert.equal(R.tap(b, b.arrows[1]).kind, 'escape');
  R.escape(b, b.arrows[1]);
  assert.equal(R.isFree(b, b.arrows[0]), true);
});

test('ice: the first tap only cracks it, the second tap moves it', () => {
  const b = board(4, 4, [{ cells: [[0, 0], [1, 0]], ice: 1 }]);
  const a = b.arrows[0];
  assert.equal(R.tap(b, a).kind, 'crack');
  assert.equal(a.alive, true);
  assert.equal(a.ice, 0);
  assert.equal(R.tap(b, a).kind, 'escape');
});

test('ice cracks even when the arrow is blocked, and cracking is never a mistake', () => {
  const b = board(4, 2, [{ cells: [[0, 0], [1, 0]], ice: 1 }, { cells: [[3, 0], [3, 1]] }]);
  assert.equal(R.tap(b, b.arrows[0]).kind, 'crack');
  assert.equal(R.tap(b, b.arrows[0]).kind, 'blocked');
});

test('lock and key: a padlocked arrow will not move until its key arrow has left', () => {
  const b = board(5, 5, [
    { cells: [[0, 4], [1, 4]], lock: 1 }, // 0: locked by arrow 1
    { cells: [[2, 0], [2, 1]] },          // 1: the golden key, points down
  ]);
  const [locked, key] = b.arrows;
  assert.equal(key.key, 0, 'board() links the key back to the lock');
  assert.equal(R.isLocked(b, locked), true);
  assert.equal(R.isFree(b, locked), false);
  assert.equal(R.tap(b, locked).kind, 'locked');
  assert.equal(locked.alive, true, 'tapping a lock is not a mistake and changes nothing');
  assert.equal(R.escape(b, key), 0, 'escaping the key reports which lock it opened');
  assert.equal(R.isLocked(b, locked), false);
  assert.equal(R.tap(b, locked).kind, 'escape');
});

test('key chains open one after another', () => {
  const b = board(6, 6, [
    { cells: [[0, 0], [1, 0]], lock: 1 },
    { cells: [[0, 2], [1, 2]], lock: 2 },
    { cells: [[0, 4], [1, 4]] },
  ]);
  assert.equal(R.isLocked(b, b.arrows[0]), true);
  assert.equal(R.isLocked(b, b.arrows[1]), true);
  R.escape(b, b.arrows[2]);
  assert.equal(R.isLocked(b, b.arrows[1]), false);
  assert.equal(R.isLocked(b, b.arrows[0]), true, 'still waiting for arrow 1');
});

test('bomb clears every arrow touching the 3 x 3 square around its head, and nothing further', () => {
  const b = board(9, 9, [
    { cells: [[2, 4], [3, 4], [4, 4]], bomb: 1 }, // 0: bomb, head at (4,4), points right
    { cells: [[5, 2], [5, 3]] },                  // 1: touches (5,3), diagonal neighbour: cleared
    { cells: [[4, 6], [4, 5]] },                  // 2: touches (4,5): cleared
    { cells: [[7, 7], [8, 7]] },                  // 3: 3 cells away: survives
    { cells: [[6, 0], [6, 1]] },                  // 4: (6,1) is 2 columns away: survives
    { cells: [[2, 6], [2, 7]] },                  // 5: (2,6) is exactly 2 away diagonally: survives
  ]);
  R.escape(b, b.arrows[0]);
  const hit = R.blast(b, b.arrows[0]).map(a => a.id).sort();
  assert.deepEqual(hit, [1, 2]);
  assert.equal(b.arrows[3].alive, true);
  assert.equal(b.arrows[4].alive, true);
  assert.equal(b.arrows[5].alive, true, 'the blast is 3 x 3, not 5 x 5');
  for (const id of hit) assert.ok(b.arrows[id].cells.every(i => b.occ[i] === -1));
});

test('a bomb that clears a golden key opens its padlock', () => {
  const b = board(7, 7, [
    { cells: [[1, 3], [2, 3], [3, 3]], bomb: 1 },
    { cells: [[4, 2], [4, 1]] },               // key, beside the bomb head
    { cells: [[0, 6], [1, 6]], lock: 1 },      // locked by arrow 1
  ]);
  R.escape(b, b.arrows[0]);
  R.blast(b, b.arrows[0]);
  assert.equal(b.arrows[1].alive, false);
  assert.equal(R.isLocked(b, b.arrows[2]), false);
});

test('arrows in flight (moving) are not free, cannot be tapped and are not hit by bombs', () => {
  const b = board(5, 5, [{ cells: [[0, 0], [1, 0]], bomb: 1 }, { cells: [[2, 1], [2, 2]] }]);
  b.arrows[1].moving = true;
  assert.equal(R.isFree(b, b.arrows[1]), false);
  assert.equal(R.tap(b, b.arrows[1]).kind, 'ignored');
  R.escape(b, b.arrows[0]);
  assert.deepEqual(R.blast(b, b.arrows[0]), []);
});

test('hint points at the free arrow with the highest id, and never at a blocked or locked one', () => {
  const b = board(6, 6, [
    { cells: [[0, 0], [1, 0]] },             // 0: free
    { cells: [[0, 2], [1, 2]] },             // 1: blocked by 3
    { cells: [[0, 4], [1, 4]], lock: 0 },    // 2: locked
    { cells: [[3, 1], [3, 2], [3, 3]] },     // 3: free, points down
  ]);
  assert.equal(R.hintTarget(b).id, 3);
  R.escape(b, b.arrows[3]);
  assert.equal(R.hintTarget(b).id, 1, 'arrow 1 is free once 3 has gone');
});

test('solve() clears a board that needs ice, a chain and a lock, without a single mistake', () => {
  const b = board(6, 4, [
    { cells: [[0, 1], [1, 1]], lock: 2 },
    { cells: [[3, 0], [3, 1], [3, 2]], ice: 1 },
    { cells: [[5, 3], [5, 2]] },
  ]);
  const r = R.solve(b);
  assert.equal(r.solved, true);
  assert.equal(r.taps, 4, 'three escapes plus one ice crack');
});

test('solve() reports a deadlock instead of looping forever', () => {
  // two arrows pointing at each other can never leave
  const b = board(4, 1, [{ cells: [[0, 0], [1, 0]] }, { cells: [[3, 0], [2, 0]] }]);
  const r = R.solve(b);
  assert.equal(r.solved, false);
  assert.equal(r.stuckWith, 2);
});
