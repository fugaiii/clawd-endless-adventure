'use strict';
/* spring: rain, puddles, petals, pollen, and everybody who comes out when it gets warm.
   it adds to ACTS, EV, TALK and friends, so it's loaded after them */
const isSpring = () => W0.g > .5;   // means: no snow. summer counts too
const isSummer = () => W0.heat > .5 && W0.g > .5;
const lerpc = (a, b, t) => mixc(a, b, clamp(t));

// ---------------------------------------------------------------- what's in the air: petals, pollen, fireflies, rain
const Air = {
  petal: [], pollen: [], fly: [], drop: [], day: 0,
  want() {
    const w = W0.world, x = Clw.wx, A = F.W * F.H, g = W0.g, n = W0.P.night, wet = W0.rain > .15 ? 0 : 1, lvl = { none: .1, some: 1, drama: 3.2 }[w.seg(x).st.pollen] || 1;
    return { petal: fl(w.val(x, 'petals', 260) * g * (16 + Math.abs(W0.gust) * 26) * F.W / 256), pollen: fl(lvl * g * (1 - .8 * W0.heat) * wet * (1 - n) * (.35 + w.val(x, 'bloom', 260)) * 11 * F.W / 256), fly: fl((n > .6 ? 1 : 0) * smooth(.6, .95, g) * wet * (1 - w.val(x, 'pave', 200)) * (1 - w.val(x, 'sea', 200)) * (12 + 10 * W0.heat + 16 * w.val(x, 'dense', 200)) * F.W / 256), drop: fl(W0.rain * A / 130) };
  },
  step(dt, camV) {
    const { W, H, GY } = F, q = this.want(), wind = W0.wind * 26 + W0.gust * 44, R = Math.random;
    for (const k of ['petal', 'pollen', 'fly', 'drop']) { const L = this[k]; if (L.length < q[k]) for (let i = 0; i < Math.max(1, (q[k] - L.length) * .1) && L.length < q[k]; i++) L.push({ x: R() * W, y: k === 'petal' ? -3 : k === 'fly' ? GY - 4 - R() * 34 : R() * H, p: R() * 6, s: .7 + R() * .6, z: R() < .4 ? 0 : 1, a: 0 }); else if (L.length > q[k]) L.length = Math.max(q[k], L.length - 1 - fl(L.length * .02)); }
    const wrap = f => { if (f.x < -4) f.x += W + 8; else if (f.x > W + 4) f.x -= W + 8; };
    for (const f of this.petal) { f.y += dt * (9 + Math.sin(W0.t * 1.3 + f.p) * 5) * f.s; f.x += dt * (wind * .7 - 5 - camV * (f.z ? 1 : .6) + Math.sin(W0.t * 1.1 + f.p) * 11); if (f.y > H + 3) { f.y = -4; f.x = R() * W; } wrap(f); }
    for (const f of this.pollen) { f.y += dt * (Math.sin(W0.t * .5 + f.p) * 4 - .6); f.x += dt * (wind * .4 - camV * (f.z ? 1 : .6) + Math.sin(W0.t * .7 + f.p * 2) * 4); if (f.y > H) f.y = 0; if (f.y < 0) f.y = H; wrap(f); }
    for (const f of this.fly) { f.y += dt * Math.sin(W0.t * .8 + f.p * 3) * 5; f.x += dt * (Math.sin(W0.t * .5 + f.p) * 7 - camV * .9); f.y = clamp(f.y, GY - 46, GY + 10); wrap(f); }
    for (const f of this.drop) { f.y += dt * (170 + 60 * f.z) * f.s; f.x += dt * (wind * 1.2 - camV * .8); if (f.y > (f.z ? H + 4 : GY + 4)) { f.y = -R() * 20; f.x = R() * W; } wrap(f); }
  },
  // before the light is worked out: fireflies, because they are light
  glow() { for (const f of this.fly) { const v = Math.sin(W0.t * 1.7 + f.p * 5); if (v < .1) continue; F.put(f.x, f.y, v > .6 ? '#f4ffb0' : '#c8e86a', 0); F.light(fl(f.x), fl(f.y), 7, .5 * v); } },
  draw() {
    const { W, H, out, GY } = F, P = W0.P, px = (x, y, c) => { x = fl(x); y = fl(y); if (x >= 0 && y >= 0 && x < W && y < H) out[y * W + x] = c; };
    if (this.petal.length) { const lit = c => mixc(C(c), P.snowF, .25 + P.night * .3), li = W0.world.val(Clw.wx, 'lilac', 200) > .5, a = lit(li ? '#d2bbf6' : '#ffc9d9'), b = lit(li ? '#ae8fe2' : '#f7a1bd'); for (const f of this.petal) { const k = fl(W0.t * 3 + f.p * 3) % 3; px(f.x, f.y, a); if (k) px(f.x + 1, f.y + (k === 2 ? 1 : 0), b); } }
    if (this.pollen.length) { const c = mixc('#ffe98a', P.snowF, .2); for (const f of this.pollen) { if (Math.sin(W0.t * 1.2 + f.p * 4) > -.5) px(f.x, f.y, c); if (f.s > 1.15) px(f.x + 1, f.y, c); } }
    if (this.drop.length) { const sl = -(W0.wind * 26 + W0.gust * 44) / 190, c1 = mixc(P.smoke, '#e8f2ff', .6); for (const f of this.drop) { const n = f.z ? 7 : 4; for (let i = 0; i < n; i++) { const x = fl(f.x + sl * i), y = fl(f.y - i); if (x >= 0 && y >= 0 && x < W && y < H) { const q = y * W + x; out[q] = mixc(out[q], c1, f.z ? .62 : .4); } } } for (let i = 0; i < W0.rain * W / 9; i++) { const x = Math.random() * W, y = GY + 1 + Math.random() * (H - GY); px(x, y, c1); if (i % 2) { px(x - 1, y - 1, c1); px(x + 1, y - 1, c1); } } }
  },
};
const RAINS = [['auto', null], ['none', 0], ['drizzle', .25], ['steady', .5], ['heavy', .85], ['storm', 1.2]];
const Rain = {
  // a shower every now and then: about 13 minutes per turn, sometimes nothing comes of it
  sky() { const T = 780, u = W0.t / T + (W0.st.seed % 991) / 9, k = fl(u), r = new Rng(hash(W0.st.seed, k, 5150)), on = r.n() < lerp(.62, .32, W0.heat || 0), a = r.f(.12, .55), len = r.f(.16, .36), v = r.f(.3, .95), f = u - k; return on ? v * smooth(a, a + .035, f) * (1 - smooth(a + len, a + len + .05, f)) : 0; },
  step(dt) { const g = smooth(.35, .8, W0.g), set = RAINS[Cfg.snow][1], v = (Dev.rain !== null ? Dev.rain : set === null ? this.sky() : set) * g; W0.rain += (v - W0.rain) * Math.min(1, dt * .35); if (W0.rain < .004) W0.rain = 0; W0.wet = clamp(W0.wet + dt * (W0.rain > .05 ? W0.rain / 22 : -1 / 260)); Snd.rain(W0.rain); },
};
W0.rain = 0; W0.wet = 0; W0.heat = 0;

