// pokes 1 to 5 never stop him, 6 does, 7 sends him off, and he forgets over time. asleep: 5 wake him up, at the inn too. usage: node dev/poke.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 800, height: 450 } }); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 400)));
  await p.goto('http://localhost:' + (process.env.PORT || 8791) + '/index.html#cozy-fox-11'); await p.waitForTimeout(400);
  console.log(await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; Cfg.study = Cfg.real = 0; const D0 = Dir.step; Dir.step = () => { }; const out = [], run = s => { let stop = 0; for (let i = 0; i < s * 30; i++) { tick(1 / 30); if (W0.speed < 1) stop++; } return stop / 30; };
    const ok = (name, v, extra = '') => out.push((v ? 'ok    ' : 'WRONG ') + name + ' ' + extra), fresh = () => { loadWorld('cozy-fox-11'); run(1); };
    for (const gap of [.3, 1, 3, 8]) { fresh(); const acts = []; let stopped = 0; for (let i = 0; i < 7; i++) { Clw.poke(); acts.push(Clw.act); const s = run(gap); if (i < 5) stopped += s; } ok(`7 pokes, ${gap}s apart`, stopped === 0 && acts.slice(0, 5).every(a => a === 'walk') && acts[5] === 'poked' && acts[6] === 'storm', acts.join(' ')); }
    fresh(); { let bad = ''; for (let i = 0; i < 20; i++) { Clw.poke(); if (Clw.annoy !== 1 || Clw.act !== 'walk') bad += ` poke ${i + 1}: ${Clw.annoy} ${Clw.act}`; run(1); for (let k = 0; k < 899; k++) Clw.cool(1); } ok('20 pokes, 15 min apart', !bad, bad); }
    fresh(); { for (let i = 0; i < 5; i++) { Clw.poke(); run(.5); } const seen = []; for (let k = 0; k < 8; k++) { run(15); seen.push(Clw.annoy); } ok('calms down after 5', seen[7] === 0, 'every 15s: ' + seen); }
    fresh(); { for (let i = 0; i < 5; i++) { Clw.poke(); run(.5); } tick(1000); Clw.poke(); ok('forgets while the tab is hidden', Clw.annoy === 1, String(Clw.annoy)); }
    fresh(); { UI.study(1); for (let i = 0; i < 12; i++) { Clw.poke(); run(.5); } ok('study mode: never annoyed', Clw.act === 'walk' && Clw.annoy === 0); UI.study(0); }
    fresh(); { Clw.setMode('cocoa', 20); Clw.poke(); run(.5); ok('keeps his cocoa', Clw.mode === 'cocoa'); }
    fresh(); { EV.sit(); let k = 0; while (Clw.act !== 'sit' && k++ < 60) run(1); run(3); const a = []; for (let i = 0; i < 7; i++) { Clw.poke(); a.push(Clw.act); run(.5); } ok('on a bench', a[5] === 'sit' && a[6] === 'storm', a.join(' ')); run(240); ok('comes back', Clw.act === 'walk' && !Clw.hidden, Clw.act); }
    // ---- asleep. bed(): tonight by the real clock, h hours after midnight
    const at = h => { const d = new Date(2027, 0, 14); for (let k = 0; k < 60; k++) { const n = Clock.night(+d + k * 864e5 + 432e5), t = +d + k * 864e5 + h * 36e5; if (new Date(n.bed).getHours() === 0 && n.wake > +d + k * 864e5 + 11 * 36e5 && t > n.bed + 6e5) return t; } }, T0 = tick;
    const live = s => { for (let i = 0; i < s * 30; i++) { Clock.fake += 1000 / 30; T0(1 / 30); } }, skip = min => { Clock.fake += min * 6e4; live(1); }, D1 = Dir.step;
    const bed = (h, world = 'pine-owl-3', cam) => { Cfg.woke = Cfg.up = 0; Cfg.real = 1; Clock.fake = at(h); Clock.n = null; loadWorld(world); live(4); };
    const words = []; { const say = Bubbles.say; Bubbles.say = function (w, t, o) { words.push(t); return say.call(this, w, t, o); }; }
    for (const [h, name] of [[3, 'at 3 am'], [10.6, 'at 10:36 am']]) { bed(h); const a = [Clw.act + (Clock.shouldSleep() ? ' asleep' : '')]; for (let i = 0; i < 5; i++) { Clw.poke(); live(1); a.push(Clw.asleep() ? 'z' : 'up'); } live(12); const up = Clw.act; const w = words.slice(-5).join(' / '); loadWorld('other-fox-4'); live(3); const next = Clw.act; ok('5 pokes wake him ' + name, a.join(' ') === 'nap asleep z z z z up' && ['walk', 'yawn'].includes(up) && next !== 'nap' && next !== 'inn', a.join(' ') + ' > ' + up + ', in a new world: ' + next + '\n        ' + w);
      Dir.step = D0; const seen = []; for (let m = 0; m < 80; m += 5) { skip(5 - 1 / 60); seen.push(Clock.shouldSleep() ? 'z' : '-'); } live(70); const s = seen.join(''); ok(h < 6 ? 'and 40 minutes later he goes back to bed' : 'and stays up', h < 6 ? /^-{7,8}z+$/.test(s) && Clw.a.night === 1 : /^-+$/.test(s), s + ' ' + Clw.act + ' groggy ' + Clock.groggy().toFixed(2)); Dir.step = D1; }
    { bed(3); let still = 1; for (let i = 0; i < 12; i++) { Clw.poke(); live(21); if (!Clw.asleep()) still = 0; } ok('12 pokes, 21s apart, let him sleep', still); }
    { bed(3); Clw.poke(); live(.5); Clw.poke(); live(1); ok('a tap or two does not wake him', Clw.asleep() && !Bubbles.list.some(b => b.shake)); }
    { bed(3, 'village-1'); const a = Clw.act; for (let i = 0; i < 5; i++) { Clw.poke(); live(1); } live(10); ok('knocking at the inn', a === 'inn' && ['walk', 'yawn'].includes(Clw.act) && !Clw.hidden, a + ' > ' + Clw.act); }
    { Cfg.real = Cfg.up = Cfg.woke = 0; Clock.fake = null; Clock.n = null; loadWorld('cozy-fox-11'); run(1); EV.camp(0); let k = 0; while (Clw.act !== 'camp' && k++ < 60) run(1); Clw.start('nap', { seat: 6, sx: Clw.wx, blanket: 0, dur: 50, already: 1 }); run(4); for (let i = 0; i < 5; i++) { Clw.poke(); run(1); } run(8); ok('a nap by day: up and walking', ['walk', 'yawn'].includes(Clw.act) && !Cfg.up, Clw.act); }
    { loadWorld('cozy-fox-11'); run(1); words.length = 0; for (let i = 0; i < 40; i++) { Clw.annoy = i % 4; Clw.lastPoke = -9; Clw.poke(); run(.3); } ok('40 pokes, 40 different lines', new Set(words).size >= 38, new Set(words).size + ' of ' + words.length); }
    { const all = [SAY, HATE, SAY_HAT, SAY_ACT, SAY_AT, SLEEP].flatMap(o => Object.values(o).flat()), odd = all.filter(l => [...l].some(c => !FONT[c])), long = all.filter(l => wrapText(l, 104).length > 3), dup = all.filter((l, i) => all.indexOf(l) !== i); ok(all.length + ' lines: the font knows every letter, none is longer than 3 rows', !odd.length && !long.length, JSON.stringify([odd, long, dup])); }
    return out.join('\n');
  })); await b.close();
})();
