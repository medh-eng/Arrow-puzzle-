/* Arrow Bloom hidden pictures (Picture Pack, levels 91+).

   Each picture is a colour function over the board: x and y run from 0 to 1 across the board,
   and the function returns a colour, or null for "not part of the picture". Because pictures are
   functions, not bitmaps, they draw crisply at every board size (18 × 20 up to 26 × 36).

   - "Silhouette" pictures (kind 'shape') return null outside the subject, so the board takes
     the subject's outline. Used on square-ish boards.
   - "Scene" pictures (kind 'scene') colour every cell (sky, ground ...). Used on tall boards.

   The arrows never show these colours: players only see the picture bloom as they free arrows. */
(function (root) {
  const ell = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
  const box = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  function rotEll(x, y, cx, cy, rx, ry, ang) { // ellipse rotated by ang (radians)
    const c = Math.cos(ang), s = Math.sin(ang), dx = x - cx, dy = y - cy;
    return ((dx * c + dy * s) / rx) ** 2 + ((-dx * s + dy * c) / ry) ** 2;
  }
  function segDist(x, y, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
    return Math.hypot(x - ax - vx * t, y - ay - vy * t);
  }
  const polyDist = (x, y, pts) => { let d = 9; for (let i = 1; i < pts.length; i++) d = Math.min(d, segDist(x, y, ...pts[i - 1], ...pts[i])); return d; };
  const grad = (t, a, b) => { // mix two hex colours
    t = Math.max(0, Math.min(1, t)); const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const grad3 = (t, a, b, c) => t < .5 ? grad(t * 2, a, b) : grad((t - .5) * 2, b, c);
  const hash2 = (a, b) => { let h = Math.imul(a * 73856093 ^ b * 19349663, 2654435761); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const star = (x, y, density) => hash2(Math.floor(x * 30), Math.floor(y * 40)) < density;

  /* ---------- silhouettes ---------- */
  function peacock(x, y) {
    // legs
    if (y > .8) return segDist(x, y, .46, .8, .44, .96) < .028 || segDist(x, y, .54, .8, .56, .96) < .028 ? '#d9a65c' : null;
    // head, beak, eye, crest
    if (ell(x, y, .5, .36, .075, .07) <= 1) return ell(x, y, .525, .345, .028, .028) <= 1 ? '#ffffff' : '#2457e6';
    if (y > .33 && y < .39 && x > .56 && x < .63 && Math.abs(y - .36) < (.63 - x) * .6) return '#ffad2e';
    if (y < .3 && y > .17 && [.44, .5, .56].some(cx => segDist(x, y, .5, .3, cx, .2) < .017 || ell(x, y, cx, .19, .03, .03) <= 1)) return ell(x, y, .5, .19, .1, .03) <= 1.4 ? '#2fe0d0' : '#2457e6';
    // neck and body
    if (ell(x, y, .5, .62, .1, .2) <= 1 || segDist(x, y, .5, .38, .5, .5) < .055) return x < .48 ? '#3d86ff' : '#1d4fd6';
    // fanned tail
    const cx = .5, cy = .72, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d > .5 || y > .8) return null;
    const ang = Math.atan2(dy, dx);
    for (const [rr, n] of [[.4, 9], [.24, 6]]) for (let k = 0; k < n; k++) {
      const a = Math.PI + Math.PI * (k + .5) / n - .12, ex = cx + Math.cos(a) * rr, ey = cy + Math.sin(a) * rr, e = Math.hypot(x - ex, y - ey);
      if (e < .032) return '#162064';
      if (e < .052) return '#19c9c4';
      if (e < .07) return '#f6c431';
    }
    if (Math.abs(Math.sin(ang * 14)) < .16) return '#167a3e';
    return grad(d / .5, '#1f9a50', '#5ee08a');
  }
  function elephant(x, y) {
    // decorated saddle cloth on the back
    const body = ell(x, y, .57, .48, .3, .23) <= 1;
    if (body && y < .5 && x > .46 && x < .74) {
      if (x < .48 || x > .72 || y > .48) return '#f5c542';
      return (Math.floor(x * 30) + Math.floor(y * 30)) % 3 === 0 ? '#f5c542' : '#d3263a';
    }
    if (ell(x, y, .21, .37, .03, .03) <= 1) return '#1b1b2b'; // eye
    if (ell(x, y, .27, .26, .08, .04) <= 1 && y < .28) return '#f5c542'; // head ornament
    if (ell(x, y, .36, .42, .09, .14) <= 1) return ell(x, y, .37, .42, .05, .09) <= 1 ? '#e7a3b4' : '#7b7c96'; // ear
    if (segDist(x, y, .2, .57, .27, .61) < .022) return '#fffbe9'; // tusk
    if (ell(x, y, .27, .4, .16, .17) <= 1) return '#9496b0'; // head
    if (polyDist(x, y, [[.14, .45], [.1, .6], [.1, .74], [.13, .84], [.19, .86]]) < .055) return '#8a8ca6'; // trunk
    for (const [x0, dark] of [[.33, 1], [.45, 0], [.62, 1], [.74, 0]]) if (box(x, y, x0, .58, x0 + .09, .9)) return y > .86 ? '#e9e4d4' : dark ? '#7b7c96' : '#8a8ca6';
    if (segDist(x, y, .86, .44, .91, .66) < .016) return '#7b7c96'; // tail
    if (body) return y > .58 ? '#7f809a' : '#9496b0';
    return null;
  }
  function diya(x, y) {
    // flame
    const fy = (y - .12) / .36;
    if (fy >= 0 && fy <= 1) {
      const half = .15 * Math.sin(Math.PI * Math.pow(fy, .75)) * (fy > .8 ? 1 - (fy - .8) * 2.5 : 1);
      if (Math.abs(x - .5) <= half) {
        const k = Math.abs(x - .5) / Math.max(half, .001);
        return fy > .55 && k < .45 ? '#fff6c2' : k < .7 && fy > .3 ? '#ffd23f' : fy > .2 ? '#ff8c1a' : '#ff5a1f';
      }
    }
    if (box(x, y, .49, .48, .51, .58)) return '#3a1a0a'; // wick
    if (ell(x, y, .5, .6, .42, .06) <= 1) return ell(x, y, .5, .6, .36, .04) <= 1 ? '#7a2a12' : '#e07a3a'; // rim and oil
    if (y > .6 && ell(x, y, .5, .6, .42, .26) <= 1) {
      if (y > .69 && y < .74) return Math.floor(x * 24) % 2 ? '#ffd23f' : '#c8562a';
      return y > .78 ? '#9b3a1c' : '#c8562a';
    }
    if (box(x, y, .38, .84, .62, .92)) return '#9b3a1c'; // foot
    return null;
  }
  function petal(x, y, bx, by, a, len, wid) { // pointed petal from (bx,by) toward angle a; returns [t, edge] or null
    const ux = Math.sin(a), uy = -Math.cos(a), dx = x - bx, dy = y - by, t = (dx * ux + dy * uy) / len, w = -dx * uy + dy * ux;
    if (t < 0 || t > 1) return null;
    const half = wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15)), .7) * (1 - t * .35);
    if (Math.abs(w) > half) return null;
    return [t, Math.abs(w) > half - .03];
  }
  function lotus(x, y) {
    if (y > .76 && ell(x, y, .5, .84, .48, .1) <= 1) return y > .86 ? '#1f7a44' : Math.abs(x - .5) < .015 ? '#1f7a44' : '#34b36a';
    const bx = .5, by = .8;
    const layers = [[[-1.2, 1.2], .42, .11, '#ff9ccf', '#e0609f'], [[-.7, .7], .55, .13, '#ff74b4', '#c93a82'], [[0], .66, .15, '#ff4f9a', '#b8236c']];
    for (let li = layers.length - 1; li >= 0; li--) {
      const [angs, len, wid, col, edge] = layers[li];
      for (const a of angs) {
        const r = petal(x, y, bx, by, a, len, wid);
        if (r) return r[0] > .85 ? '#ffd6ea' : r[1] ? edge : r[0] < .2 ? '#c92a78' : col;
      }
    }
    return null;
  }
  function tiger(x, y) {
    for (const s of [-1, 1]) {
      const ex = .5 + s * .3;
      if (ell(x, y, ex, .2, .12, .12) <= 1) return ell(x, y, ex, .21, .06, .06) <= 1 ? '#2a1a12' : '#f28c28';
    }
    const face = ell(x, y, .5, .55, .42, .38) <= 1;
    if (!face) return null;
    if (ell(x, y, .5, .62, .065, .045) <= 1) return '#e86a7a'; // nose
    if (box(x, y, .495, .66, .505, .74)) return '#2a1a12';
    for (const s of [-1, 1]) {
      const ex = .5 + s * .15;
      if (ell(x, y, ex, .48, .05, .045) <= 1) return ell(x, y, ex, .48, .022, .03) <= 1 ? '#111111' : '#d7e85a';
      if (ell(x, y, ex, .41, .085, .04) <= 1) return '#fff4e6';
      if (ell(x, y, .5 + s * .085, .71, .11, .09) <= 1) return '#fff4e6';
    }
    if (ell(x, y, .5, .84, .13, .07) <= 1) return '#fff4e6';
    if (Math.abs(x - .5) > .27 && Math.sin(y * 42) > .55) return '#2a1a12';
    if (Math.abs(x - .5) < .13 && y < .37 && Math.sin((x - .5) * 60 + 1.57) > .55) return '#2a1a12';
    return y > .7 ? '#e07a1f' : '#f28c28';
  }
  function mango(x, y) {
    if (rotEll(x, y, .67, .17, .17, .065, -.35) <= 1) return Math.abs(-(x - .67) * Math.sin(-.35) + (y - .17) * Math.cos(-.35)) < .012 ? '#1f7a44' : '#34b36a';
    if (segDist(x, y, .52, .14, .5, .24) < .022) return '#6b4423';
    if (rotEll(x, y, .5, .57, .31, .38, .45) <= 1 || ell(x, y, .42, .48, .22, .22) <= 1) {
      if (ell(x, y, .38, .42, .06, .09) <= 1) return '#fff1a8';
      return grad3((x * .9 + y * .7 - .35) / 1.1, '#9ccc3c', '#ffc928', '#ff6a2c');
    }
    return null;
  }
  function kite(x, y) {
    if (y > .78 && y < .95 && Math.abs(x - .5) < (y - .78) * .7) return '#2e9e5b'; // tail flap
    const dx = Math.abs(x - .5) / .4, dy = Math.abs(y - .42) / .4;
    if (dx + dy > 1) return null;
    if (ell(x, y, .5, .42, .085, .085) <= 1) return '#fff6e0';
    if (Math.abs(x - .5) < .018 || Math.abs(y - (.36 + 7 * (x - .5) ** 2 * .3)) < .016) return '#7a3a12'; // spine and bow
    if (y < .42) return x < .5 ? '#ff3d7f' : '#ffb627';
    return x < .5 ? '#ffb627' : '#ff3d7f';
  }
  function rangoli(x, y) {
    const dx = x - .5, dy = y - .5, r = Math.hypot(dx, dy) / .5, a = Math.atan2(dy, dx);
    if (r > .9 + .1 * Math.cos(a * 16)) return null;
    if (r > .84) return '#2e9e5b';
    if (r > .62) return Math.cos(a * 16) > .1 ? '#2ec4e6' : '#3a3ad6';
    if (r > .54) return Math.cos(a * 24) > .3 ? '#ffffff' : '#ff3d7f';
    if (r > .3) return r < .3 + .24 * Math.abs(Math.cos(a * 4 + Math.PI / 8)) ? '#ff8c1a' : '#ffd23f';
    if (r > .12) return r < .12 + .18 * Math.abs(Math.cos(a * 4)) ? '#ff3d7f' : '#ffe9a8';
    return '#ffd23f';
  }

  /* ---------- scenes (tall boards: every cell gets a colour) ---------- */
  function taj(x, y) {
    const sky = () => star(x, y, .035) && y < .55 ? '#ffffff' : grad(y / .7, '#0b1236', '#3a2c74');
    if (ell(x, y, .82, .1, .07, .05) <= 1 && ell(x, y, .85, .09, .06, .045) > 1) return '#fff3c4'; // crescent moon
    const marble = x > .5 ? '#d6cfe0' : '#f4f0ea', dark = '#262b55';
    if (y > .74) { // reflecting pool and gardens
      if (Math.abs(x - .5) < .12) return Math.floor(y * 40) % 2 ? '#4a5aa0' : '#3a4a8a';
      return Math.abs(x - .5) < .2 ? '#1a2a66' : '#1c4a3a';
    }
    if (box(x, y, .04, .7, .96, .74)) return '#e4ddd2'; // plinth
    for (const mx of [.11, .89]) { // minarets
      if (ell(x, y, mx, .3, .035, .025) <= 1 || box(x, y, mx - .006, .25, mx + .006, .29)) return marble;
      if (box(x, y, mx - .028, .31, mx + .028, .7)) return Math.floor(y * 18) % 4 === 0 ? '#c9c2d4' : marble;
    }
    if (segDist(x, y, .5, .14, .5, .22) < .012) return '#e8c766'; // finial
    if (ell(x, y, .5, .35, .15, .13) <= 1 && y < .44) return marble; // main dome
    if (y > .2 && y < .26 && Math.abs(x - .5) < (y - .2) * 1.6) return marble; // dome tip
    if (box(x, y, .37, .42, .63, .48)) return '#e4ddd2'; // drum
    for (const cx of [.31, .69]) if (ell(x, y, cx, .46, .05, .04) <= 1 && y < .48) return marble; // small domes
    if (box(x, y, .24, .48, .76, .7)) { // main hall with arches
      if (box(x, y, .43, .53, .57, .7) && (y > .57 || ell(x, y, .5, .57, .07, .05) <= 1)) return dark;
      for (const cx of [.32, .68]) if (box(x, y, cx - .04, .52, cx + .04, .59) || box(x, y, cx - .04, .62, cx + .04, .69)) return dark;
      return marble;
    }
    return sky();
  }
  function indiagate(x, y) {
    if (y > .74) return Math.abs(x - .5) < .05 + (y - .74) * .9 ? '#e3cf9f' : (Math.floor(x * 20) + Math.floor(y * 28)) % 5 ? '#2f7d3a' : '#3b9246';
    const stone = x > .5 ? '#5e2f1f' : '#7a3f2a';
    const arch = box(x, y, .37, .42, .63, .74) || ell(x, y, .5, .42, .13, .1) <= 1;
    if (box(x, y, .2, .27, .8, .74) && !arch) return box(x, y, .2, .31, .8, .35) ? '#c98a5a' : stone;
    if (box(x, y, .16, .23, .84, .27)) return '#4a2416';
    if (box(x, y, .3, .15, .7, .23)) return stone;
    if (ell(x, y, .5, .14, .1, .03) <= 1) return '#4a2416';
    if (ell(x, y, .5, .6, .13, .09) <= 1) return '#ffe28a'; // sun through the arch
    return grad3(y / .74, '#4b1d6b', '#ff6e4a', '#ffc857');
  }
  function kites(x, y) {
    if (y > .86) { // rooftops
      const b = Math.floor(x * 7), top = .86 + hash2(b, 3) * .07;
      if (y > top) return b % 2 ? '#6a3f86' : '#4f2f6b';
    }
    for (const [kx, ky, s, c1, c2] of [[.3, .3, .13, '#ff3d7f', '#ffd23f'], [.72, .22, .1, '#2ee6c5', '#ff8c1a'], [.56, .55, .15, '#e8452c', '#3a5bff'], [.2, .66, .09, '#9b4dff', '#ffffff']]) {
      const dx = (x - kx) / s, dy = (y - ky) / (s * .85);
      if (Math.abs(dx) + Math.abs(dy) <= 1) return dx * dy > 0 ? c1 : c2;
      if (y > ky + s * .85 && y < ky + s * 2.2 && Math.abs(x - kx - Math.sin((y - ky) * 30) * .02) < .012) return c1; // tail
    }
    if (ell(x, y, .86, .08, .07, .05) <= 1) return '#fff2a8';
    if (ell(x, y, .22, .12, .12, .03) <= 1 || ell(x, y, .62, .4, .1, .025) <= 1 || ell(x, y, .85, .7, .1, .025) <= 1) return '#ffffff';
    return grad(y / .86, '#3bb4ff', '#cdeeff');
  }
  function hawamahal(x, y) {
    if (y > .93) return '#d9b98a';
    const tiers = [[.13, .43, .57], [.21, .36, .64], [.31, .26, .74], [.43, .16, .84], [.56, .08, .92]];
    let inside = false;
    for (const [y0, x0, x1] of tiers) if (y >= y0 && x >= x0 && x <= x1) inside = true;
    if (y > .09 && y < .13 && Math.abs(x - .5) < .03) return '#f2a08a'; // top finial
    if (!inside) return grad(y, '#4fb6ff', '#c9ecff');
    if (box(x, y, .44, .82, .56, .93) && (y > .86 || ell(x, y, .5, .86, .06, .04) <= 1)) return '#5a1f22'; // gate
    const col = Math.floor(x * 20), row = Math.floor(y * 28);
    if (row % 3 === 0) return '#ffd9b8'; // cornice lines
    if (col % 2 === 1) return row % 3 === 1 ? '#fff0dc' : '#7a2e2e'; // jharokha windows
    return '#e8826a';
  }
  function backwaters(x, y) {
    for (const [bx, by, tx, ty] of [[.86, .66, .74, .2], [.1, .64, .2, .3]]) { // palm trees
      if (segDist(x, y, bx, by, tx, ty) < .02) return '#5b3a1a';
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI + Math.PI * k / 5, pts = [];
        for (let t = 0; t <= 1.001; t += .25) pts.push([tx + Math.cos(a) * .2 * t, ty + Math.sin(a) * .08 * t + .1 * t * t]);
        if (polyDist(x, y, pts) < .024) return k % 2 ? '#2e8b57' : '#3fa86a';
      }
    }
    if (ell(x, y, .45, .6, .19, .05) <= 1 && y < .6) return Math.floor(x * 30) % 2 ? '#c9a15a' : '#b38a46'; // thatch roof
    if (box(x, y, .3, .6, .6, .63)) return Math.floor(x * 25) % 3 ? '#e9d3a0' : '#6b3e1e'; // cabin
    if (ell(x, y, .45, .63, .25, .04) <= 1 && y > .63) return '#6b3e1e'; // hull
    if (y > .55) {
      if (Math.abs(x - .3) < .07 - (y - .55) * .05 && Math.floor(y * 50) % 2) return '#ffc98a'; // sun reflection
      return grad((y - .55) / .45, '#2a6f97', '#173f5f');
    }
    if (y > .5) return '#1f5f3f';
    if (ell(x, y, .3, .4, .08, .06) <= 1) return '#fff0b0';
    return grad(y / .5, '#ff8fa3', '#ffd59a');
  }
  function himalaya(x, y) {
    const ridge = (peaks) => Math.min(...peaks.map(([px, py, sl]) => py + sl * Math.abs(x - px)));
    const front = ridge([[.15, .5, 1.2], [.55, .44, 1.1], [.95, .52, 1.3]]);
    const back = ridge([[.3, .24, .9], [.72, .2, 1], [1.05, .3, .9], [-.05, .32, .9]]);
    if (y > .8) { // pine forest
      const t = Math.floor(x * 10), tx = (t + .5) / 10, top = .74 + hash2(t, 9) * .05;
      if (y > top && Math.abs(x - tx) < (y - top) * .35) return '#0f3324';
      return '#1d4d36';
    }
    if (y > front) return y < front + .05 ? '#f6f7ff' : '#3b3b8f';
    if (y > back) return y < back + .06 ? '#ffffff' : '#7a6ad6';
    if (ell(x, y, .5, .3, .07, .05) <= 1) return '#fff0b5';
    return grad3(y / .45, '#1e2a78', '#ff8a76', '#ffd3a5');
  }

  const LIST = [
    { id: 'peacock', name: 'Peacock', kind: 'shape', f: peacock, fact: "The peacock is India's national bird." },
    { id: 'tiger', name: 'Bengal Tiger', kind: 'shape', f: tiger, fact: "The Bengal tiger is India's national animal." },
    { id: 'diya', name: 'Diya', kind: 'shape', f: diya, fact: 'Clay diyas light up homes on Diwali, the festival of lights.' },
    { id: 'lotus', name: 'Lotus', kind: 'shape', f: lotus, fact: "The lotus is India's national flower." },
    { id: 'elephant', name: 'Festival Elephant', kind: 'shape', f: elephant, fact: 'Decorated elephants lead festival processions in Kerala and Rajasthan.' },
    { id: 'mango', name: 'Mango', kind: 'shape', f: mango, fact: "The mango is India's national fruit." },
    { id: 'kite', name: 'Patang', kind: 'shape', f: kite, fact: 'Skies fill with kites on Makar Sankranti and Uttarayan.' },
    { id: 'rangoli', name: 'Rangoli', kind: 'shape', f: rangoli, fact: 'Rangoli patterns welcome guests at the door during festivals.' },
    { id: 'taj', name: 'Taj Mahal', kind: 'scene', f: taj, fact: 'The Taj Mahal in Agra is built of white marble.' },
    { id: 'indiagate', name: 'India Gate', kind: 'scene', f: indiagate, fact: 'India Gate in New Delhi honours soldiers of the First World War.' },
    { id: 'hawamahal', name: 'Hawa Mahal', kind: 'scene', f: hawamahal, fact: 'Hawa Mahal in Jaipur is famous for its hundreds of small windows.' },
    { id: 'backwaters', name: 'Kerala Backwaters', kind: 'scene', f: backwaters, fact: 'Houseboats glide through the backwaters of Kerala.' },
    { id: 'kites', name: 'Kite Festival', kind: 'scene', f: kites, fact: 'Ahmedabad hosts a famous kite festival every January.' },
    { id: 'himalaya', name: 'Himalayas', kind: 'scene', f: himalaya, fact: "The Himalayas hold the world's highest mountains." },
  ];
  const BY_ID = Object.fromEntries(LIST.map(p => [p.id, p]));
  const PREFIX = 'pic:';
  const isPic = shape => typeof shape === 'string' && shape.startsWith(PREFIX) && !!BY_ID[shape.slice(PREFIX.length)];
  const get = shape => BY_ID[String(shape).replace(PREFIX, '')] || null;

  /* Colour of every board cell (null = not in the picture). */
  function colours(shape, W, H) {
    const p = get(shape), out = new Array(W * H).fill(null);
    if (!p) return out;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) out[y * W + x] = p.f((x + .5) / W, (y + .5) / H);
    if (p.kind === 'scene') for (let i = 0; i < out.length; i++) if (!out[i]) out[i] = '#000000';
    return out;
  }
  function mask(shape, W, H) {
    const c = colours(shape, W, H), m = new Uint8Array(W * H);
    for (let i = 0; i < m.length; i++) if (c[i]) m[i] = 1;
    return m;
  }
  /* Which picture a Journey level shows. Tall ("rect") boards get scenes, others get silhouettes. */
  const SHAPES = LIST.filter(p => p.kind === 'shape').map(p => p.id), SCENES = LIST.filter(p => p.kind === 'scene').map(p => p.id);
  function forLevel(idx, rect) { // idx = how many earlier Picture Pack levels had the same kind of board
    const list = rect ? SCENES : SHAPES;
    return PREFIX + list[((idx % list.length) + list.length) % list.length];
  }

  const api = { LIST, PREFIX, isPic, get, colours, mask, forLevel, SHAPES, SCENES };
  root.ArrowPictures = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