// ---------------------------------------------------------------- puddles lie in his lane, and always in the same places
const Puddle = {
  at(i) { const s = W0.world.seed0; if (h01(s, i, 401) > .6) return null; const x = i * 76 + 14 + fl(h01(s, i, 402) * 48); return { i, x, r: 8 + h01(s, i, 403) * 7, dry: h01(s, i, 404) * .45, jump: h01(s, i, 405) < .36 }; },
  size(p) { return W0.world.val(p.x, 'g') < .5 || W0.world.val(p.x, 'sand') > .3 ? 0 : smooth(p.dry, p.dry + .4, W0.wet); },
  each(a, b, fn) { for (let i = fl(a / 76) - 1; i <= fl(b / 76) + 1; i++) { const p = this.at(i); if (p) fn(p, this.size(p)); } },
  draw(cam) {
    if (W0.wet < .02) return; const { W, H, GY, col, lid } = F, P = W0.P, sky = [mixc(P.hor, '#ffffff', .12), mixc(P.mid, P.hor, .4), P.mid];
    this.each(cam, cam + W, (p, k) => { if (k < .15) return; const rx = p.r * k, ry = 3.4 * k, cy = GY + 10; for (let y = fl(cy - ry); y <= cy + ry; y++) for (let x = fl(p.x - rx); x <= p.x + rx; x++) {
      const u = (x + .5 - p.x) / rx, v = (y + .5 - cy) / ry, d = u * u + v * v, X = x - cam; if (d > 1 - h01(x, y, 9) * .16 || X < 0 || X >= W || y >= H) continue; const i = y * W + X; if (d > .72) { col[i] = mixc(col[i] | 0xff000000, '#4a3a3a', .34); continue; }
      let c = sky[y < cy - 1 ? 0 : y < cy + 1 ? 1 : 2]; if (W0.rain > .05 && h01(fl(x / 3), y, fl(W0.t * 7)) < W0.rain * .16) c = mixc(c, '#ffffff', .5); else if (h01(x, y, 3) < .05) c = mixc(c, '#ffffff', .35); if (Math.abs(x - Clw.wx) < 7 && Clw.yo > -1 && !Clw.hidden) c = mixc(c, PAL.O, .4); col[i] = c; lid[i] = 5;
    } });
  },
  // he takes about every third one. the others he just walks through
  meet() {
    if (W0.wet < .3 || Clw.act !== 'walk' || Cfg.study || Clw.react) return; this.each(Clw.wx, Clw.wx + 40, (p, k) => { if (k < .6 || !p.jump || p.i === this.last || p.x - Clw.wx > 19 || p.x - Clw.wx < 14) return; if (Clw.appt && Clw.appt.x < p.x + 24) return; this.last = p.i; Clw.start('splash', { x: p.x }); });
  },
  step(x, hard) { let hit = 0; if (W0.wet > .2) this.each(x, x, (p, k) => { if (Math.abs(p.x - x) < p.r * k && k > .3) hit = 1; }); if (hit) { burst(x, F.GY + 8, hard ? 14 : 3, { v: hard ? 34 : 14, up: hard ? 22 : 8, c: ['#cfe8f8', '#8fbcd8', '#ffffff'], life: .5 }); Snd.splash(hard ? 1 : .25); } return hit; },
};

