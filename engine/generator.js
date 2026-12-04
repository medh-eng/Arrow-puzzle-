/* Arrow Bloom level generator.
   Used by the game (Daily and Zen boards) and by tools/build-pack.js (fixed level packs).

   Why every level is solvable: an arrow is only added if its exit line is empty at that
   moment, and tails only grow into cells that no later arrow needs as its exit. So the
   remaining arrow that was added last always has a clear way out. */
(function (root) {
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left
  const MOVE = 'URDL';
  const SHAPES = ['heart', 'circle', 'diamond', 'star', 'hexagon', 'cross', 'ring', 'clover'];
  // hidden pictures for levels 91+ (engine/pictures.js must load before this file in the browser)
  const PICS = typeof module !== 'undefined' && module.exports ? require('./pictures.js') : root.ArrowPictures;

  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hashStr(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

  const poly = (n, r1, r2, rot) => Array.from({ length: n }, (_, i) => { const a = rot + i * Math.PI * 2 / n, r = i % 2 ? r2 : r1; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const STAR = poly(10, 1.08, .48, -Math.PI / 2), HEX = poly(6, 1.06, 1.06, Math.PI / 6);
  function pip(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  function inShape(s, u, v) {
    const r2 = u * u + v * v;
    switch (s) {
      case 'heart': { const x = u * 1.28, y = -v * 1.28 + .28; return (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0; }
      case 'circle': return r2 <= 1.02;
      case 'diamond': return Math.abs(u) + Math.abs(v) <= 1.1;
      case 'star': return pip(STAR, u, v);
      case 'hexagon': return pip(HEX, u, v);
      case 'cross': return (Math.abs(u) < .42 && Math.abs(v) < 1.04) || (Math.abs(v) < .42 && Math.abs(u) < 1.04);
      case 'ring': return r2 <= 1.04 && r2 >= .2;
      case 'clover': return r2 < .3 || [[0, -.52], [0, .52], [-.52, 0], [.52, 0]].some(([a, b]) => (u - a) ** 2 + (v - b) ** 2 <= .24);
      default: return true;
    }
  }
  function makeMask(shape, W, H) {
    if (PICS && PICS.isPic(shape)) return PICS.mask(shape, W, H);
    const S = Math.max(W, H), mask = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = ((x + .5) - W / 2) / (S / 2), v = ((y + .5) - H / 2) / (S / 2);
      if (inShape(shape, u, v)) mask[y * W + x] = 1;
    }
    return mask;
  }

  /* Level recipe for journey level n. Packs are built from this, so later packs
     automatically get bigger boards, longer arrows and more special arrows. */
  function packSpec(n) {
    if (n === 1) return { n, W: 5, H: 6, shape: 'rect', minLen: 2, maxLen: 3, limit: 4, cap: 4 };
    if (n === 2) return { n, W: 6, H: 7, shape: 'rect', minLen: 2, maxLen: 4, limit: 8, cap: 5 };
    if (n === 3) return { n, W: 7, H: 9, shape: 'rect', minLen: 3, maxLen: 4, limit: 999, cap: 7 };
    if (n > 60) return bigSpec(n);
    // from level 31 the small star shape is dropped: boards are at their phone-size limit, so big shapes hold more arrows
    const S2 = ['heart', 'circle', 'hexagon', 'cross', 'ring', 'clover', 'diamond'];
    const shape = n % 3 === 0 ? 'rect' : n > 30 ? S2[(n - Math.floor(n / 3)) % S2.length] : SHAPES[(n - Math.floor(n / 3) - 3) % SHAPES.length];
    const W = Math.min(16, 8 + Math.floor(n / 3) + (shape === 'rect' ? 0 : 2));
    return {
      n, W, H: shape === 'rect' ? Math.min(24, Math.round(W * 1.45)) : Math.min(22, W + 2), shape,
      minLen: n >= 8 ? 4 : 3, maxLen: Math.min(12, 6 + Math.floor(n / 5)), limit: 999, cap: Math.min(22, 10 + Math.floor(n / 3)),
      ice: n >= 6 ? .08 : 0,
      locks: n >= 9 ? Math.min(4, 1 + Math.floor((n - 9) / 8)) : 0,
      bombs: n >= 12 && n % 3 === 0 ? (n >= 40 ? 2 : 1) : 0,
    };
  }

  /* Levels 61+: big boards (zoom needed), very long winding arrows, trap-maximising placement.
     Levels 81–90 and every 10th level after that block are "Genius": biggest boards, longest arrows, no bombs. */
  const isTall = n => { const k = (n - 61) % 30; return k === 29 || (k >= 20 ? n % 2 === 1 : n % 3 === 0); };
  function bigSpec(n) {
    const k = (n - 61) % 30, genius = k >= 20, finale = k === 29;
    const BIG = ['heart', 'circle', 'hexagon', 'clover', 'cross'];
    let shape = finale ? 'rect' : genius ? (n % 2 ? 'rect' : ['heart', 'circle', 'hexagon'][(n >> 1) % 3]) : (n % 3 === 0 ? 'rect' : BIG[(n - Math.floor(n / 3)) % BIG.length]);
    const rect = shape === 'rect';
    // Picture Pack (levels 91+): tall boards show a scene, the others a silhouette picture.
    // Count earlier levels of the same kind so neighbouring levels never repeat a picture.
    if (n > 90 && PICS) { let idx = 0; for (let m = 91; m < n; m++) if (isTall(m) === rect) idx++; shape = PICS.forLevel(idx, rect); }
    const W = finale ? 26 : genius ? (rect ? 24 : 26) : Math.min(22, 18 + Math.floor(k / 5)) + (rect ? 0 : 1);
    const H = finale ? 36 : rect ? Math.round(W * 1.4) : W + 2;
    return {
      n, W, H, shape, genius, limit: 999, greedy: genius ? 16 : 10, spread: .5,
      minLen: 4, maxLen: genius ? 10 : 9, longP: genius ? .25 : .2, longMin: genius ? 18 : 14, longMax: finale ? 34 : genius ? 30 : 24,
      cap: finale ? 36 : genius ? 32 : 26, straight: genius ? .55 : .85, hug: genius ? .8 : .5,
      ice: genius ? .03 : .05, locks: genius ? 3 : 4 + Math.floor(k / 7), chains: genius ? (finale ? 4 : 3) : (k >= 10 ? 1 : 0), chainLen: 3,
      bombs: genius ? 0 : (n % 3 === 0 ? 1 : 0),
    };
  }

  function gen(spec, seed) {
    if (spec.greedy) return gen2(spec, seed);
    const r = mulberry(seed), { W, H } = spec, N = W * H, mask = makeMask(spec.shape, W, H);
    const occ = new Int16Array(N).fill(-1), arrows = [], cells = [];
    for (let i = 0; i < N; i++) if (mask[i]) cells.push(i);
    const inG = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

    function place(h, minLen, maxLen) {
      const hx = h % W, hy = (h / W) | 0;
      for (const di of shuf([0, 1, 2, 3])) {
        const [dx, dy] = DIR[di], ray = new Set(); let ok = true, x = hx + dx, y = hy + dy;
        while (inG(x, y)) { const i = y * W + x; if (occ[i] >= 0) { ok = false; break; } ray.add(i); x += dx; y += dy; }
        if (!ok) continue;
        const bx = hx - dx, by = hy - dy; if (!inG(bx, by)) continue;
        const b = by * W + bx; if (!mask[b] || occ[b] >= 0 || ray.has(b)) continue;
        const L = minLen + Math.floor(r() * (maxLen - minLen + 1)), path = [h, b], inP = new Set(path);
        let cx = bx, cy = by, pdx = -dx, pdy = -dy;
        while (path.length < L) {
          const opts = [];
          for (const [ex, ey] of DIR) {
            if (ex === -pdx && ey === -pdy) continue;
            const nx = cx + ex, ny = cy + ey; if (!inG(nx, ny)) continue;
            const ni = ny * W + nx; if (!mask[ni] || occ[ni] >= 0 || inP.has(ni) || ray.has(ni)) continue;
            opts.push([ex, ey, ni, ex === pdx && ey === pdy ? 1.6 : 1]);
          }
          if (!opts.length) break;
          let pick = r() * opts.reduce((a, o) => a + o[3], 0), o = opts[0];
          for (const q of opts) { pick -= q[3]; if (pick <= 0) { o = q; break; } }
          path.push(o[2]); inP.add(o[2]); cx += o[0]; cy += o[1]; pdx = o[0]; pdy = o[1];
        }
        if (path.length < Math.min(minLen, 2)) continue;
        const id = arrows.length, cl = path.reverse(); cl.forEach(i => occ[i] = id);
        arrows.push({ id, cells: cl, dir: di, alive: true, ice: 0, lock: -1, key: -1, bomb: 0 });
        return true;
      }
      return false;
    }
    function fillPass(minLen, maxLen) {
      let added = true;
      while (added && arrows.length < spec.limit) {
        added = false;
        const cx0 = (W - 1) / 2, cy0 = (H - 1) / 2, sp = spec.spread == null ? .45 : spec.spread;
        const order = cells.filter(i => occ[i] < 0).map(i => [i, Math.hypot(i % W - cx0, ((i / W) | 0) - cy0) + r() * Math.max(W, H) * sp]).sort((p, q) => p[1] - q[1]).map(p => p[0]);
        for (const h of order) {
          if (arrows.length >= spec.limit) break;
          if (occ[h] < 0 && place(h, minLen, maxLen)) added = true;
        }
      }
    }
    function grow(cap) {
      const rayMax = new Int16Array(N).fill(-1);
      for (const a of arrows) {
        const [dx, dy] = DIR[a.dir], h = a.cells[a.cells.length - 1]; let x = h % W + dx, y = ((h / W) | 0) + dy;
        while (inG(x, y)) { const i = y * W + x; if (a.id > rayMax[i]) rayMax[i] = a.id; x += dx; y += dy; }
      }
      let grew = true;
      while (grew) {
        grew = false;
        for (const a of shuf(arrows.slice())) {
          if (a.cells.length >= cap) continue;
          const t = a.cells[0], tx = t % W, ty = (t / W) | 0;
          for (const [dx, dy] of shuf(DIR.slice())) {
            const x = tx + dx, y = ty + dy; if (!inG(x, y)) continue;
            const i = y * W + x; if (!mask[i] || occ[i] >= 0 || rayMax[i] >= a.id) continue;
            a.cells.unshift(i); occ[i] = a.id; grew = true; break;
          }
        }
      }
    }

    fillPass(spec.minLen, spec.maxLen);
    if (spec.limit >= 999) { grow(spec.cap); fillPass(2, 3); grow(spec.cap); }

    // special arrows
    const free = () => arrows.filter(a => !a.ice && a.lock < 0 && a.key < 0 && !a.bomb);
    if (spec.ice) for (const a of shuf(free()).slice(0, Math.round(arrows.length * spec.ice))) a.ice = 1;
    for (let k = 0; k < (spec.locks || 0); k++) {
      const f = free(); if (f.length < 4) break;
      const L = f[Math.floor(r() * (f.length - 1))], ks = f.filter(a => a.id > L.id); if (!ks.length) continue;
      const K = ks[Math.floor(r() * ks.length)]; L.lock = K.id; K.key = L.id;
    }
    for (let k = 0; k < (spec.bombs || 0); k++) { const f = free().filter(a => a.cells.length >= 4); if (f.length) f[Math.floor(r() * f.length)].bomb = 1; }
    const used = arrows.reduce((a, x) => a + x.cells.length, 0);
    return { W, H, shape: spec.shape, mask, occ, arrows, fill: used / cells.length };
  }

  /* Trap-maximising generator (packs 3+). Same safety rule as gen(): an arrow's exit line is empty
     when it is placed, and tails only grow into cells no later arrow needs as its exit.
     Among several possible new arrows it keeps the one that blocks the most currently-free arrows,
     and arrows prefer to wind tightly around their neighbours. */
  function gen2(spec, seed) {
    const r = mulberry(seed), { W, H } = spec, N = W * H, mask = makeMask(spec.shape, W, H);
    const occ = new Int16Array(N).fill(-1), arrows = [], cells = [], owners = Array.from({ length: N }, () => []), blocked = [];
    for (let i = 0; i < N; i++) if (mask[i]) cells.push(i);
    const inG = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const nbOcc = (x, y) => { let c = 0; for (const [dx, dy] of DIR) { const nx = x + dx, ny = y + dy; if (!inG(nx, ny) || !mask[ny * W + nx] || occ[ny * W + nx] >= 0) c++; } return c; };

    function build(h, minLen, maxLen) {
      const hx = h % W, hy = (h / W) | 0;
      for (const di of shuf([0, 1, 2, 3])) {
        const [dx, dy] = DIR[di], ray = []; let ok = true, x = hx + dx, y = hy + dy;
        while (inG(x, y)) { const i = y * W + x; if (occ[i] >= 0) { ok = false; break; } ray.push(i); x += dx; y += dy; }
        if (!ok) continue;
        const raySet = new Set(ray), bx = hx - dx, by = hy - dy; if (!inG(bx, by)) continue;
        const b = by * W + bx; if (!mask[b] || occ[b] >= 0 || raySet.has(b)) continue;
        const long = spec.longP && r() < spec.longP;
        const L = long ? spec.longMin + Math.floor(r() * (spec.longMax - spec.longMin + 1)) : minLen + Math.floor(r() * (maxLen - minLen + 1)), path = [h, b], inP = new Set(path);
        let cx = bx, cy = by, pdx = -dx, pdy = -dy;
        while (path.length < L) {
          const opts = [];
          for (const [ex, ey] of DIR) {
            if (ex === -pdx && ey === -pdy) continue;
            const nx = cx + ex, ny = cy + ey; if (!inG(nx, ny)) continue;
            const ni = ny * W + nx; if (!mask[ni] || occ[ni] >= 0 || inP.has(ni) || raySet.has(ni)) continue;
            opts.push([ex, ey, ni, (ex === pdx && ey === pdy ? spec.straight : 1) * (1 + spec.hug * nbOcc(nx, ny))]);
          }
          if (!opts.length) break;
          let pick = r() * opts.reduce((a, o) => a + o[3], 0), o = opts[0];
          for (const q of opts) { pick -= q[3]; if (pick <= 0) { o = q; break; } }
          path.push(o[2]); inP.add(o[2]); cx += o[0]; cy += o[1]; pdx = o[0]; pdy = o[1];
        }
        if (path.length < minLen) continue;
        return { cells: path.reverse(), dir: di, ray };
      }
      return null;
    }
    const gain = cl => { const s = new Set(); for (const c of cl) for (const id of owners[c]) if (!blocked[id]) s.add(id); return s.size; };
    function commit(b) {
      const id = arrows.length;
      for (const c of b.cells) { occ[c] = id; for (const o of owners[c]) blocked[o]++; }
      for (const c of b.ray) owners[c].push(id);
      blocked[id] = 0;
      arrows.push({ id, cells: b.cells, dir: b.dir, alive: true, ice: 0, lock: -1, key: -1, bomb: 0 });
    }
    function fill(minLen, maxLen, G) {
      const cx0 = (W - 1) / 2, cy0 = (H - 1) / 2;
      for (;;) {
        const order = cells.filter(i => occ[i] < 0).map(i => [i, Math.hypot(i % W - cx0, ((i / W) | 0) - cy0) + r() * Math.max(W, H) * (spec.spread ?? .5)]).sort((p, q) => p[1] - q[1]);
        const cands = [];
        for (const [h] of order) { const b = build(h, minLen, maxLen); if (b) { cands.push(b); if (cands.length >= G) break; } }
        if (!cands.length) return;
        let best = null, bs = -1e9;
        for (const b of cands) { const sc = gain(b.cells) * 3 - b.cells.length * (spec.lenPenalty ?? 0) + r() * .5; if (sc > bs) { bs = sc; best = b; } }
        commit(best);
      }
    }
    function grow(cap) {
      const rayMax = new Int16Array(N).fill(-1);
      for (let i = 0; i < N; i++) for (const o of owners[i]) if (o > rayMax[i]) rayMax[i] = o;
      let grew = true;
      while (grew) {
        grew = false;
        for (const a of shuf(arrows.slice())) {
          if (a.cells.length >= cap) continue;
          const t = a.cells[0], tx = t % W, ty = (t / W) | 0; let best = -1, bs = -1;
          for (const [dx, dy] of DIR) {
            const x = tx + dx, y = ty + dy; if (!inG(x, y)) continue;
            const i = y * W + x; if (!mask[i] || occ[i] >= 0 || rayMax[i] >= a.id) continue;
            const sc = owners[i].filter(o => !blocked[o]).length * 2 + nbOcc(x, y) * .3 + r() * .2;
            if (sc > bs) { bs = sc; best = i; }
          }
          if (best >= 0) { a.cells.unshift(best); occ[best] = a.id; for (const o of owners[best]) blocked[o]++; grew = true; }
        }
      }
    }
    fill(spec.minLen, spec.maxLen, spec.greedy);
    fill(Math.max(3, spec.minLen - 3), spec.minLen + 2, spec.greedy);
    fill(2, 4, Math.ceil(spec.greedy / 2));
    grow(spec.cap);

    const free = () => arrows.filter(a => !a.ice && a.lock < 0 && a.key < 0 && !a.bomb);
    if (spec.ice) for (const a of shuf(free()).slice(0, Math.round(arrows.length * spec.ice))) a.ice = 1;
    for (let k = 0; k < (spec.locks || 0); k++) {
      const f = free(); if (f.length < 4) break;
      const L = f[Math.floor(r() * (f.length - 1))], ks = f.filter(a => a.id > L.id); if (!ks.length) continue;
      const K = ks[Math.floor(r() * ks.length)]; L.lock = K.id; K.key = L.id;
    }
    // key chains: arrow A is locked by key B, and B is itself locked by key C, ... (ids rise along the chain, so it stays solvable)
    for (let k = 0; k < (spec.chains || 0); k++) {
      const f = free().sort((p, q) => p.id - q.id); if (f.length < spec.chainLen + 4) break;
      const picks = [];
      let lo = Math.floor(r() * f.length * .4);
      for (let c = 0; c <= spec.chainLen && lo < f.length; c++) { picks.push(f[lo]); lo += 1 + Math.floor(r() * Math.max(1, (f.length - lo) / (spec.chainLen + 1 - c))); }
      if (picks.length < 3) continue;
      for (let c = 0; c < picks.length - 1; c++) { picks[c].lock = picks[c + 1].id; picks[c + 1].key = picks[c].id; }
    }
    for (let k = 0; k < (spec.bombs || 0); k++) { const f = free().filter(a => a.cells.length >= 4); if (f.length) f[Math.floor(r() * f.length)].bomb = 1; }
    const used = arrows.reduce((a, x) => a + x.cells.length, 0);
    return { W, H, shape: spec.shape, mask, occ, arrows, fill: used / cells.length, genius: !!spec.genius };
  }

  /* Difficulty: how many arrows are free at the start, and how many "rounds" it takes if you
     remove every free arrow at once each round (depth). Fewer free + deeper = harder. */
  function metrics(g) {
    const { W, H, arrows } = g, occ = g.occ.slice(), alive = arrows.map(() => true);
    const freeNow = () => arrows.filter(a => {
      if (!alive[a.id] || (a.lock >= 0 && alive[a.lock])) return false;
      const h = a.cells[a.cells.length - 1], [dx, dy] = DIR[a.dir]; let x = h % W + dx, y = ((h / W) | 0) + dy;
      while (x >= 0 && y >= 0 && x < W && y < H) { const o = occ[y * W + x]; if (o >= 0 && o !== a.id) return false; x += dx; y += dy; }
      return true;
    });
    let left = arrows.length, depth = 0, free0 = -1, solvable = true;
    while (left > 0) {
      const f = freeNow(); if (free0 < 0) free0 = f.length;
      if (!f.length) { solvable = false; break; }
      for (const a of f) { alive[a.id] = false; a.cells.forEach(i => occ[i] = -1); left--; }
      depth++;
    }
    const avgLen = arrows.reduce((s, a) => s + a.cells.length, 0) / arrows.length;
    const score = depth * 4 + arrows.length * .6 + avgLen * 3 - free0 * 2;
    // how many choices a player really has: play 3 random solves and average the number of free arrows per move
    let sumFree = 0, moves = 0;
    if (solvable) for (let sim = 0; sim < 3; sim++) {
      const r = mulberry(1234 + sim), oc = g.occ.slice(), al = arrows.map(() => true);
      const fr = () => arrows.filter(a => {
        if (!al[a.id] || (a.lock >= 0 && al[a.lock])) return false;
        const h = a.cells[a.cells.length - 1], [dx, dy] = DIR[a.dir]; let x = h % W + dx, y = ((h / W) | 0) + dy;
        while (x >= 0 && y >= 0 && x < W && y < H) { const o = oc[y * W + x]; if (o >= 0 && o !== a.id) return false; x += dx; y += dy; }
        return true;
      });
      for (let left = arrows.length; left > 0; left--) { const f = fr(); sumFree += f.length; moves++; const a = f[Math.floor(r() * f.length)]; al[a.id] = false; a.cells.forEach(i => oc[i] = -1); }
    }
    const avgFree = moves ? sumFree / moves : 99;
    // traps: arrows that look free but are blocked by something 4+ cells down their path
    let traps = 0;
    for (const a of arrows) {
      const h = a.cells[a.cells.length - 1], [dx, dy] = DIR[a.dir]; let x = h % W + dx, y = ((h / W) | 0) + dy, d = 0;
      while (x >= 0 && y >= 0 && x < W && y < H) { const o = g.occ[y * W + x]; if (o >= 0 && o !== a.id) { if (d >= 4) traps++; break; } d++; x += dx; y += dy; }
    }
    const longest = Math.max(...arrows.map(a => a.cells.length));
    const score2 = depth * 2.5 + arrows.length * .6 + avgLen * 1.5 + traps * .4 - avgFree * 9 - free0 * 1.5;
    return { arrows: arrows.length, avgLen: +avgLen.toFixed(1), longest, free0, depth, avgFree: +avgFree.toFixed(2), traps, fill: Math.round(g.fill * 100), solvable, score: +score.toFixed(1), score2: +score2.toFixed(1) };
  }

  /* Hardest of several candidates for the same recipe. */
  function best(spec, seed, tries = 8) {
    let pick = null, pm = null;
    for (let k = 0; k < tries; k++) {
      const g = gen(spec, seed + k * 7919), m = metrics(g);
      if (!m.solvable || g.arrows.length < Math.min(spec.limit, 3)) continue;
      if (!pick || m.score > pm.score) { pick = g; pm = m; }
    }
    return pick || gen(spec, seed);
  }

  /* Compact form saved in level packs: each arrow = tail cell + moves (U/R/D/L); the last move is where it points. */
  function encode(g) {
    const { W } = g;
    const a = g.arrows.map(x => {
      let s = String(x.cells[0]);
      for (let i = 1; i < x.cells.length; i++) {
        const p = x.cells[i - 1], q = x.cells[i], dx = q % W - p % W, dy = ((q / W) | 0) - ((p / W) | 0);
        s += MOVE[DIR.findIndex(d => d[0] === dx && d[1] === dy)];
      }
      return s;
    });
    const o = { w: g.W, h: g.H, s: g.shape, a };
    if (g.genius) o.g = 1;
    const ice = g.arrows.filter(x => x.ice).map(x => x.id); if (ice.length) o.ice = ice;
    const lk = g.arrows.filter(x => x.lock >= 0).map(x => [x.id, x.lock]); if (lk.length) o.lk = lk;
    const bomb = g.arrows.filter(x => x.bomb).map(x => x.id); if (bomb.length) o.bomb = bomb;
    return o;
  }
  function decode(o) {
    const W = o.w, H = o.h, mask = makeMask(o.s, W, H), occ = new Int16Array(W * H).fill(-1);
    const arrows = o.a.map((str, id) => {
      const m = /^(\d+)([URDL]+)$/.exec(str); let c = +m[1]; const cells = [c];
      for (const ch of m[2]) { const [dx, dy] = DIR[MOVE.indexOf(ch)]; c = c + dx + dy * W; cells.push(c); }
      cells.forEach(i => { occ[i] = id; mask[i] = 1; });
      return { id, cells, dir: MOVE.indexOf(m[2][m[2].length - 1]), alive: true, ice: 0, lock: -1, key: -1, bomb: 0 };
    });
    (o.ice || []).forEach(i => arrows[i].ice = 1);
    (o.lk || []).forEach(([l, k]) => { arrows[l].lock = k; arrows[k].key = l; });
    (o.bomb || []).forEach(i => arrows[i].bomb = 1);
    const used = arrows.reduce((a, x) => a + x.cells.length, 0), cells = mask.reduce((a, v) => a + v, 0);
    return { W, H, shape: o.s, mask, occ, arrows, fill: used / cells, genius: !!o.g };
  }

  /* Live boards. Both always show a hidden picture, on boards at least 15 cells wide so it reads well.
     Daily: one "picture of the day" for everyone; it walks through all 14 pictures, one per day.
     Zen: each new board shows the next picture (steps of 5 through the list, so every picture comes up). */
  const dayNumber = date => Math.round(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) / 864e5);
  function picBoard(sp, pic) {
    const scene = PICS.get(pic).kind === 'scene';
    sp.shape = pic;
    sp.W = Math.max(15, Math.min(16, sp.W));
    sp.H = scene ? Math.round(sp.W * 1.4) : sp.W + 2;
    return sp;
  }
  function dailySpec(date) {
    const h = hashStr('daily-' + date), sp = packSpec(21 + h % 9);
    if (!PICS) return sp;
    const L = PICS.LIST;
    return Object.assign(picBoard(sp, PICS.PREFIX + L[((dayNumber(date) % L.length) + L.length) % L.length].id), { seed: h });
  }
  function zenSpec(z) {
    const sp = packSpec(6 + (z % 22));
    if (!PICS) return sp;
    return picBoard(sp, PICS.PREFIX + PICS.LIST[(z * 5) % PICS.LIST.length].id);
  }

  const api = { DIR, SHAPES, mulberry, hashStr, packSpec, gen, best, metrics, encode, decode, makeMask, dailySpec, zenSpec, dayNumber };
  root.ArrowGen = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
