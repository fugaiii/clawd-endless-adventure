// speech bubbles must stand still while somebody talks: walks past everybody who can talk and counts bubbles that go up and down. usage: node dev/bubble.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), N = 3, all = await Promise.all([...Array(N).keys()].map(async i => { const p = await b.newPage({ viewport: { width: i % 2 ? 412 : 1280, height: i % 2 ? 915 : 720 } }); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 400)));
  await p.goto('http://localhost:' + (process.env.PORT || 8791) + '/index.html#cozy-fox-11'); await p.waitForTimeout(300);
  return p.evaluate(([i, N]) => {
    window.requestAnimationFrame = () => 0; Cfg.study = Cfg.real = 0; const bad = {}; let n = 0, shown = 0; Dir.step = () => { }; Scene.draw = () => { Clw.draw(); Bubbles.draw(); };
    for (const who of [...new Set(TALK.map(t => t.w).filter(Boolean))].filter((_, q) => q % N === i)) for (let r = 0; r < 4; r++) { Cfg.season = 1 + r % 2; loadWorld('bub-' + who + r); for (let k = 0; k < 200; k++) tick(1 / 30); const t = R0.pick(TALK.filter(q => q.w === who)); n++; converse(t); const last = new Map();
      for (let k = 0; k < 30 * 24; k++) { tick(1 / 30); for (const q of Bubbles.list) { if (q.y === undefined) continue; const L = last.get(q); if (!L) { last.set(q, { y: q.y, turns: 0, dir: 0 }); shown++; continue; } const d = Math.sign(q.y - L.y); if (d) { if (L.dir && d !== L.dir) L.turns++; L.dir = d; L.y = q.y; } if (L.turns > 1) bad[who] = (bad[who] || 0) + 1; } } }
    return [n, shown, bad];
  }, [i, N]); })); const bad = Object.assign({}, ...all.map(q => q[2])), sum = k => all.reduce((a, q) => a + q[k], 0);
  console.log(`${sum(0)} talks, ${sum(1)} bubbles: ` + (Object.keys(bad).length ? 'WRONG, jumping: ' + JSON.stringify(bad) : 'none of them jumps up and down')); await b.close();
})();