// ---------------------------------------------------------------- what he wears when it rains
const Wear = {
  kind: null,
  step() {
    if (W0.rain > .28 && !this.kind && !this.said) { this.said = 1; if (Clw.act !== 'walk') { this.said = 0; return; } this.kind = R0.w({ coat: 3, umbrella: 4, none: 4 }); this.k = R0.pick(['#d64a4a', '#f3c13f', '#4f8fd0', '#ff8fb4', '#5ab07a']); if (this.kind === 'none') { if (!Cfg.study && R0.ok(.4)) Bubbles.say(Clw, R0.pick(['i am water resistant. probably.', 'free shower.', 'it is only wet on the outside.'])); return; } Snd.pop(.8); burst(Clw.wx, F.GY - 8, 10, { v: 24, c: this.kind === 'coat' ? ['#8fcb84', '#ffffff'] : [this.k, '#ffffff'], g: 10 }); if (!Cfg.study && R0.ok(.3)) Bubbles.say(Clw, this.kind === 'coat' ? R0.pick(['ribbit.', 'frog mode.', 'waterproof edition.']) : R0.pick(['prepared. for once.', 'portable roof.', 'roof as a service.'])); }
    if (W0.rain < .06 && this.said && W0.wet < .75) { if (this.kind && this.kind !== 'none') Snd.pop(1.1); this.kind = null; this.said = 0; }
  },
  hat() { return this.kind === 'coat' ? 'frog' : Clw.hat; },
  dress(f, i, act) { if (this.kind === 'coat') this.coat(f, i); else if (this.kind === 'umbrella' && UMB.includes(act)) { const p = i.post; this.own = i; i.post = (g, q) => { p && p(g, q); this.umbrella(g, i); }; } },   // after he's drawn, before his hat goes on
  coat(f, i) { // a frog raincoat: green from the chin down, and yellow boots. his face stays his own
    const O = C('O'), o = C('o'), A = C('#6ab262'), B = C('#3f8048'), y0 = i.top + 6, y1 = i.y + i.h; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const k = y * f.w + x, c = f.px[k]; if (c !== O && c !== o) continue; if (y >= y1 + 1) f.px[k] = C(c === O ? '#f3c13f' : '#cf9a2e'); else if (y >= y0) f.px[k] = y === y0 ? C('#8fcb84') : c === O ? A : B; } if (!i.view.startsWith('b')) f.rect(i.hx - 1 + (i.view.startsWith('q') ? 2 : 0), y0 + 2, 1, 1, '#ffe25c');
  },
  umbrella(f, i) { if (!i.rh) return; const [hx, hy] = i.rh, wd = this.wide && i === this.own ? 21 : 14, top = Math.min(i.top - (Clw.hat ? hatH(Clw.hat) : 0) - 7, i.top - 13), cx = i.hx + 2 + (wd - 14), c = this.k, d = mixc(c, '#1c1a30', .28), l = mixc(c, '#ffffff', .3); f.line(hx - 1, hy + 1, cx + 3, top + 4, '#4b4658'); for (let y = 0; y < 7; y++) { const hw = Math.sqrt(1 - ((6.5 - y) / 7) ** 2) * wd; for (let x = fl(cx - hw); x < cx + hw; x++) { const s = fl((x - cx + wd) / 5.6); f.put(x, top + y, y === 6 && (x - cx + wd) % 6 > 3 ? null : s === 1 ? l : s % 2 ? c : d); } } f.rect(cx, top - 2, 1, 2, '#4b4658'); },
};
const UMB = ['walk', 'splash', 'poked', 'look', 'read', 'wave', 'amazed', 'glare', 'sniff', 'vista', 'pant', 'yawn'];

