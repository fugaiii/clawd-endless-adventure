'use strict';
/* main: sizing, the clock, the weather and the loop */
const canvas = document.getElementById('road'), ctx2d = canvas.getContext('2d', { alpha: false });
let SC = 4;
function resize() {
  const d = window.devicePixelRatio || 1, cw = Math.max(80, rnd(innerWidth * d)), ch = Math.max(80, rnd(innerHeight * d)), port = ch > cw;
  SC = Math.max(Math.ceil(cw / 800), fl(Math.min(cw / (port ? 150 : 225), ch / 140))); const W = Math.ceil(cw / SC), H = Math.ceil(ch / SC), bar = Math.ceil((innerWidth <= 900 ? 76 : 70) * d / SC) + 12, GY = H - fl(clamp(H * .24, Math.max(36, bar), Math.max(bar, port ? 74 : 44)));   // his feet always stay above the bar
  resize.w = innerWidth; resize.h = innerHeight; canvas.width = W; canvas.height = H; canvas.style.width = W * SC / d + 'px'; canvas.style.height = H * SC / d + 'px'; F.size(W, H, GY); Sky.key = '';
  const old = Clw.x; Clw.base = Clw.home = rnd(W * (port ? .4 : .36)); if (Clw.act !== 'storm' && Clw.act !== 'gone' && Clw.act !== 'back') { W0.cam += old - Clw.home; Clw.x = Clw.home; } Scene.fl = []; if (UI.paused) { Scene.draw(); particles(); ctx2d.putImageData(F.img, 0, 0); }   // (a resized canvas is empty, and nothing else draws while paused)
}
function loadWorld(name, keep) {
  const w = W0.world = new World(name); W0.st = w.st; W0.cam = keep ? keep.cam : 0; W0.hour = keep ? keep.hour : w.st.hour; W0.extras = []; W0.actors = []; W0.prints = []; W0.fx = []; W0.auroraT = 0; W0.aurora = 0; W0.aurC = null; W0.timers = []; W0.rain = 0; W0.wet = 0; Wear.kind = null; Wear.said = Wear.sun = 0; Swim.ring = null; Swim.dip = 0; Shore.wet = null; Train.line = null; Crush.who = null; Crush.blush = 0; Clw.snz = null; Clw.tissue = 0; W0.g = w.val(W0.cam + Clw.base, 'g', 500); W0.heat = w.val(W0.cam + Clw.base, 'heat', 500); if (W0.g > .6) { W0.snow = 0; Scene.fl = []; } Sky.con = null; Clouds.snap = 1; Clouds.clear = 0; Sky.key = ''; UI.turn && UI.newTurn();
  Bubbles.list = []; Object.assign(Clw, { hidden: 0, appt: null, lost: null, mode: null, annoy: 0, react: null, snow: 0, x: Clw.base, hat: keep ? keep.hat : W0.g > .5 ? W0.heat > .5 ? w.st.hat3 : w.st.hat2 : w.st.hat }); Clw.start('walk'); Bow.t = Bow.his = Bow.was = 0; Wear.wide = 0; if (!keep && !Cfg.study) Clw.start('hello'); Dir.reset(w, W0.cam); Snd.setOrder(w.seed); if (Clock.shouldSleep()) EV.bed(1);
  const f = document.getElementById('world'); if (f) f.value = name; document.getElementById('fade').animate([{ opacity: 1 }, { opacity: 0 }], { duration: keep ? 0 : 900, easing: 'steps(9)' });
}
function weather(dt) {
  const t = W0.t, st = W0.st, w = W0.world, wx = Clw.wx, s = SNOWS[Cfg.snow][1], v = WINDS[Cfg.wind][1];
  const sn = s ?? clamp(st.snow * (.35 + 1.35 * noise(t / 110, st.seed & 4095)), .06, 1.2); W0.snow += (sn * (1 - smooth(.1, .75, W0.g)) - W0.snow) * Math.min(1, dt * .5); Rain.step(dt);
  const sign = Math.sign(st.wind) || -1, base = v === null ? st.wind * w.val(wx, 'wind', 300) * (.5 + .9 * noise(t / 60, 77)) : sign * v * .8; W0.wind += (base - W0.wind) * Math.min(1, dt * .6);
  W0.gustHold = (W0.gustHold || 0) - dt; const g = W0.gustHold > 0 ? sign * -1.1 * sign : 0, gn = Math.max(0, noise(t / 6.5, 91) - .58) * 2.2 * Math.abs(v === null ? w.val(wx, 'wind', 300) * .8 : v) * sign; W0.gust += ((W0.gustHold > 0 ? 1.1 : gn) - W0.gust) * Math.min(1, dt * 1.6);
  W0.clouds += dt * (1.2 - W0.wind * 3); const ov = Math.max(smooth(.5, 1.15, W0.snow), smooth(.05, .5, W0.rain) * .95); W0.over += (ov - W0.over) * Math.min(1, dt * .3);
  W0.auroraT = Math.max(0, (W0.auroraT || 0) - dt); const au = Math.max(w.val(wx, 'aurora', 400), W0.auroraT > 0 ? 1 : 0); W0.aurora += (au - W0.aurora) * Math.min(1, dt * .25);
  if (W0.aurora > .02) { const k = W0.t / 75 + st.seed % 9, i = fl(k), cyc = [AURORAS[i % 9], AURORAS[(i * 4 + 3) % 9]], [a, b, q] = W0.aur && W0.auroraT > 0 ? [W0.aur, W0.aur2, clamp(1 - W0.auroraT / 90)] : W0.aurora > .4 || !W0.aurC ? [cyc[0], AURORAS[(i + 1) % 9], smooth(.5, 1, k - i)] : [null]; if (a) { const w = [0, 1].map(n => rgbOf(mixc(a[n], b[n], q))); W0.aurC = W0.aurC ? W0.aurC.map((c, n) => c.map((v, m) => v + (w[n][m] - v) * Math.min(1, dt * .8))) : w; } } else W0.aurC = null;
  Clouds.step(dt, st.seed);
}
function clock(real) { const d = DAYS[Cfg.day][1]; if (Dev.hour !== null) W0.hour = Dev.hour; else if (Cfg.real) W0.hour = Clock.hour(); else if (d > 0) W0.hour = mod(W0.hour + real * 24 / (d * 3600), 24); }
// when the settings are open the camera slides over, so the panel never sits on top of him
function pan(dt) {
  const hud = document.getElementById('hud'), px = innerWidth / F.W, need = UI.open && innerWidth > 760 ? Math.min(F.W * .8, (hud.offsetWidth + 40) / px + 26) : 0;
  Clw.home = Math.max(Clw.base, fl(need)); if (['storm', 'gone', 'back'].includes(Clw.act)) return;
  const d = Clw.home - Clw.x; if (Math.abs(d) < .5) return; const m = d * Math.min(1, dt * 4); Clw.x += m; W0.cam -= m;
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); if (UI.paused) { Clw.cool((now - last) / 1000); last = now; return; } if (now - last < 1000 / 30 - 5) return; const real = Math.min(36000, (now - last) / 1000 || .033); last = now; if (Dev.on) Dev.extra(Math.min(.1, real)); tick(real); }
function tick(real) {
  const dt = Math.min(.1, real);
  W0.t += dt; W0.dt = dt; clock(real); if (W0.timers.length) { const due = W0.timers.filter(q => q[0] <= W0.t); if (due.length) { W0.timers = W0.timers.filter(q => q[0] > W0.t); for (const q of due) q[1](); } } weather(dt); W0.g += (W0.world.val(Clw.wx, 'g', 500) - W0.g) * Math.min(1, dt * .4); W0.heat += (W0.world.val(Clw.wx, 'heat', 500) - W0.heat) * Math.min(1, dt * .4); W0.P = paletteAt(W0.hour, W0.st, W0.over, W0.g, W0.heat * W0.g); Dir.luck = LUCKS[Cfg.luck][1]; Dir.step(dt); Clw.cool(real); Clw.step(dt); springStep(dt);
  pan(dt); const before = fl(W0.cam); W0.cam += W0.speed * dt; const moved = (fl(W0.cam) - before) / dt;
  for (const a of W0.actors) a.step && a.step(dt); W0.actors = W0.actors.filter(a => !a.dead && (a.layer || a.keep || a.x - W0.cam > -90)); W0.extras = W0.extras.filter(o => o.x - W0.cam > -110);
  for (const p of W0.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } W0.fx = W0.fx.filter(p => p.t < p.life);
  if (W0.prints.length > 40 && R0.ok(dt)) W0.prints = W0.prints.filter(p => W0.t - p.t < p.life);
  Bubbles.step(dt); W0.glitch = Math.max(0, W0.glitch - dt); W0.shake = Math.max(0, W0.shake - dt); Scene.flakeStep(dt, moved); Air.step(dt, moved);
  Scene.draw(); particles();
  ctx2d.putImageData(F.img, W0.shake > 0 ? (fl(W0.t * 25) % 2 ? 1 : -1) : 0, 0); UI.tick(real); Snd.windStep();
}
function particles() { const { W, H, out } = F; for (const p of W0.fx) { const x = fl(p.x - W0.cam), y = fl(p.y); if (p.heart) { item({ put() { }, art: (a, ax, ay) => rowsOf(a).forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { const xx = ax + i, yy = ay + j; if (xx >= 0 && yy >= 0 && xx < W && yy < H) out[yy * W + xx] = C('Z'); } }) }, 'heartS', x + Math.sin(p.t * 5) * 1.5, y); continue; } for (let j = 0; j < p.s; j++) for (let i = 0; i < p.s; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < W && yy < H) out[yy * W + xx] = C(p.c); } } }
// is this him? while he's at the inn: its front door, or his window upstairs
function onHim(e) {
  const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * F.W, y = (e.clientY - r.top) / r.height * F.H, by = F.GY + 9 + Clw.yo, D = Clw.act === 'inn' && Clw.hidden && Clw.a.door;
  if (D) { const dx = x - (D.x - W0.cam), dy = y - F.GY - D.by; return (Math.abs(dx) < 15 && dy > -34 && dy < 8) || (Math.abs(dx - D.room[0] - 4) < 10 && Math.abs(dy - D.room[1] - 4) < 10); }
  return !Clw.hidden && Math.abs(x - Clw.x) < 15 && y > by - 28 && y < by + 5;
}
canvas.addEventListener('pointerdown', e => {
  UI.idle = 0; if (UI.open) { UI.toggle(false); return; } if (onHim(e)) Clw.poke();
});
addEventListener('pointermove', () => { UI.idle = 0; });
canvas.addEventListener('pointermove', e => { canvas.style.cursor = onHim(e) ? 'pointer' : 'default'; });
for (const ev of ['pointerdown', 'click', 'keydown']) addEventListener(ev, () => { if (!UI.paused) Snd.unlock(); UI.idle = 0; });
addEventListener('click', e => { if (Cfg.btc === 2 && Btc.paid && !Cfg.study && !UI.open && !$('panel').contains(e.target) && Btc.due()) Btc.live(); });   // a day-old live price is looked up on a click, never by itself in the middle of studying
addEventListener('resize', () => { if (document.activeElement === document.getElementById('world') && innerWidth === resize.w && innerHeight < resize.h) return; resize(); });   // (a phone keyboard popping up is not a new screen)
const hashName = () => { try { return cleanName(decodeURIComponent(location.hash.slice(1))); } catch (e) { return ''; } };
addEventListener('hashchange', () => { const n = hashName(); if (n && n !== W0.world.name) loadWorld(n); });
// a hidden tab draws no frames: don't leave the wind howling or the music muffled in there
document.addEventListener('visibilitychange', () => { if (document.hidden && Snd.ctx) { Snd.wg.gain.setTargetAtTime(0, Snd.ctx.currentTime, .6); if (Snd.rg) Snd.rg.gain.setTargetAtTime(0, Snd.ctx.currentTime, .6); Snd.muffle(false); } });
// console toys: road.play('sleigh'), road.hour(7), road.go(3000), road.events
window.road = { step: s => { for (let i = 0; i < s * 30; i++) tick(1 / 30); }, play: k => EV[k] ? (Dir.run(k), k) : Object.keys(EV), get events() { return Object.keys(EV); }, hour: h => W0.hour = h, go: d => { W0.cam += d; }, world: n => loadWorld(cleanName(n)), state: W0, clawd: Clw };
function boot(d) { resize(); Btc.load(); UI.init(); loadWorld(d && d.name ? d.name : hashName() || randomName(), d && d.name ? d : null); window.claude?.hot?.snapshot?.(() => ({ name: W0.world.name, cam: W0.cam, hour: W0.hour, hat: Clw.hat || (Clw.lost && Clw.lost.hat) || W0.st.hat })); requestAnimationFrame(t => { last = t - 34; frame(t); }); }
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
