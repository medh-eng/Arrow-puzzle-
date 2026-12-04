#!/usr/bin/env node
/* Optional browser check (not part of `npm test`, needs Playwright: npm i -D playwright && npx playwright install chromium).
   Serves the game, opens levels 1, 2, 9 (first padlock), 12 (first bomb) and 94 (a hidden picture) and plays each one to the win screen by
   tapping like a player, then checks one deliberate mistake costs a heart, and plays the Daily (streak + calendar). Run: node tests/browser-smoke.js */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.md': 'text/plain' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);

(async () => {
  const port = server.address().port, browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), errors = [];
  const page = await browser.newPage({ viewport: { width: 420, height: 860 } });
  page.on('pageerror', e => errors.push(e.message));
  const fail = msg => { throw new Error(msg); };
  async function tapToWin() { // tap the hint arrow like a player until the board is empty
    for (let guard = 0; guard < 400; guard++) {
      const t = await page.evaluate(() => { const L = __AB.level(); if (!L || L.left === 0) return null;
        const a = ArrowRules.hintTarget(L); return a ? __AB.screen(a.cells[a.cells.length - 1]) : 'wait'; });
      if (t === null) break;
      if (t !== 'wait') await page.mouse.click(t[0], t[1]);
      await page.waitForTimeout(t === 'wait' ? 120 : 60);
    }
  }
  async function play(n) {
    await page.goto(`http://localhost:${port}/index.html?test`);
    await page.evaluate(n => { const s = JSON.parse(localStorage.arrowbloom1 || '{}'); s.level = n; s.seen = 1; localStorage.arrowbloom1 = JSON.stringify(s); }, n);
    await page.goto(`http://localhost:${port}/index.html?test`); await page.waitForTimeout(300);
    await page.click('#bPlay'); await page.waitForTimeout(400);
    if (await page.isVisible('#bHowOk')) { await page.click('#bHowOk'); await page.waitForTimeout(200); }
    await tapToWin();
    await page.waitForSelector('#ovWin.show', { timeout: 6000 }).catch(() => fail(`level ${n}: no win screen`));
    const st = await page.evaluate(() => ({ mistakes: __AB.level().mistakes, hearts: __AB.level().hearts }));
    if (st.mistakes !== 0 || st.hearts !== 3) fail(`level ${n}: expected a flawless clear, got ${JSON.stringify(st)}`);
    if (n > 90) { // Picture Pack: the win screen names the picture and it lands in the album
      const pic = await page.evaluate(() => ({ shown: !document.querySelector('#winPic').hidden, name: document.querySelector('#winPicN').textContent, album: Object.keys(JSON.parse(localStorage.arrowbloom1).album || {}) }));
      if (!pic.shown || !pic.name || !pic.album.length) fail(`level ${n}: picture not shown on the win screen or not saved to the album`);
      console.log(`level ${n}: ${pic.name}`);
    }
    console.log(`level ${n}: cleared flawlessly in the browser`);
  }
  try {
    for (const n of [1, 2, 9, 12, 94]) await play(n); // 9 = first padlock level, 12 = first bomb level, 94 = a Picture Pack level
    // a deliberate mistake: tap a blocked arrow on level 4
    await page.evaluate(() => { const s = JSON.parse(localStorage.arrowbloom1); s.level = 4; localStorage.arrowbloom1 = JSON.stringify(s); });
    await page.goto(`http://localhost:${port}/index.html?test`); await page.waitForTimeout(300); await page.click('#bPlay'); await page.waitForTimeout(500);
    const p = await page.evaluate(() => { const L = __AB.level(), a = L.arrows.find(a => a.alive && !a.ice && !ArrowRules.isLocked(L, a) && ArrowRules.rayBlock(L, a)); return __AB.screen(a.cells[a.cells.length - 1]); });
    await page.mouse.click(p[0], p[1]); await page.waitForTimeout(900);
    const h = await page.evaluate(() => __AB.level().hearts);
    if (h !== 2) fail('a blocked tap should cost exactly one heart, hearts = ' + h);
    console.log('level 4: a blocked tap cost one heart');
    // Daily: the Daily screen opens, today's picture puzzle is played, the streak starts and the calendar marks today
    await page.goto(`http://localhost:${port}/index.html?test`); await page.waitForTimeout(300);
    await page.click('#bDaily'); await page.waitForSelector('#ovDaily.show', { timeout: 3000 }).catch(() => fail('Daily screen did not open'));
    await page.click('#bDayPlay'); await page.waitForTimeout(500);
    if (!(await page.evaluate(() => !!__AB.level().picture))) fail('the Daily should be a picture puzzle');
    await tapToWin();
    await page.waitForSelector('#ovWin.show', { timeout: 8000 }).catch(() => fail('Daily: no win screen'));
    const day = await page.evaluate(() => JSON.parse(localStorage.arrowbloom1).streak);
    if (!day || day.count !== 1) fail('Daily: streak should be 1, got ' + JSON.stringify(day));
    await page.click('#bNext'); await page.waitForSelector('#ovDaily.show', { timeout: 3000 }).catch(() => fail('See calendar did not open the Daily screen'));
    if (!(await page.isVisible('.cd.today.done'))) fail('calendar does not mark today as done');
    console.log('daily: picture puzzle cleared, streak 1, calendar marks today');
    if (errors.length) fail('page errors: ' + errors.join(' | '));
    console.log('browser smoke test passed');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
