// every pose with an umbrella, a raincoat and every hat on: does anything crash (four scenes need a partner and are in fuzz.js), does a hat ever cover his eyes? usage: node dev/wear.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), N = 3, all = await Promise.all([...Array(N).keys()].map(async i => { const p = await b.newPage({ viewport: { width: 800, height: 450 } }); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 300))); await p.goto('http://localhost:' + (process.env.PORT || 8791) + '/index.html#cozy-fox-11'); await p.waitForTimeout(300);
    return p.evaluate(([i, N]) => {
      window.requestAnimationFrame = () => 0; Dir.step = () => { }; Scene.draw = () => { try { Clw.draw(); } catch (e) { bad[now] = e.message; } }; Cfg.study = Cfg.real = 0; const bad = {}, kinds = [null, 'umbrella', 'coat']; let now = '', n = 0, hats = Object.keys(HAT_NAMES);
      const eyes = f => { let c = 0; const K = C('K'); for (let k = 0; k < f.px.length; k++) if (f.px[k] === K) c++; return c; };
      for (const act of Object.keys(ACTS).filter(k => !['inn', 'trip', 'ride', 'regain'].includes(k)).filter((_, q) => q % N === i)) for (const [k, kind] of kinds.entries()) { Cfg.season = 1 + k % 2; loadWorld('lake-' + k); run(.2); now = `${act} with ${kind || 'nothing'}`; n++; Wear.kind = kind; Wear.k = '#d64a4a'; try { Clw.start(act, act === 'treestar' ? { tree: W0.world.make('xmas', R0, Clw.wx + 15) } : {}); for (let q = 0; q < 14 && Clw.act === act; q++) { Clw.hat = hats[(q + k) % hats.length]; Wear.kind = kind; run(.8); } } catch (e) { bad[now] = e.message; } }
      function run(s) { for (let q = 0; q < s * 15; q++) tick(1 / 15); }
      if (i === 0) for (const h of hats) for (const view of ['front', 'qr', 'q2r', 'sr', 'ql', 'q2l', 'sl']) for (const e of ['normal', 'glad', 'big', 'blink']) { const f = newCv(), K = C('K'), g = newCv(), info = clawd(f, { view, eyes: e }); clawd(g, { view, eyes: e }); Clw.hat = h; const keep = []; for (let q = 0; q < f.px.length; q++) if (g.px[q] === K) keep.push(q); drawHat(f, info, h); const lost = keep.filter(q => f.px[q] !== K).length; if (lost && e === 'normal') bad[`${h} hides his eyes, ${view}`] = lost; }
      return [n, bad];
    }, [i, N]); }));
  const bad = Object.assign({}, ...all.map(q => q[1])); console.log(`${all.reduce((a, q) => a + q[0], 0)} poses: ` + (Object.keys(bad).length ? 'WRONG ' + JSON.stringify(bad, null, 1) : 'ok, nothing crashes and no hat hides his eyes')); await b.close();
})();
