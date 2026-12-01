#!/usr/bin/env node
/* Builds a fixed level pack for Arrow Bloom.

   node tools/build-pack.js <pack number> <first level> <how many levels>
   e.g. node tools/build-pack.js 1 1 30     -> levels/pack-01.js (levels 1–30)
        node tools/build-pack.js 2 31 30    -> levels/pack-02.js (levels 31–60)

   For each level it generates many candidate boards from the level recipe, checks each
   one is solvable, and keeps the hardest (80 tries per level in pack 1, 160 from pack 2) (tutorial levels 1–3 keep a gentle one).
   After building a new pack, add its <script src="levels/pack-XX.js"> line to index.html. */
const fs = require('fs'), path = require('path');
const G = require('../engine/generator.js');

const [pack, first, count] = process.argv.slice(2).map(Number);
if (!pack || !first || !count) { console.log('usage: node tools/build-pack.js <pack> <firstLevel> <count>'); process.exit(1); }
// later packs search harder for the toughest board; Genius levels (81-90, ...) get the most tries
const candidatesFor = spec => pack >= 3 ? (spec.genius ? 600 : 200) : pack >= 2 ? 160 : 80;

const out = [], rows = [];
for (let n = first; n < first + count; n++) {
  const spec = G.packSpec(n), cands = [];
  for (let k = 0, C = candidatesFor(spec); k < C; k++) {
    const g = G.gen(spec, G.hashStr(`arrowbloom-pack${pack}-L${n}-${k}`)), m = G.metrics(g);
    if (m.solvable && g.arrows.length >= Math.min(spec.limit, 3)) cands.push({ g, m });
  }
  const key = pack >= 3 ? 'score2' : 'score'; // pack 3+: also counts real choices per move and traps
  cands.sort((a, b) => b.m[key] - a.m[key]);
  const pick = n <= 3 ? cands[Math.floor(cands.length / 2)] : cands[0];
  const enc = G.encode(pick.g), check = G.metrics(G.decode(enc));
  if (!check.solvable || check.arrows !== pick.m.arrows) throw new Error('round-trip failed on level ' + n);
  out.push(enc);
  rows.push([n + (spec.genius ? 'G' : ''), spec.shape, `${spec.W}x${spec.H}`, pick.m.arrows, pick.m.avgLen, pick.m.longest, pick.m.free0, pick.m.depth, pick.m.avgFree, pick.m.traps, pick.m.fill + '%', (enc.ice || []).length, (enc.lk || []).length, (enc.bomb || []).length]);
  process.stderr.write(`level ${n} done (${cands.length} boards)\n`);
}

const file = path.join(__dirname, '..', 'levels', `pack-${String(pack).padStart(2, '0')}.js`);
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file,
  `/* Arrow Bloom level pack ${pack}: levels ${first}–${first + count - 1}. Built by tools/build-pack.js; do not edit by hand. */\n` +
  `(window.ARROW_LEVELS = window.ARROW_LEVELS || []).push(\n${out.map(o => JSON.stringify(o)).join(',\n')}\n);\n`);

console.log('level shape      size   arrows avgLen longest free depth choices traps fill ice locks bombs');
for (const r of rows) console.log(r.map((v, i) => String(v).padEnd([6, 10, 7, 7, 7, 8, 5, 6, 8, 6, 5, 4, 6, 5][i])).join(''));
console.log('wrote', path.relative(process.cwd(), file));
