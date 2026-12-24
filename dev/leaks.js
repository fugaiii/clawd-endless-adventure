// does anything keep growing? 8 simulated hours in 4 worlds, memory measured after cleaning up. usage: node dev/leaks.js [hours]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), hours = +process.argv[2] || 8;
  await Promise.all([['leak-1', { season: 1 }, 1280, 720], ['meadow-2', { luck: 3, season: 2 }, 412, 915], ['city-love-3', { snow: 5, luck: 2, season: 2 }, 1280, 720], ['beach-goblin-4', { luck: 3, season: 3 }, 412, 915]].map(async ([name, cfg, width, height]) => {
    const p = await b.newPage({ viewport: { width, height } }), cdp = await p.context().newCDPSession(p); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 300))); await p.goto('http://localhost:' + (process.env.PORT || 8791) + '/index.html'); await p.waitForTimeout(300);
    await p.evaluate(([name, cfg]) => { window.requestAnimationFrame = () => 0; Object.assign(Cfg, { study: 0, real: 0 }, cfg); loadWorld(name); window.real = Scene.draw; }, [name, cfg]); const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); return (await cdp.send('Runtime.getHeapUsage')).usedSize / 1048576; }, at = [];
    for (let q = 0; q <= 4; q++) { if (q) await p.evaluate(s => { for (let i = 0; i < s * 20; i++) { Scene.draw = i % 60 ? () => { } : real; tick(1 / 20); } }, hours * 900); at.push((await heap()).toFixed(1)); }
    const size = await p.evaluate(() => ({ actors: W0.actors.length, extras: W0.extras.length, prints: W0.prints.length, fx: W0.fx.length, timers: W0.timers.length, log: Dir.log.length, chunks: W0.world.cache.size, segs: W0.world.segs.length, kern: F.kern.size, colours: _cc.size, flakes: Scene.fl.length, air: Air.petal.length + Air.pollen.length + Air.fly.length + Air.drop.length }));
    console.log(`${name} ${JSON.stringify(cfg)} ${hours}h, MB: ${at.join(' > ')}  ${JSON.stringify(size)}`); await p.close();
  })); await b.close();
})();
