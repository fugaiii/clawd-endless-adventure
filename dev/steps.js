// is every footstep heard on the frame the foot lands? (needs the page served on localhost:8791)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 300))); await p.goto('http://localhost:'+(process.env.PORT||8791)+'/index.html#cozy-fox-11'); await p.waitForTimeout(700); await p.mouse.click(1100, 60); await p.waitForTimeout(1000);
  for (const act of ['walk', 'run', 'skip', 'sit', 'storm']) console.log(act.padEnd(6), await p.evaluate(async act => {
    Dir.step = () => { }; const snd = [], land = []; let prev = null; const s0 = Snd.stepSound, d0 = Clw.draw; Clw.start('walk'); Clw.start(act, act === 'sit' ? { seat: 7, sx: Clw.wx + 14, up: 'jump', dur: 3 } : { dur: act === 'walk' ? 1e9 : 5 });
    Snd.stepSound = function (...a) { snd.push(performance.now()); return s0.apply(this, a); }; Clw.draw = function () { d0.call(this); const L = this.legs; if (L && prev && Clw.yo > -.6 && L.some((v, i) => !v && prev[i] > 0)) land.push(performance.now()); prev = L; };
    await new Promise(r => setTimeout(r, 4600)); Snd.stepSound = s0; Clw.draw = d0; const off = snd.map(t => Math.min(...land.map(l => Math.abs(l - t)), 999)), gap = snd.slice(1).map((v, i) => v - snd[i]).sort((a, b) => a - b);
    return `${snd.length} sounds, ${land.length} landings, worst mismatch ${off.length ? Math.max(...off).toFixed(1) : '-'}ms, usual gap ${gap.length ? gap[gap.length >> 1].toFixed(0) : '-'}ms, output delay ${((Snd.ctx.outputLatency || Snd.ctx.baseLatency || 0) * 1000).toFixed(0)}ms`;
  }, act)); await b.close();
})();