// ---------------------------------------------------------------- new things he does
const TISSUE = 'WWW.\nWwWW\n.WWw';
Object.assign(ACTS, {
  splash: { // straight into the middle of it
    dur: 1.9, speed(t) { return t < .16 ? 6 : t < .62 ? this.a.v || 30 : t < 1.4 ? 4 : 12; }, quiet: 1, enter(a) { a.v = Math.max(18, (a.x - this.wx - 1) / .46); },
    step(dt, t, a) { const p = clamp((t - .16) / .46); this.yo = p > 0 && p < 1 ? -Math.sin(Math.PI * p) * 13 : 0; if (t > .62 && !a.s) { a.s = 1; Puddle.step(this.wx, 1); burst(this.wx, F.GY + 7, 22, { v: 46, up: 34, w: 7, c: ['#cfe8f8', '#8fbcd8', '#ffffff', '#6fa4c8'], life: .8 }); } for (const [i, q] of [.92, 1.18].entries()) if (t > q && !a['k' + i]) { a['k' + i] = 1; Puddle.step(this.wx, 1); } },
    draw(f, t) { if (t < .16) return clawd(f, { view: 'qr', x: 39, w: 18, y: 58, h: 10, eyes: 'focus' }); if (t < .62) return clawd(f, { view: 'qr', eyes: 'happy', la: 'high', ra: 'high', legs: [1, 1, 1, 1] }); const s = fr(t, 130) % 2; return clawd(f, { eyes: 'happy', la: s ? 'high' : 'mid', ra: s ? 'mid' : 'high', legs: t < 1.4 ? (s ? [2, 0, 2, 0] : [0, 2, 0, 2]) : [0, 0, 0, 0], y: 56 + (s && t < 1.4 ? 1 : 0), h: 12 - (s && t < 1.4 ? 1 : 0) }); },
    end() { this.setMode('happy', 3); },
  },
  glare: { // he and the flower have a history
    dur: 6.5, step(dt, t, a) { if (t > 1.1 && !a.z) { a.z = 1; burst(this.wx + 12, F.GY - 2, 10, { v: 30, vx: 14, c: ['#ffe98a', '#ffffff'] }); Snd.sneeze(); } if (t > 4 && !a.s) { a.s = 1; if (a.say) Bubbles.say(this, a.say); } },
    draw(f, t) { if (t < 1.1) { const j = fl(t / .3), h = 12 + Math.min(2, j); return clawd(f, { view: 'qr', y: 68 - h, h, eyes: j < 2 ? 'blink' : 'closed', la: j > 1 ? 'high' : 'side' }); } if (t < 1.45) return clawd(f, { view: 'qr', x: 39, w: 18, y: 59, h: 9, eyes: 'squint' }); if (t < 2.4) return clawd(f, { view: 'qr', eyes: 'big' }); if (t < 4) return clawd(f, { view: 'qr', eyes: 'sad', y: 57, h: 11, la: 'low', ra: 'low' }); return clawd(f, { view: 'qr', eyes: blinkNow(t) ? 'blink' : 'focus', y: 57, h: 11, la: 'low', ra: 'low', x: 40 - fl((t - 4) * 1.5) % 2 }); },
  },
  sniff: { dur: 5, draw(f, t) { const p = t > .8 && t < 3 ? 1 : 0, i = clawd(f, { view: 'qr', x: 40 + p, eyes: p ? 'closed' : t > 3 ? 'happy' : 'normal', tilt: p, y: p ? 57 : 56, h: p ? 11 : 12 }); i.post = g => { if (t > 3) { const q = clamp((t - 3) / 1.8); item(g, 'heartS', i.hx + 3 + Math.sin(q * 7) * 2, i.top - 8 - q * 13); } }; return i; } },
  fit: { // rare: spring wins
    dur: 13.5, step(dt, t, a) { const T = [1, 2, 2.8, 3.4, 3.9]; T.forEach((q, i) => { if (t > q && !a['z' + i]) { a['z' + i] = 1; burst(this.wx + 12, F.GY - 2, 10 + i * 5, { v: 34 + i * 8, vx: 16, c: ['#ffe98a', '#ffffff'] }); Snd.sneeze(); W0.shake = .08 + i * .06; } }); const j = clamp((t - 3.9) / .55); this.yo = j > 0 && j < 1 ? -Math.sin(Math.PI * j) * 16 : 0; if (t > 4.45 && !a.b) { a.b = 1; Snd.thud(.6); W0.shake = .35; burst(this.wx, F.GY + 7, 18, { v: 26, up: 12, c: ['#9cc668', '#ffc9d9', '#ffe25c'] }); } if (t > 7.4 && !a.s) { a.s = 1; Bubbles.say(this, R0.pick(['i did not consent to this.', 'delete spring.', 'sudo rm -rf /pollen', 'who approved this season?', 'tell my commits i loved them.'])); } },
    draw(f, t, a) {
      const T = [1, 2, 2.8, 3.4, 3.9], n = T.filter(q => t > q).length, since = n ? t - T[n - 1] : 9, next = n < 5 ? T[n] - t : 9; if (t < 3.9) { if (since < .22) return clawd(f, { view: 'qr', x: 38 - n, w: 20, y: 59, h: 9, eyes: 'squint' }); const j = next < .6 ? 2 : 0; return clawd(f, { view: 'qr', x: 40 - n, y: 56 - j, h: 12 + j, eyes: j ? 'closed' : 'worried', la: j ? 'high' : 'side' }); }
      if (t < 4.45) return clawd(f, { eyes: 'squint', la: 'high', ra: 'high', legs: [1, 1, 1, 1] }); if (t < 11) return flat(f, t, g => { for (let k = 0; k < 4; k++) { const q = t * 3 + k * 1.57; item(g, 'sparkle', 46 + Math.cos(q) * 10, 46 + Math.sin(q) * 2.6, { map: { W: k % 2 ? 'r' : 'U', U: 'W' } }); } }, t > 9.5 ? 'blink' : 'x'); return clawd(f, { eyes: t < 12 ? 'blink' : 'worried', y: 57, h: 11, la: 'low', ra: 'low' });
    },
  },
  dandelion: { // makes a wish. regrets it, sometimes
    dur: 5.4, enter(a) { a.z = W0.world.seg(this.wx).st.pollen !== 'none' && R0.ok(.45); }, step(dt, t, a) { if (t > 1.7 && !a.p) { a.p = 1; Snd.gust(); for (let i = 0; i < 16; i++) W0.fx.push({ x: this.wx + 11, y: F.GY - 5, vx: R0.f(14, 48), vy: R0.f(-16, 2), g: -2, life: R0.f(1.4, 3.2), t: 0, c: '#ffffff', s: 1 }); } if (a.z && t > 3.5 && !a.s) { a.s = 1; Snd.sneeze(); burst(this.wx + 10, F.GY - 2, 8, { v: 26, vx: 12 }); } },
    draw(f, t, a) { const z = a.z && t > 3.1 ? (t < 3.5 ? 'closed' : t < 3.8 ? 'squint' : 'dot') : null, i = clawd(f, { view: 'qr', eyes: z || (t > 1.5 && t < 2.2 ? 'closed' : t > 2.2 ? 'happy' : 'normal'), ra: 'mid', y: t > 1.5 && t < 1.8 ? 57 : 56, h: t > 1.5 && t < 1.8 ? 11 : 12 }); i.post = g => { const [x, y] = i.rh; g.rect(x + 1, y - 3, 1, 6, '#6c994b'); if (t < 1.7) { g.rect(x, y - 6, 3, 3, '#ffffff'); g.put(x - 1, y - 5, 'w'); g.put(x + 3, y - 5, 'w'); g.put(x + 1, y - 7, 'w'); } else g.put(x + 1, y - 4, '#cdbfa8'); }; return i; },
  },
  vista: { // stands at the edge and just looks
    dur: 15, step(dt, t, a) { if (t > 6 && !a.s) { a.s = 1; if (a.say) Bubbles.say(this, a.say); } }, draw(f, t) { if (t < .5) return clawd(f, { view: 'qr' }); const b = fr(t, 900) % 2, i = clawd(f, { view: t < .9 || t > this.dur - .5 ? 'sr' : 'back', y: 56 + b, h: 12 - b, la: 'side', ra: 'side' }); i.post = g => { if (t > 9 && t < 12) { const q = (t - 9) / 3; item(g, 'heartS', i.hx - 1 + Math.sin(q * 6) * 2, i.top - 16 - q * 12); } }; return i; }, end() { this.setMode('happy', 5); },
  },
});
// flat on his back, legs in the air. post draws whatever circles above him
function flat(f, t, post, eyes = 'x') { const g = newCv(); clawd(g, { eyes, la: 'side', ra: 'side', legs: fr(t, 200) % 2 ? [0, 1, 0, 1] : [1, 0, 1, 0] }); for (let y = 0; y < 15; y++) for (let x = 0; x < 96; x++) { const c = g.px[(56 + y) * 96 + x]; if (c) f.put(x, 70 - y, c); } return { x: 40, w: 16, y: 58, h: 12, hx: 48, top: 56, view: 'front', noHat: 1, noSnow: 1, post: h => { if (Clw.hat) h.blit(hatSprite(Clw.hat), 58, 47); post && post(h); } }; }
Object.assign(CONTEXT, { splash: ['Splashing', 'Splashed', 'drops', 46], glare: ['Holding a grudge', 'Held a grudge', 'pollen grains', 210], fit: ['Losing to a flower', 'Lost to a flower', 'pollen grains', 400], vista: ['Taking it in', 'Took it in', 'deep breaths', .3], dandelion: ['Making a wish', 'Made a wish', 'wish', () => 1] });

