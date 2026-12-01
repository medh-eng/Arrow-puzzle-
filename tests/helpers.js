/* Shared helpers for the Arrow Bloom tests. Run all tests with:  npm test  (or  node --test tests/) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const Gen = require('../engine/generator.js');
const Rules = require('../engine/rules.js');

/* Level pack files are browser scripts that push onto window.ARROW_LEVELS; run them in a sandbox. */
function packFiles() {
  return fs.readdirSync(path.join(ROOT, 'levels')).filter(f => /^pack-\d+\.js$/.test(f)).sort();
}
function loadLevels() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  for (const f of packFiles()) vm.runInContext(fs.readFileSync(path.join(ROOT, 'levels', f), 'utf8'), sandbox, { filename: f });
  return JSON.parse(JSON.stringify(sandbox.window.ARROW_LEVELS || [])); // plain objects from this realm
}

/* Build a small board by hand. Each arrow is a list of [x, y] cells from tail to head;
   it points the way its last step goes. Extra fields (ice, lock, key, bomb) are copied over. */
function board(W, H, list) {
  const occ = new Int16Array(W * H).fill(-1);
  const arrows = list.map((spec, id) => {
    const cells = spec.cells.map(([x, y]) => y * W + x);
    const [x1, y1] = spec.cells[spec.cells.length - 2], [x2, y2] = spec.cells[spec.cells.length - 1];
    const dir = Rules.DIR.findIndex(([dx, dy]) => dx === x2 - x1 && dy === y2 - y1);
    if (dir < 0) throw new Error('arrow ' + id + ' is not a straight step at its head');
    cells.forEach(i => { if (occ[i] >= 0) throw new Error('overlap at ' + i); occ[i] = id; });
    return { id, cells, dir, alive: true, ice: 0, lock: -1, key: -1, bomb: 0, ...spec, cells };
  });
  arrows.forEach(a => { if (a.lock >= 0) arrows[a.lock].key = a.id; });
  return { W, H, occ, arrows };
}

module.exports = { ROOT, Gen, Rules, packFiles, loadLevels, board };
