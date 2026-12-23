// pokes 1 to 5 never stop him, 6 does, 7 sends him off, and he forgets over time. usage: node dev/poke.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 800, height: 450 } }); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 400)));
  await p.goto('http://localhost:' + (process.env.PORT || 8791) + '/index.html#cozy-fox-11'); await p.waitForTimeout(400);
  console.log(await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; Cfg.study = Cfg.real = 0; Dir.step = () => { }; const out = [], run = s => { let stop = 0; for (let i = 0; i < s * 30; i++) { tick(1 / 30); if (W0.speed < 1) stop++; } return stop / 30; };
    const ok = (name, v, extra = '') => out.push((v ? 'ok    ' : 'WRONG ') + name + ' ' + extra), fresh = () => { loadWorld('cozy-fox-11'); run(1); };
    for (const gap of [.3, 1, 3, 8]) { fresh(); const acts = []; let stopped = 0; for (let i = 0; i < 7; i++) { Clw.poke(); acts.push(Clw.act); const s = run(gap); if (i < 5) stopped += s; } ok(`7 pokes, ${gap}s apart`, stopped === 0 && acts.slice(0, 5).every(a => a === 'walk') && acts[5] === 'poked' && acts[6] === 'storm', acts.join(' ')); }
    fresh(); { let bad = ''; for (let i = 0; i < 20; i++) { Clw.poke(); if (Clw.annoy !== 1 || Clw.act !== 'walk') bad += ` poke ${i + 1}: ${Clw.annoy} ${Clw.act}`; run(1); for (let k = 0; k < 899; k++) Clw.cool(1); } ok('20 pokes, 15 min apart', !bad, bad); }
    fresh(); { for (let i = 0; i < 5; i++) { Clw.poke(); run(.5); } const seen = []; for (let k = 0; k < 8; k++) { run(15); seen.push(Clw.annoy); } ok('calms down after 5', seen[7] === 0, 'every 15s: ' + seen); }
    fresh(); { for (let i = 0; i < 5; i++) { Clw.poke(); run(.5); } tick(1000); Clw.poke(); ok('forgets while the tab is hidden', Clw.annoy === 1, String(Clw.annoy)); }
    fresh(); { UI.study(1); for (let i = 0; i < 12; i++) { Clw.poke(); run(.5); } ok('study mode: never annoyed', Clw.act === 'walk' && Clw.annoy === 0); UI.study(0); }
    fresh(); { Clw.setMode('cocoa', 20); Clw.poke(); run(.5); ok('keeps his cocoa', Clw.mode === 'cocoa'); }
    fresh(); { EV.sit(); let k = 0; while (Clw.act !== 'sit' && k++ < 60) run(1); run(3); const a = []; for (let i = 0; i < 7; i++) { Clw.poke(); a.push(Clw.act); run(.5); } ok('on a bench', a[5] === 'sit' && a[6] === 'storm', a.join(' ')); run(240); ok('comes back', Clw.act === 'walk' && !Clw.hidden, Clw.act); }
    return out.join('\n');
  })); await b.close();
})();