// a sneeze that doesn't even slow him down. n times in a row
const Achoo = {
  go(n = 1) { Clw.snz = { t: 0, n }; },
  step(dt) { if (Clw.tissue > 0) Clw.tissue -= dt; const z = Clw.snz; if (!z) return; if (Clw.act !== 'walk') { Clw.snz = null; return; } z.t += dt; if (z.t > .6 && !z.b) { z.b = 1; Snd.sneeze(); burst(Clw.wx + 13, F.GY - 2, 10, { v: 34, vx: 24, c: isSpring() ? ['#ffe98a', '#ffffff'] : ['#cfe8ff', '#ffffff'] }); } if (z.t > 1.15) { if (--z.n > 0) { z.t = 0; z.b = 0; } else Clw.snz = null; } },
  pose(f) { const p = Clw.snz.t, h = p < .3 ? 1 : p < .6 ? 2 : p < .85 ? -2 : 0; return walkPose(f, Clw.walked, { eyes: p < .6 ? 'closed' : p < .9 ? 'squint' : 'blink', y: 56 - h, h: 12 + h, la: p > .3 && p < .6 ? 'high' : 'side' }); },
  wipe(g, i) { const [x, y] = i.rh, up = mod(Clw.tissue, 1.2) < .6 ? 4 : 0; g.art(TISSUE, x - 2 - (up ? 3 : 0), y - 2 - up); },
};
// half a minute into a new season he notices that a santa hat is a bit much
let hatT = 0; function newSeason(dt) { if (Clw.act !== 'walk' || Clw.appt || Cfg.study || !Clw.hat || hatsNow().includes(Clw.hat) || Math.abs(W0.g - .5) < .1) { hatT = 0; return; } hatT += dt; if (hatT > (isSpring() && XMAS.includes(Clw.hat) ? 2 : 30)) { hatT = 0; Clw.start('hatswap'); } }
const springStep = dt => { newSeason(dt); Bow.step(dt); Crush.step(dt); Achoo.step(dt); Puddle.meet(); Wear.step(); Sun.step(dt); };   // once a frame, after he has moved

