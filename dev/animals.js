// can you actually see them? counts each visitor's visible pixels over time, on a phone and on a PC. usage: node dev/animals.js [event,event]
const { chromium } = require('playwright');
const WHERE = { squirrel: 'forest', bunnies: 'forest', fox: 'forest', snowfox: 'pass', deer: 'forest', moose: 'forest', wolf: 'forest', otter: 'lake', seal: 'lake', raccoon: 'market', dog: 'village', sheep: 'pass', capy: 'bamboo', mice: 'village', cat: 'village', goat: 'pass', panda: 'bamboo', hedgehog: 'meadow', frogs: 'lake', snail: 'village', manul: 'hike', owl: 'forest', pigeons: 'city', crabs: 'beach', gulls: 'beach' }, SUMMER = ['crabs', 'gulls'], SPRING = ['hedgehog', 'frogs', 'snail', 'manul', 'owl', 'pigeons'];
(async () => {
  const b = await chromium.launch(), only = process.argv[2] ? process.argv[2].split(',') : Object.keys(WHERE);
  const half = i => only.filter((_, n) => n % 2 === i);   // four pages side by side, about half a minute
  await Promise.all([['phone', 412, 915, 2.6], ['pc', 1280, 720, 1]].flatMap(q => [[...q, half(0)], [...q, half(1)]]).filter(q => q[4].length).map(async ([name, width, height, deviceScaleFactor, only]) => {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor }); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 400))); await p.goto('http://localhost:' + (process.env.PORT || 8791) + '/index.html#cozy-fox-11'); await p.waitForTimeout(400);
    console.log(name + ' (seconds you can see at least half of it, worst of 4 / average; most of it hidden for)\n' + await p.evaluate(([only, WHERE, SPRING, SUMMER]) => {
      window.requestAnimationFrame = () => 0; Cfg.study = Cfg.real = 0; const D0 = Dir.step, out = [], real = Scene.draw;
      for (const k of only) { const secs = [], hid = []; for (let r = 0; r < 4; r++) {
        Cfg.season = SUMMER.includes(k) ? 3 : SPRING.includes(k) ? 2 : 1; loadWorld((k === 'capy' || k === 'panda' ? 'bamboo-' : SPRING.includes(k) || SUMMER.includes(k) ? WHERE[k] + '-' : 'zoo-') + r); Clw.start('walk'); Dir.step = () => { }; let x = 0; while (W0.world.seg(x).b !== WHERE[k] && x < 90000) x += 100; W0.cam = x + 500; W0.hour = 22; Scene.draw = () => { }; for (let i = 0; i < 20; i++) tick(1 / 30); EV[k](); let see = 0, cov = 0;
        for (let i = 0; i < 40 * 5; i++) { for (let j = 0; j < 6; j++) tick(1 / 30); const A = W0.actors.filter(a => a.kind && a.kind !== 'kid'); if (!A.length) break; real.call(Scene); const full = new Uint8Array(F.W * F.H), D = A.map(a => a.draw), blit = F.blit; let want = 0; 
          const c1 = F.col.slice(); A.forEach(a => { a.draw = () => { }; }); const t = W0.t; real.call(Scene); const c0 = F.col.slice(); A.forEach((a, n) => { a.draw = D[n]; }); let vis = 0; for (let q = 0; q < c1.length; q++) if (c1[q] !== c0[q]) vis++;
          F.col.fill(0); F.lid.fill(9); A.forEach(a => a.draw(a, fl(a.x) - fl(W0.cam), F.GY + a.by)); for (let q = 0; q < F.lid.length; q++) if (F.lid[q] !== 9) want++; if (want > 12) { if (vis > want * .5) see += .2; else cov += .2; } }
        secs.push(see); hid.push(cov); } out.push(k.padEnd(9) + Math.min(...secs).toFixed(1).padStart(6) + 's / ' + (secs.reduce((a, c) => a + c) / 4).toFixed(1).padStart(5) + 's   ' + Math.max(...hid).toFixed(1) + 's'); }
      Dir.step = D0; Scene.draw = real; return out.join('\n');
    }, [only, WHERE, SPRING, SUMMER])); await p.close();
  })); await b.close();
})();