// ---------------------------------------------------------------- who is out and about
const nearTown = () => 'village market city ginger'.includes(BIOMES_AT());
Object.assign(EV, {
  pollen() { // depends on the world: some Clawds are fine, most are offended, a few suffer beautifully
    const lvl = W0.world.seg(Clw.wx).st.pollen; if (nearTown() && lvl !== 'none' && R0.ok(.5)) return EV.bless();
    const k = R0.w(lvl === 'none' ? { sniff: 1 } : lvl === 'drama' ? { achoo: 3, triple: 3, glare: 3, fit: 2.4 } : { achoo: 6, triple: 1, stop: 1.6, glare: 2.2 });
    if (k === 'achoo') Achoo.go(); else if (k === 'triple') Achoo.go(3); else if (k === 'stop') Clw.start('sneeze'); else if (k === 'fit') Clw.start('fit');
    else { const o = ahead('bigflower', 6, 24, 3.4); book(o.x - 17, () => Clw.start(k, { say: R0.ok(lvl === 'drama' ? .5 : .22) ? R0.pick(['i did not consent to this.', 'i know what you did.', 'we talked about this.', 'you are not even sorry.']) : 0 })); }
  },
  bless() { // he sneezes, somebody notices. all year round
    const a = critter(R0.ok(.25) ? 'kid' : 'villager', { by: 6, z: 3.4 }); a.talking = 1; Dir.chat = a; let s = 0, q = 0; const paper = R0.ok(.5); a.think = dt => {
      q += dt; const sx = a.x - W0.cam; if (!s) { if (sx < Math.min(F.W - 24, Clw.x + 84)) { s = 1; q = 0; a.vx = 6; if (Clw.act === 'walk') Achoo.go(R0.ok(.3) ? 2 : 1); } return; }
      if (s === 1 && q > 1.3) { s = 2; q = 0; Bubbles.say(a, paper ? R0.pick(['oh dear. here.', 'take one. take the pack.', 'tissue?']) : R0.pick(['bless you!', 'gesundheit.', 'bless you, little guy.', 'salud!'])); if (paper) W0.actors.push({ x: a.x - 4, y: F.GY - 6, z: 6, t: 0, x0: a.x - 4, step(d) { this.t += d; const p = clamp(this.t / .7); this.x = lerp(this.x0, Clw.wx + 8, p); this.y = F.GY - 8 - Math.sin(Math.PI * p) * 14; if (p >= 1) { this.dead = 1; Clw.tissue = 4.5; Snd.pop(1.3); } }, draw(o, x) { F.blit(TISS, x, fl(this.y) + 4, 0); } }); }
      else if (s === 2 && q > 1.9) { s = 3; q = 0; Bubbles.say(Clw, paper ? R0.pick(['thank you.', 'you saved a life.', isSpring() ? 'thx. i am 40% pollen.' : 'thx. my nose is read-only.']) : R0.pick(['thx!', 'thank you, tall one.', isSpring() ? 'it was the flowers.' : 'it was a snowflake. personally.'])); } else if (s === 3 && q > 1.4) { s = 4; a.vx = 0; Dir.chat = null; }
    };
  },
  dandelion() { Clw.start('dandelion'); },
  butterflies() { const n = R0.i(2, 4), cs = R0.shuffle(['#ff9a4e', '#ffe25c', '#8fb4ff', '#ffffff', '#ff8fb4']), land = R0.ok(.35); for (let i = 0; i < n; i++) { const c = cs[i], a = { x: W0.cam + F.W + 8 + i * 12, y: F.GY - 18, z: 6.2, t: R0.f(0, 5), st: 0, step(dt) { this.t += dt; const hx = W0.cam + Clw.hd[0] + 2, hy = Clw.hd[1] - 1; if (i === 0 && land && !this.st && Math.abs(this.x - hx) < 22 && Clw.act === 'walk') { this.st = 1; this.l = 0; } if (this.st === 1) { this.l += dt; this.x += (hx - this.x) * Math.min(1, dt * 4); this.y += (hy - this.y) * Math.min(1, dt * 4); if (this.l > 9 || Clw.act !== 'walk') this.st = 2; return; } this.x += dt * (Math.sin(this.t * 1.1) * 12 - 6 + (this.st ? 26 : 0)); this.y += dt * Math.cos(this.t * 2.3 + i) * 16; this.y = clamp(this.y, F.GY - 40, F.GY + 6); if (this.t > 40 || this.x - W0.cam > F.W + 60) this.dead = 1; }, draw(q, x) { const o = this.st === 1 && this.l > .8 ? fl(this.t * 2) % 2 : fl(this.t * 9) % 2, y = fl(this.y); F.put(x, y, '#3a2a26', 1); F.put(x, y + 1, '#3a2a26', 1); for (const d of [-1, 1]) { F.put(x + d, y - (o ? 1 : 0), c, 1); F.put(x + d, y, c, 1); if (o) { F.put(x + d * 2, y - 1, c, 1); F.put(x + d * 2, y, mixc(c, '#5a3a4a', .3), 1); } F.put(x + d, y + 1, mixc(c, '#5a3a4a', .2), 1); } } }; W0.actors.push(a); } },
  hedgehog() { const a = animal('hedgehog', { vx: -6, by: 4, rate: 6 }); let s = 0; a.think = () => { const d = a.x - Clw.wx; if (!s && d < 30) { s = 1; a.vx = 0; a.pose = 'hedgehogBall'; if (free() && R0.ok(.3)) later(1.5, () => free() && Bubbles.say(Clw, R0.pick(['a ball with opinions.', 'do not hug. noted.', 'hello, tiny sir.']))); } else if (s === 1 && d < -34) { s = 2; a.pose = null; a.vx = 7; } }; },
  frogs() { const n = R0.i(1, 3); for (let i = 0; i < n; i++) { const a = critter('frog', { x: W0.cam + F.W + 20 + i * 22, by: R0.pick([4, 12]), hop: 2.2, leap: 8 }); a.z = a.by > 9 ? 6 : 3.6; let q = R0.f(.4, 1.6), go = 0; a.think = dt => { q -= dt; if (q < 0) { go = !go; q = go ? .9 : R0.f(1, 2.6); a.vx = go ? -20 : 0; a.t = 0; if (!go && R0.ok(.12) && free()) Bubbles.say(a, 'ribbit.'); } }; } },
  snail() { // overtakes nobody
    const a = animal('snail', { vx: R0.ok(.5) ? 1.4 : -1.4, rate: 1.2 }); let s = 0; a.think = () => { if (!s && a.x - Clw.wx < 26) { s = 1; if (free() && R0.ok(.6)) { Bubbles.say(a, R0.pick(['...on your left.', 'no rush.', 'i left in 2019.', 'indexing...', 'brb.'])); later(2.2, () => free() && Bubbles.say(Clw, R0.pick(['take your time.', 'respect.', 'same pace as my build.']))); } } }; },
  ducks() { const n = R0.i(3, 5), d = R0.ok(.5) ? 1 : -1; for (let i = 0; i <= n; i++) { const m = i === 0; W0.actors.push({ kind: m ? 'mum' : 'duckling', x: d > 0 ? W0.cam - 16 - i * 9 : W0.cam + F.W + 16 + i * 9, by: -5, z: -2, t: i * .6, step(dt) { this.t += dt; this.x += (d > 0 ? 27 : -4) * dt; if (this.t > 46 + i || (d > 0 && this.x - W0.cam > F.W + 40)) this.dead = 1; }, draw(q, x) { if (W0.world.val(this.x, 'lake', 260) < .55) return; const y = F.GY - 6 + rnd(Math.sin(this.t * 1.6) * .6); F.blit(CR[this.kind][0], x, y, 1, { flip: d < 0 }); F.rect(x - (m ? 5 : 2), y, m ? 10 : 5, 1, mixc(W0.P.mid, '#ffffff', .4), 5); } }); } },
  owl() { const o = near(['oak', 'sign', 'pine', 'birch', 'tree', 'giant'], 90, 500), y = o ? Math.min(o.s.h * (o.kind === 'sign' ? 1 : .42), 26) : 0; if (!o) return; const a = critter('owl', { x: o.x, by: 0, z: 2.8 }); a.by = -fl(y) + (o.by || 2) + (o.kind === 'sign' ? 2 : 0); a.noShadow = 1; let s = 0; a.think = () => { a.face = a.x > Clw.wx ? -1 : 1; if (!s && a.x - Clw.wx < 44) { s = 1; if (free() && R0.ok(.5)) Bubbles.say(a, R0.pick(['who?', 'whom.', 'hoo.'])); } }; },
  manul() { // the grumpiest cat on earth. do not perceive him
    const a = animal('manul', { vx: 0, face: -1 }); let s = 0; a.think = () => { const d = a.x - Clw.wx; a.face = d > 0 ? -1 : 1; if (!s && d < 42) { s = 1; if (free()) { Clw.setMode('look', 4); if (R0.ok(.6)) Bubbles.say(a, R0.pick(['no.', '...', 'you saw nothing.', 'keep walking.', 'i am not fat. i am insulated.'])); if (R0.ok(.4)) later(2.6, () => free() && Bubbles.say(Clw, R0.pick(['yes, sir.', 'so round. so angry.', 'understood.']))); } } }; },
  pigeons() { const n = R0.i(4, 7), x0 = W0.cam + F.W + 26; let up = 0; for (let i = 0; i < n; i++) { const a = critter('pigeon', { x: x0 + i * 8 + R0.f(0, 5), by: R0.i(3, 12), face: R0.ok(.5) ? 1 : -1, vx: 0, rate: 7 }); a.z = a.by > 8 ? 6 : 3.6; let q = R0.f(.3, 1.5); a.think = dt => { if (!up && a.x - Clw.wx < 24) { up = 1; Snd.chirp(); } if (up) { a.fly = (a.fly || 0) + dt; a.noShadow = 1; a.vx = 30 + i * 4; a.by -= dt * (24 + i * 3); a.pose = null; if (a.by < -F.GY) a.dead = 1; return; } q -= dt; if (q < 0) { q = R0.f(.4, 1.8); a.peck = R0.ok(.5); a.vx = R0.ok(.3) ? R0.f(-6, 6) : 0; } a.pose = a.peck ? 'pigeonPeck' : null; }; const d0 = a.draw; a.draw = function (o, x, y) { if (this.fly) F.blit(CR.pigeonFly[fl(this.t * 10) % 2], x, y, 1); else d0.call(this, o, x, y); }; } },
  sunset() { const k = Crush.kind(), her = R0.ok(k === 'love' ? .4 : k === 'shy' ? .12 : 0), x = her ? spot(fl(W0.cam + F.W + 40), 16) - 21 : Clw.wx + 30; if (her) herSunset(x + 21); book(x, () => Clw.start('vista', { dur: R0.f(15, 21), say: !her && R0.ok(.5) ? R0.pick(['wow.', '10/10. no notes.', 'someone rendered this just for us.', 'ok. worth the walk.', 'you should look too.', 'no bugs out here.']) : 0 })); },
});
const TISS = sprOf(TISSUE);
{ // lambs in spring, and once in a very long while a pink one
  EV.sheep = function () { const n = R0.i(4, 6), odd = R0.ok(.5) ? R0.i(0, n - 1) : -1, pink = R0.ok(.025) ? R0.i(0, n - 1) : -1; for (let i = 0; i < n; i++) { const lamb = isSpring() && i > 0 && i !== pink && R0.ok(.45), a = critter(i === pink ? 'pinksheep' : lamb ? 'lamb' : i === odd ? 'blacksheep' : 'sheep', { x: W0.cam + F.W + 24 + i * 44, vx: -17, hop: lamb ? 3.4 : 2.4, by: 4, z: 3.6, t: i * .3 }); let s = 0; a.think = () => { if (!s && a.x < Clw.wx + 6) { s = 1; if (!free()) return; if (i === pink) { Snd.chime(1.2); Clw.setMode('look', 4); Bubbles.say(Clw, R0.pick(['...pink?', 'is that... never mind.', '0.164%. i counted.'])); return; } Bubbles.say(Clw, i + '...'); if (i === n - 1) later(1.6, () => free() && Clw.start('yawn')); } }; } };
  EV.pinksheep = function () { const a = critter('pinksheep', { vx: -12, hop: 2, by: 4, z: 3.6 }); let s = 0; a.think = () => { if (!s && a.x < Clw.wx + 26) { s = 1; if (free()) { Snd.chime(1.2); Clw.setMode('look', 5); Bubbles.say(Clw, '...pink?'); } } }; };
}
Object.assign(HEIGHT, { hedgehog: 7, frog: 6, lamb: 8, snail: 6, manul: 10, pigeon: 6, pinksheep: 10, owl: 9 }); Object.assign(PITCH, { hedgehog: 1.5, frog: .8, snail: .6, manul: .42, lamb: 1.4 });
Object.assign(GAP, { pollen: 5, dandelion: 14, butterflies: 7, hedgehog: 12, frogs: 9, snail: 20, ducks: 9, owl: 14, manul: 32, pigeons: 8, sunset: 20, pinksheep: 600 });

// which things belong to which season. everything not named here happens all year. (Dir.go asks for both)
const WINTERY = new Set(['flake', 'shiver', 'snowman', 'skate', 'slip', 'dump', 'treestar', 'sleigh', 'snowball', 'snowfox', 'seal', 'parade']), SPRINGY = new Set(['pollen', 'dandelion', 'butterflies', 'hedgehog', 'frogs', 'snail', 'ducks']);
const HOTTEST = new Set(), MILD = new Set(['pollen', 'dandelion', 'present', 'sparkler']);   // only in summer (heat.js), and not in summer
const fitsSeason = (k, id = Season.id()) => !(id === 'winter' ? SPRINGY.has(k) || HOTTEST.has(k) : WINTERY.has(k) || (id === 'summer' ? MILD : HOTTEST).has(k));
const inSeason = o => { const id = Season.id(), q = {}; for (const k in o) if (fitsSeason(k, id)) q[k] = o[k]; return q; };
// the small things of spring and of the new places, on top of the usual ones
function springSmall(b, n) { const IN = q => q.includes(b), dry = W0.rain < .1; return { pollen: dry && !n ? { none: 1, some: 6, drama: 9 }[W0.world.seg(Clw.wx).st.pollen] : 0, dandelion: dry && IN('meadow village birch hike') ? 1 : 0, butterflies: dry && !n && b !== 'city' ? 1.8 : 0, hedgehog: IN('forest birch meadow village') ? .9 : 0, frogs: IN('lake forest bamboo') || W0.wet > .4 ? 1.6 : 0, snail: W0.wet > .3 ? 1.4 : .4, ducks: b === 'lake' ? 2.4 : 0, owl: IN('forest birch') ? (n ? 1.2 : .4) : 0, manul: IN('pass hike') ? 1 : 0, pigeons: IN('city market') && !n ? 1.8 : 0, pinksheep: IN('meadow pass') ? .01 : 0, present: IN('village market city ginger') ? .7 : .12, sparkler: n ? (IN('village market city ginger') ? 1 : .1) : 0, forage: dry && !n && IN('meadow birch forest hike tulips') ? .9 : 0, fish: b === 'lake' && dry ? 2.6 : 0, heart: .1 }; }

// ---------------------------------------------------------------- small talk. winter lines stay in winter
for (const d of TALK) if (['snowman', 'santa'].includes(d.w) || /snow|winter|igloo|cold|holiday|new year|warm brick|did you see the weather|footprints/i.test(d.L.join(' '))) d.s = 'w';
TALK.push(...[
  { w: 'villager', b: 'ginger', L: ['please do not eat my house.', '>i was only linting it.'] }, { w: 'kid', b: 'ginger', L: ['i licked the lamp.', '>and?', 'it was just a lamp.'] }, { w: 'villager', b: 'ginger', L: ['we accept cookies here.', '>all of them, or only the necessary ones?'] }, { w: 'penguin', b: 'ginger', L: ['my doctor said less sugar.', '>you live in a cake.', 'it is mostly butter.'] },
  { w: 'villager', b: 'tulips', L: ['ten thousand tulips!', '>did you count from zero?'] }, { w: 'villager', b: 'tulips', L: ['the red ones are load-bearing.', '>please never touch prod.'] }, { w: 'villager', b: 'wisteria', L: ['it took a hundred years to grow this.', '>my build is at 98% too.'] }, { w: 'bunny', b: 'wisteria', L: ['is this a tunnel?', '>an ssh tunnel.', 'smells nice for ssh.'] },
  { w: 'hedgehog', L: ['hug?', '>i have seen the documentation.', 'nobody reads the documentation...'] }, { w: 'hedgehog', L: ['i slept through winter.', '>all of it?', 'you people have WINTER on purpose?'] },
  { w: 'frog', L: ['it is wednesday.', '>is it?', 'for me it always is.'] }, { w: 'frog', L: ['ribbit.', '>is that a yes?', 'it is a subscription.'] },
  { w: 'snail', L: ['do you know where the road ends?', '>it does not.', '...i should have left earlier.'] }, { w: 'snail', L: ['i carry my home directory with me.', '>is it backed up?', 'it is SLOW is what it is.'] },
  { w: 'manul', b: 'hike', L: ['no.', '>i did not ask anything.', 'and yet. no.'] }, { w: 'manul', b: 'pass', L: ['stop perceiving me.', '>sorry. garbage collecting.'] },
  { w: 'pigeon', b: 'city', L: ['got any crumbs?', '>only breadcrumbs.', 'navigation or edible?'] }, { w: 'pigeon', b: 'city', L: ['i am a government drone.', '>really?', 'coo.'] },
  { w: 'villager', b: 'city', L: ['excuse me, i am in a hurry!', '>i am in a road.'] }, { w: 'villager', b: 'city', L: ['do you live here?', '>i am stateless.', 'aren\'t we all.'] }, { w: 'villager', b: 'city', L: ['have you tried the nap cafe?', '>is it good?', 'nobody has stayed awake to say.'] },
  { w: 'villager', L: ['lovely weather!', '>it is trying to kill me. with flowers.'] }, { w: 'villager', L: ['i planted a tree.', '>binary or red-black?', '...apple.'] }, { w: 'villager', L: ['the snowman is gone!', '>he got garbage collected.', 'that is... oddly comforting.'] },
  { w: 'kid', L: ['do you want my worm?', '>is it a computer worm?', 'his name is kevin.'] }, { w: 'kid', L: ['if i dig a hole will i find treasure?', '>you will find a hole.', 'WORTH IT!'] }, { w: 'kid', L: ['are you allowed to jump in puddles?', '>i am CONTRACTUALLY OBLIGED to.'] },
  { w: 'penguin', L: ['it is 18 degrees. i am overheating.', '>have you tried a fan?', 'i AM a fan. of Arch. btw.'] }, { w: 'penguin', L: ['spring is just winter with better drivers.', '>...fair.'] }, { w: 'penguin', L: ['i compiled my own flower.', '>does it smell?', 'it needs a plugin for that.'] },
  { w: 'linus', L: ['who merged spring without a review?', '>it looked fine in staging.'] }, { w: 'rms', L: ['are these flowers free?', '>as in beer or as in bees?', '...i like you.'] },
  { w: 'fox', L: ['i hid something here in winter.', '>what was it?', 'if i knew that, it would not be hidden.'] }, { w: 'bunny', L: ['remember when there were 10 of us?', '>in binary, yes.', 'we moved to hexadecimal.'] }, { w: 'duck', L: ['quack.', '>...wait. why DOES it work?', 'quack.'] }, { w: 'cat', L: ['i brought you a bug.', '>thank you?', 'it is reproducible.'] }, { w: 'owl', L: ['you are up late.', '>daylight saving.', 'you cannot save daylight. i tried.'], n: 1 },
].map(d => ({ ...d, s: 's' })));
Object.assign(HEIGHT, { doe: 11 }); TIPS.all.push('open a window. the real one', 'the seasons follow your calendar. or ask for one in the settings'); TIPS.spring.push('every third puddle is legally his');
