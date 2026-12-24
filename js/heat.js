'use strict';
/* heat: what he does in summer. it depends on the world: st.sun is love, mixed or goblin (one Clawd in four hisses at the sun).
   swim rings, a whole tub of ice cream, digging himself in like the crab he is. it adds to ACTS, EV, TALK and friends, so it comes last */
const Sun = {
  mood() { return Dev.sun || W0.world.seg(Clw.wx).st.sun; },
  up() { return W0.P.night < .12 && W0.over < .55 && Sky.pos && Sky.pos.sun; },   // is it out there, being bright?
  step(dt) { Shore.step(dt); Swim.step(dt); if (Wear.sun && (Wear.sun -= dt) <= 0) { Wear.sun = 0; if (Wear.kind === 'umbrella' && !Wear.said) { Wear.kind = null; Snd.pop(1.1); } } },
};
const litC = c => { const a = W0.P.a, q = C(c); return packA([(q & 255) * a[0], (q >> 8 & 255) * a[1], (q >> 16 & 255) * a[2]]); };   // for sand and water drawn together with him: he is never tinted, they are

// ---------------------------------------------------------------- afloat. the road runs into the sea and he just keeps going
const RINGS = {
  donut: (u, r) => { const drip = 3 + (Math.sin(u * 5.2) + Math.sin(u * 2.3 + 1)) * .9; return r < drip ? (r === 0 ? '#ffc4dc' : h01(fl(u * 3 + 20), r, 5) < .2 ? ['#ffffff', '#ffe25c', '#8fd0e8', '#b8f0a0'][fl(h01(fl(u * 3 + 20), r, 6) * 4)] : '#f290bc') : r > 5 ? '#b07a44' : '#e0ac68'; },
  melon: (u, r) => r < 3 ? (r === 1 && mod(fl(u + 40), 5) === 0 ? '#2a2030' : r === 0 ? '#ff8a90' : '#ee5462') : r === 3 ? '#f4fbe8' : mod(fl(u + 40), 5) < 2 ? '#3f7d3e' : '#7cc05a',
  classic: (u, r) => { const c = mod(fl(u + 41), 14) < 6; return r > 5 ? (c ? '#a83038' : '#c4c0d0') : c ? '#e0484e' : '#ffffff'; },
  duck: (u, r) => r === 0 ? '#fff0a0' : r > 5 ? '#dca02c' : '#ffd23e', flamingo: (u, r) => r === 0 ? '#ffc8dc' : r > 5 ? '#d8608c' : '#f78fb4', tux: (u, r) => Math.abs(u) < 7 && r > 1 ? (r > 5 ? '#c8c4d4' : '#ffffff') : r === 0 ? '#5a5870' : '#2a2838', shark: (u, r) => r > 3 ? (r > 5 ? '#b8c4d4' : '#e8f0f6') : r === 0 ? '#a8bcd0' : '#7890a8',
};
const RING_HEAD = { // the animal ones look where they're going. drawn at his right side, in front of the ring
  duck: ['...yyyy..', '..yUUUUY.', '..UUUKUFF', '..UUUUUFF', '..YUUUUY.', '...UUUY..', '...UUUY..', '..UUUUY..'], flamingo: ['...ppp...', '..pZZZZ..', '..ZZZKZW.', '..Zh.ZZWX', '..Zh...XX', '..ZZh....', '...ZZh...', '....ZZh..', '....ZZh..', '...ZZZh..', '..ZZZh...', '..ZZh....'], tux: ['...kkkk..', '..kkkkkk.', '..kkWkWk.', '..kkKFKFF', '..kkWFFFF', '..kkWWWk.', '..kkWWWk.'], shark: ['....11...', '...1112..', '..11112..', '.111112..', '.1111122.'],
};
const RING_MAP = { duck: { y: '#fff0a0', U: '#ffd23e', Y: '#dca02c' }, flamingo: { p: '#ffc8dc', Z: '#f78fb4', h: '#d8608c' }, tux: { k: '#2a2838' }, shark: { 1: '#7890a8', 2: '#5a7088' } };
const Swim = {
  ring: null, k: 0, last: '', dip: 0, stroke: 0,
  // how far he has sunk in, 0 to 5 pixels. only where the sea bed really drops away: a wave over his toes doesn't count
  depth() { if (Shore.deep(Clw.wx) < .03) return 0; return clamp((Shore.edge(Clw.wx) - 10) / 20) * 5; },
  on() { return this.dip > 2; },
  step(dt) {
    const w = W0.world, near = w.val(Clw.wx + 34, 'deep', 170) > .04 || w.val(Clw.wx, 'deep', 170) > .04; this.dip += clamp(this.depth() - this.dip, -dt * 5, dt * 5); if (Math.abs(this.dip) < .02) this.dip = 0;
    if (near && !this.ring) { if (Clw.act === 'ride') return; const L = Object.keys(RINGS).filter(q => q !== this.last); this.ring = this.last = this.want || R0.pick(L); this.want = null; this.k = 0; Snd.pop(.6); burst(Clw.wx, F.GY - 2, 12, { v: 28, c: ['#ffffff', RINGS[this.ring](2, 2)], g: 10 }); if (free() && R0.ok(.7)) Bubbles.say(Clw, Poke.fresh(Sun.mood() === 'goblin' ? SEA.goblin : [...SEA.in, ...(SEA[this.ring] || [])])); }
    if (!near && this.ring && this.dip < .2) { this.ring = null; Snd.pop(1.2); burst(Clw.wx, F.GY + 4, 10, { v: 22, up: 8, c: ['#cfe8f8', '#ffffff'], life: .6 }); }
    if (this.on() && W0.speed > 2 && Clw.act !== 'drift') { const k = fl(W0.t * 1.15); if (k !== this.stroke) { this.stroke = k; Snd.splash(.1); burst(Clw.wx + (k % 2 ? 11 : -11), F.GY + 5, 2, { v: 9, up: 8, c: ['#cfe8f8', '#ffffff'], life: .4 }); } }
  },
  // the ring goes on after his hat. front half over him, back half behind, animal heads at the bow
  wear(f, i) {
    if (!this.ring) return; const c = RINGS[this.ring], cx = fl(i.hx), y0 = i.y + 5, put = (x, y, q, behind) => { x = fl(x); y = fl(y); if (behind && f.get(x, y)) return; f.put(x, y, q); };
    for (let x = -12; x < 12; x++) for (let r = 0; r < 3; r++) if (Math.abs(x) > 6 + r) put(cx + x, y0 - 2 + r + (Math.abs(x) > 10 ? 1 : 0), mixc(C(c(x, r)), '#1c1a30', .2), 1);
    for (let r = 0; r < 7; r++) { const hw = [12, 14, 15, 15, 15, 14, 12][r]; for (let x = -hw; x < hw; x++) put(cx + x, y0 + r, c(x, r)); }
    const a = RING_HEAD[this.ring]; if (a) f.art(a, cx + 11, y0 + 3 - a.length, { map: RING_MAP[this.ring] }); if (this.ring === 'duck' || this.ring === 'flamingo') f.rect(cx - 16, y0 - 1, 4, 3, c(0, 2)); if (this.ring === 'shark') f.rect(cx - 17, y0 - 3, 3, 5, '#7890a8');
  },
  // everything under the waterline is gone, and the water closes around him
  sink(f, i) { const d = rnd(this.dip); if (d < 1) return; const y = 71 - d; f.rect(0, y, 96, 80 - y, null); },
  foam(x, y) { const d = rnd(this.dip); if (d < 2) return; const c = Shore.colours(), t = W0.t, w = this.ring ? 16 : 10; for (let i = -w; i <= w; i++) if (h01(i + fl(t * 3), 3) < .5) F.put(x + i, y - (Math.abs(i) > w - 3 ? 1 : 0), c.foam, 5); for (let k = 1; k < 3; k++) { const p = mod(t * .5 + k / 2, 1); for (const s of [-1, 1]) for (let q = 0; q < 4; q++) F.put(x + s * (w + p * 9) - s * q, y + 1 + p * 3, mixc(c.foam, c.mid, p), 5); } },
  bob() { return this.on() ? Math.sin(W0.t * 1.7) * .9 : 0; },
};
const SEA = {
  in: ['road.txt: end of file. swimming.', 'the map said straight ahead.', 'ring: inflated. ego: also.', 'i float. it is my best feature.', 'O(log n) swimming.', 'ok. boat mode.', 'who put a sea here?', 'my legs are off duty.'], goblin: ['water: approved. sun: still denied.', 'finally. cooling.', 'i live in the sea now. good.', 'wet goblin. happy goblin.'],
  donut: ['i am not allowed to eat it. i asked.', 'donut worry.'], flamingo: ['his name is Philippe.', 'majestic. both of us.'], duck: ['he debugs. i float.'], tux: ['this ring runs Linux.', 'i use Tux, btw.'], shark: ['da dum. da dum.'], melon: ['pool-ready fruit.'], classic: ['a classic.'],
};

// ---------------------------------------------------------------- he's a crab, after all. s = how deep he sits in the sand
function sunk(f, s, o, sand) {
  const i = clawd(f, { ...o, y: 56 + s, h: 12, x: o.x ?? 40 }), p0 = i.post; i.noSnow = 1; i.post = g => { p0 && p0(g, i); g.rect(0, 71, 96, 9, null); const k = clamp(s / 9); if (k < .1) return; const c = SAND.map(litC); for (let x = -17; x <= 17; x++) { const h = (1 - (x / 17.5) ** 2) * 2.4 * k + (Math.abs(x) > 8 ? h01(x, 8) * 2 * k * (1 - (x / 18) ** 2) : 0); for (let y = 0; y <= h + 1; y++) g.put(48 + x, 71 + 1 - y, c[y > h ? 0 : x > 7 ? 2 : 1]); } }; return i;
}
const BURY = { in: 2.6, out: 1.5 };
// the same dance for both of them: dig, sit, look around, pop out
function buryPose(f, t, left, o = {}) {
  const S = 9; if (t < BURY.in) { const p = clamp((t - .5) / (BURY.in - .5)), w = t > .4 ? (fr(t, 70) % 2 ? 1 : -1) : 0; return sunk(f, fl(S * p), { ...o, x: 40 + w, eyes: t < .4 ? 'focus' : 'squint', la: fr(t, 140) % 2 ? 'low' : 'mid', ra: fr(t, 140) % 2 ? 'mid' : 'low' }); }
  if (left < BURY.out) { const q = BURY.out - left; if (q < .5) return sunk(f, S - (fr(q, 90) % 2), { ...o, eyes: 'focus' }); return sunk(f, Math.max(0, rnd(S * (1 - (q - .5) / .22))), { ...o, eyes: 'happy', la: 'high', ra: 'high' }); }
  const c = mod(t, 9), look = c < 2.4 ? 0 : c < 3.8 ? -1 : c < 5.4 ? 1 : 0; return sunk(f, S, { ...o, eyes: o.eyes || (blinkNow(t) ? 'blink' : c > 6.6 ? 'closed' : 'normal'), look, la: 'none', ra: 'none' });
}
// [light, dark, crumbs, the tub itself]
const FLAVOURS = [['#ffb0c8', '#f07fa4', '#c23a5a', '#4f7fc0'], ['#ffeeb0', '#f0cf78', '#8a5a34', '#d64a5a'], ['#aef0d0', '#74cfa4', '#4a2c24', '#7a4a8a'], ['#a87458', '#7d4e3a', '#ffe9c4', '#e8963a'], ['#d8b8ff', '#ab84e0', '#ffe25c', '#3f9a7a'], ['#a8dcff', '#70b4ec', '#ff6fa0', '#e2648a']];
// a proper tub. n = how much is left, 1 to 0
function tubArt(g, x, y, fl0, n) {
  const [a, b, c, t] = fl0, d = mixc(t, '#1c1a30', .28), l = mixc(t, '#ffffff', .3); for (let j = 0; j < 12; j++) { const hw = 8 - fl(j * .2); for (let i = -hw; i < hw; i++) g.put(x + i, y + j, j > 10 ? d : i > hw - 4 ? d : i < 2 - hw ? l : t); }
  g.rect(x - 5, y + 3, 9, 6, '#fff6ea'); g.rect(x - 3, y + 4, 5, 2, a); g.rect(x - 2, y + 6, 3, 1, '#c98650'); g.put(x - 1, y + 7, '#c98650'); g.rect(x - 9, y - 1, 18, 2, '#ffffff'); g.rect(x + 5, y - 1, 4, 2, '#d3cfe0');
  if (n > .02) { const h = Math.ceil(n * 6); for (let j = 0; j < h; j++) { const hw = Math.sqrt(1 - (j / (h + .5)) ** 2) * 7.6; for (let i = -hw; i < hw; i++) g.put(x + i, y - 2 - j, h01(fl(i) + 9, j, 3) < .1 ? c : i + j * .6 < 1 ? a : b); } } else g.rect(x - 7, y - 1, 14, 1, d);
}
const SPOON = (g, x0, y0, x1, y1, c) => { g.line(x0, y0, x1, y1, '#8f94b0'); g.rect(x1 - 1, y1 - 1, 3, 2, c || '#c3c8da'); if (c) { g.rect(x1 - 1, y1 - 2, 3, 2, c); g.put(x1, y1 - 3, c); } };

Object.assign(ACTS, {
  tub: { // the whole thing. alone. (or with two spoons)
    dur: 26, enter(a) { a.f = a.f || R0.pick(FLAVOURS); a.n = 0; a.of = 7; this.dur = 1.2 + a.of * 2.9 + 5; a.end = a.end || Poke.fresh([...TUB.end, ...(Sun.mood() === 'goblin' ? TUB.goblin : [])]); if (R0.ok(.5)) a.brr = 3 + R0.i(0, 2); Snd.pop(.7); },
    step(dt, t, a) { const k = fl((t - 1.2) / 2.9); if (k >= 0 && k < a.of && mod(t - 1.2, 2.9) > 1.5 && a.n <= k) { a.n = k + 1; Snd.pop(1.5 + k * .05); } const e = 1.2 + a.of * 2.9; if (t > e + 1.7 && !a.s) { a.s = 1; Bubbles.say(this, a.end); } if (t > 2.4 && !a.o) { a.o = 1; if (R0.ok(.5) && !a.who) Bubbles.say(this, Poke.fresh(TUB.start)); } },
    draw(f, t, a) {
      const e = 1.2 + a.of * 2.9, eat = t > 1.2 && t < e, c = eat ? mod(t - 1.2, 2.9) : 0, k = fl((t - 1.2) / 2.9), frost = eat && a.brr === k && c > 1.7, done = t >= e, q = t - e, up = c > .9 && c < 1.7, i = clawd(f, { view: done && q > 1.3 && q < 4 ? 'front' : 'qr', y: 58, legH: 1, x: 40 + (frost && fr(t, 60) % 2 ? 1 : 0), eyes: t < .6 ? 'big' : frost ? 'x' : done ? (q < 1.2 ? 'normal' : q < 4 ? 'sad' : 'blink') : c > 1.5 && c < 2.5 ? 'closed' : blinkNow(t) ? 'blink' : 'normal', lookv: eat && c < .9 ? 1 : done && q < 1.3 ? 1 : 0, ra: up ? 'high' : 'mid', la: frost ? 'high' : 'side' });
      i.post = g => { const n = clamp(1 - a.n / a.of), tx = 67, ty = 60; tubArt(g, tx, ty, a.f, n); g.rect(56, 64, 4, 3, 'O'); g.rect(56, 66, 4, 1, 'o'); if (!eat && !(done && q < .8)) { if (t < 1.2) SPOON(g, tx + 2, ty - 6, tx + 4, ty - 11); return; } const inTub = c < .5 || done, S = inTub ? [58, 60, 64, 58 + (c > .25 ? 1 : 0)] : c < .9 ? [58, 58, lerp(64, 59, (c - .5) / .4), lerp(57, 55, (c - .5) / .4)] : c < 1.55 ? [59, 60, 57, 62] : [59, 61, 62, 57]; SPOON(g, S[0], S[1], S[2], S[3], !inTub && c < 1.5 ? a.f[0] : null); }; return i;
    }, end() { this.setMode('happy', 4); },
  },
  bury: { // three wiggles and he's gone, up to the eyes
    dur: 26, step(dt, t, a) {
      const left = this.dur - t; this.shadow = t < 1 || left < .4 ? 1 : 0; const j = BURY.out - left - .72; this.yo = j > 0 && j < .5 ? -Math.sin(Math.PI * j / .5) * 9 : 0;
      if (t > .4 && t < BURY.in && (a.q = (a.q || 0) - dt) <= 0) { a.q = .13; Snd.dig(); for (const s of [-1, 1]) burst(this.wx + s * 9, F.GY + 8, 3, { v: 20, vx: s * 12, up: 16, c: SAND.slice(0, 4).map(litC), life: .6 }); }
      if (left < BURY.out - .5 && !a.p) { a.p = 1; Snd.pop(.6); burst(this.wx, F.GY + 6, 24, { v: 36, up: 30, w: 9, c: SAND.slice(0, 4).map(litC), life: .8 }); }
      if (t > 5 && !a.s) { a.s = 1; if (a.say !== 0) Bubbles.say(this, a.say || Poke.fresh([...DIG.say, ...(Sun.mood() === 'goblin' ? DIG.goblin : [])])); }
      if (t > 8 && !a.c) { a.c = 1; if (!a.who && this.dur > 20 && R0.ok(.6)) cousin(); }
    },
    draw(f, t) { return buryPose(f, t, this.dur - t); }, end() { this.setMode('happy', 4); },
  },
  castle: { // bucket, pat, pat, flag
    dur: 12.5, enter(a) { a.o = W0.world.make('sandcastle', R0, this.wx + 27); a.o.by = 5; a.o.z = 4.2; const o = a.o; W0.actors.push(a.g = { x: o.x, by: 5, z: 4.2, p: 0, step() { if (Clw.act !== 'castle') this.dead = 1; }, draw(q, x, y) { if (q.p > 0) F.blit(o.s, x, y + rnd((1 - q.p) * o.s.h), 1, { maxY: y }); } }); },
    step(dt, t, a) { const k = [1.6, 2.9, 4.2, 5.5, 6.8, 8.1].filter(q => t > q).length; if (k !== a.k) { a.k = k; if (k) { a.g.p = k / 6; Snd.thud(.22); Snd.dig(); burst(a.o.x, F.GY + 3, 6, { v: 14, up: 8, w: 8, c: SAND.slice(0, 3).map(litC), life: .5 }); } } if (t > 9 && !a.d) { a.d = 1; a.g.dead = 1; W0.extras.push(a.o); Snd.chime(); if (R0.ok(.7)) Bubbles.say(this, Poke.fresh(['a sandbox. finally.', 'castle v1.0. no known bugs.', 'it has a moat. in the roadmap.', 'waterproof? define waterproof.', 'i am the king of the beach. and the plumber.', 'four towers. zero doors that open.'])); } },
    draw(f, t, a) { if (t > 9) { const s = fr(t, 180) % 2; this.yo = s ? -2 : 0; return clawd(f, { view: 'qr', eyes: 'happy', la: s ? 'up' : 'high', legs: s ? [1, 1, 1, 1] : [0, 0, 0, 0] }); } const c = mod(t - .3, 1.3), up = c < .75, i = clawd(f, { view: 'qr', y: up ? 56 : 58, h: up ? 12 : 10, eyes: up ? 'normal' : 'focus', ra: up ? 'high' : 'low', lookv: up ? 0 : 1 }); i.post = g => { const [x, y] = i.rh, X = fl(x) + 1, Y = fl(y) - (up ? 5 : 1); g.rect(X, Y, 7, 6, '#e2546a'); g.rect(X, Y, 7, 1, '#ff9aa8'); g.rect(X + 5, Y, 2, 6, '#b83c5c'); if (up) g.rect(X + 1, Y - 1, 5, 1, litC(SAND[1])); }; return i; },
  },
  hiss: { // like a proper goblin
    dur: 5, enter() { const s = Sky.pos && Sky.pos.sun; this.a.left = s ? s.x < this.x : 0; }, step(dt, t, a) { if (t > .9 && !a.s) { a.s = 1; Snd.hisss(2); W0.shake = .1; Bubbles.say(this, Poke.fresh(['hsssss.', 'HSSSSSS!', 'hssss. too bright.', 'no. NO. bad star.', 'turn it OFF.', 'who left that thing on?', 'i did not order a sun.', 'hssss. it SAW me.', 'dark mode. DARK MODE.', 'go away. it is 2 pm.']), { shake: 1 }); } },
    draw(f, t, a) { const v = a.left ? 'ql' : 'qr'; if (t < .5) return clawd(f, { view: v, eyes: 'squint', lookv: -1 }); if (t < .9) return clawd(f, { view: v, x: 39, w: 18, y: 59, h: 9, eyes: 'focus' }); if (t < 3.4) { const s = fr(t, 55) % 2, i = clawd(f, { view: v, x: 40 + s, y: 54, h: 14, eyes: 'focus', lookv: -1, la: 'up', ra: 'up' }); i.post = g => { for (let k = 0; k < 3; k++) { const p = mod(t * 2.4 + k / 3, 1), d = a.left ? -1 : 1; g.rect(48 + d * (11 + p * 9), i.top - 1 - k * 3 - p * 4, 3, 1, 'w'); } }; return i; } return clawd(f, { view: t < 4.2 ? v : 'front', eyes: t < 4.2 ? 'focus' : 'blink', la: 'low', ra: 'low', y: 57, h: 11 }); }, end() { return R0.ok(.25) ? 'run' : null; },
  },
  shade: { // his natural habitat
    dur: 24, step(dt, t, a) { for (const [i, q] of (a.at || [3, 13]).entries()) if (t > q && !a['s' + i]) { a['s' + i] = 1; if (i === 0 || R0.ok(.5)) Bubbles.say(this, Poke.fresh(SHADE)); } },
    draw(f, t) { const w = fr(t, 170) % 2, rest = mod(t, 11) > 8, i = clawd(f, { y: 58, legH: 1, eyes: mod(t, 11) < 2 ? 'closed' : blinkNow(t) ? 'blink' : mod(t, 11) > 6 ? 'focus' : 'normal', la: 'low', ra: rest ? 'low' : w ? 'high' : 'mid' }); i.post = g => { const [x, y] = i.rh, X = fl(x), Y = fl(y); if (rest) { g.rect(X, Y - 1, 6, 3, '#8fc25c'); return; } g.rect(X - 1, Y - 2, 1, 4, '#6b4a34'); for (let j = 0; j < 6; j++) g.rect(X - 2 + (w ? 0 : 1) - (j < 2 || j > 4 ? 0 : 1), Y - 8 + j, j < 1 || j > 4 ? 4 : 6, 1, j % 2 ? '#66a04a' : '#8fc25c'); }; return i; },
    end(a) { if (R0.ok(.5)) { a.nextArgs = { scared: 1, dur: 4 }; later(.7, () => Clw.act === 'run' && Bubbles.say(Clw, Poke.fresh(['nope nope nope nope.', 'shade to shade. GO.', 'HOT. HOT. HOT.', 'do not perceive me, sun!']))); return 'run'; } return null; },
  },
  breeze: { // everybody has done this
    dur: 18, step(dt, t, a) { if ((a.q = (a.q || 0) - dt) <= 0) { a.q = 1.5; Snd.hiss(260, .6, 1.7, .03, { a: .4 }); } if (t > 2.6 && !a.s) { a.s = 1; Bubbles.say(this, Poke.fresh(['aaaAAAaaaAAAaaa.', 'i aAaAm aA roObOot.', 'hEeElLlOoO wOrRlLdD.', 'LuUuKe. i AaAm yOuR cLaAawd.']), { dur: 3.6 }); } if (t > 10 && !a.r) { a.r = 1; if (R0.ok(.6)) Bubbles.say(this, Poke.fresh(['i am a fan.', 'my only fan.', 'we are getting married.', 'finally. air with a purpose.', 'cooling: active.', 'i live here now. next to it.'])); } },
    draw(f, t) { const s = fr(t, 110) % 2, i = clawd(f, { view: 'qr', x: 40 - (s && t > 1 ? 1 : 0), eyes: t < .8 ? 'big' : mod(t, 8) < 6 ? 'closed' : 'happy', la: 'high', ra: 'high' }); i.post = g => { for (let k = 0; k < 6; k++) { const p = mod(t * 1.5 + k / 6, 1); for (let q = 0; q < 4; q++) { const X = 64 - p * 38 + q, Y = 52 + (k * 7) % 17; if (!g.get(X, Y)) g.put(X, Y, 'w'); } }   // around him, never across his face: it would look like a mouth
        }; return i; }, end() { this.setMode('happy', 5); },
  },
  melt: { // he is technically a solid
    dur: 11, step(dt, t, a) { if (t > 3.4 && !a.s) { a.s = 1; Bubbles.say(this, Poke.fresh(['i am a liquid now.', 'state: deprecated solid.', 'tell my commits i was warm.', 'please pour me into a cup.', 'thermal throttling...', 'this is my shape now.'])); } if (t > 1 && t < 9 && R0.ok(dt * 2)) burst(this.wx + R0.f(-9, 9), F.GY - 2, 1, { v: 3, c: '#bfe4ff', life: .5 }); if (t > 9.4 && !a.p) { a.p = 1; Snd.pop(.9); } },
    draw(f, t) { if (t < 1.2) return clawd(f, { x: 40 + rnd(Math.sin(t * 5)), eyes: 'worried', la: 'low', ra: 'low' }); const p = clamp((t - 1.2) / 1.6), q = t > 9.4 ? 1 : 0; if (q) { const s = fr(t, 60) % 2; return clawd(f, { x: 40 + s, eyes: t < 10.3 ? 'squint' : 'normal' }); } const h = rnd(lerp(12, 8, p)), w = 16 + rnd(p * 3) * 2; return clawd(f, { x: 48 - w / 2, w, h, y: 71 - h - rnd(3 * (1 - p)), legH: rnd(3 * (1 - p)), eyes: t < 2.6 ? 'worried' : blinkNow(t) ? 'blink' : mod(t, 4) > 2.6 ? 'closed' : 'normal', la: 'low', ra: 'low' }); },
  },
  drift: { // a nap at sea. the ring knows the way
    dur: 40, speed: 5, quiet: 1, step(dt, t, a) { Snd.muffle(t > 3 && t < this.dur - 3); if (Shore.deep(this.wx + 40) < .4) this.dur = Math.min(this.dur, t + 1.6); }, draw(f, t) { const out = this.dur - t; if (t < 1.6 || out < 1.5) return clawd(f, { eyes: out < .8 ? 'normal' : 'blink', la: 'low', ra: 'low' }); const i = clawd(f, { eyes: 'closed', eyesR: this.a.stir && this.a.stir.n === 3 && W0.t - this.a.stir.at < 2 ? 'normal' : 'closed', la: 'low', ra: 'low', y: 57, h: 11 }); i.post = g => zs(g, i, t); return i; }, end() { Snd.muffle(false); },
  },
});
const TUB = {
  start: ['this is a single serving.', 'do not look at me.', 'family size. i am a family.', 'dinner.', 'one spoon. no bowl. no shame.', 'i have trained for this.'], end: ['empty. how.', 'it said "share". i did not.', 'who ate all of this? (me.)', 'no regrets. some regrets.', 'tub: garbage collected.', 'a moment of silence.', 'i should have bought two.', '100%. finally something reached 100%.'], goblin: ['this is why i do not go outside.', 'freezer: 1. beach: 0.', 'best friend: finished.'],
  her: [['two spoons. i came prepared.', '>...marry me. i mean. hi.'], ['is that the big one?', '>it is ours now.'], ['you have some on your... everywhere.', '>it is a look.'], ['i only want one bite.', '>that is what i said. an hour ago.']],
};
const DIG = { say: ['i have returned to my people.', '/home/sand', 'nobody can email me here.', 'perfect. do not water me.', 'i am a crab. this is documented.', 'just eyes. minimal ui.', 'sandboxed.', 'if anyone asks: i am a rock.', 'this is my standing desk.'], goblin: ['4 degrees cooler down here.', 'the sun can not find me now.', 'goblin mode: underground.', 'wake me in october.'], cousin: [['nice hole.', '>thanks. i dug it myself.'], ['...', '>...', 'cousin?'], ['you are doing it wrong.', '>i am doing it orange.'], ['this is my spot.', '>there is a whole beach.', 'this is my SPOT.'], ['are you a crab?', '>in rust we trust.'], ['room for one more?', '>it is a very small apartment.']], her: [['is this a date?', '>it is a hole.', 'it is a nice hole.'], ['do you come here often?', '>only up to the eyes.'], ['this is stupid.', '>...', 'i love it.'], ['i cannot move my arms.', '>me neither. romantic.']] };
const SHADE = ['it is 34 degrees. in the SHADE.', 'the sun is a deprecated feature.', 'i was promised a breeze.', 'i am orange. not a solar panel.', 'wake me up in october.', 'outside: one star. the star is the problem.', 'why is the air soup?', 'we could be inside. with a fan. and a tub.', 'i miss winter. do not tell winter.', 'this is fine. (it is not.)', 'who needs vitamin d? i run on vitamin C.', 'nature is just a badly cooled office.', 'my home has a roof. i miss my roof.', 'i went outside. there was too much outside.', 'five more minutes. then i move to the next tree.', 'even my shadow is hiding.', 'touch grass, they said. the grass is HOT.', 'close the tab. the big yellow one.'];
Object.assign(CONTEXT, { tub: ['Eating ice cream', 'Ate ice cream', 'scoops', t => clamp(fl((t - 1.2) / 2.9 + .5), 0, 7)], bury: ['Being a crab', 'Was a crab', 'grains of sand', 90], castle: ['Building a castle', 'Built a castle', 'buckets', t => Math.min(6, fl(t / 1.4))], hiss: ['Hissing at the sun', 'Hissed at the sun', 'hisses', .9], shade: ['Hiding from the sun', 'Hid from the sun', 'complaints', .16], breeze: ['Cooling down', 'Cooled down', 'degrees', .25], melt: ['Melting', 'Melted', 'drops', 3], drift: ['Napping at sea', 'Napped at sea', "z's", 1.1], swim: ['Floating', 'Floated', 'waves', .4] });
BREAKS.push(CONTEXT.tub, CONTEXT.shade, CONTEXT.drift, CONTEXT.bury);

// ---------------------------------------------------------------- who's at the beach
Object.assign(ART, {
  gull: [`
    ......WW...
    .....WWKWFF
    .....WWWWF.
    ..11WWWWW..
    11111WWWW..
    kk1111WWw..
    ..kkwwww...
    .....F.F...`, `
    ......WW...
    .....WWKWFF
    .....WWWWF.
    ..11WWWWW..
    11111WWWW..
    kk1111WWw..
    ..kkwwww...
    ....F...F..`],
  gullFly: [`
    .k.........
    .11k...WW..
    ..111WWWKFF
    ...WWWWWWF.
    .kwwWWWw...
    ....11.....`, `
    .......WW..
    ...WWWWWKFF
    .kWWWWWWWF.
    ..1111ww...
    ..k11......
    ...k.......`],
  turtle: [`
    ..eEEe...
    .eElEEe11
    eEEeElEK1
    .1....1..`, `
    ..eEEe...
    .eElEEe11
    eEEeElEK1
    ..1..1...`],
  dolphin: [`
    ..........1111.
    .......111111K1
    .....111111112.
    ....11111122...
    ...11111122....
    ..1111122......
    .1111122.......
    .11.22.........
    111............
    1..1...........`, `
    ......11.......
    ....1111111....
    ..11111111111..
    11111111111K111
    1.112222222222.
    1...2222.......`, `
    1..1...........
    111............
    .11.11.........
    .1111111.......
    ..11111111.....
    ...11111111....
    ....2211111111.
    .....2222111K11
    .......2222111.
    ..........22...`],
});
{ const M = { gull: { 1: '#a3aec4', w: '#dfe3ee' }, turtle: { 1: '#a8c878', l: '#b8dc88' }, dolphin: { 1: '#46658f', 2: '#e8f0f8' } }; for (const k of ['gull', 'gullFly', 'turtle', 'dolphin']) CR[k] = ART[k].map(a => sprOf(a, { map: M[k.replace('Fly', '')] })); }
Object.assign(HEIGHT, { gull: 9, turtle: 4, crab: HEIGHT.crab || 7 }); Object.assign(PITCH, { gull: 1.5, turtle: 1.9 });
// a crab comes along and has opinions about his hole
function cousin() {
  const a = critter('crab', { by: 11, z: 6, vx: -16, rate: 9 }), L = R0.pick(DIG.cousin); let st = 0, q = 0, n = 0; a.think = dt => { q -= dt; if (st === 0) { if (Clw.act !== 'bury' || Cfg.study) st = 2; else if (a.x < Clw.wx + 27) { st = 1; a.vx = 0; q = .8; } } else if (st === 1) { if (q > 0) return; if (n < L.length && Clw.act === 'bury' && !Cfg.study) { const l = L[n++]; q = (l[0] === '>' ? Bubbles.say(Clw, l.slice(1)) : Bubbles.say(a, l)) * .85; } else st = 2; } else a.vx = 20; };
}
const fanSpr = (() => { const s = new Spr(24, 34); s.rect(11, 16, 2, 15, '#8f94a8'); s.rect(5, 31, 14, 3, '#5b5f78'); s.rect(5, 31, 14, 1, '#8f94a8'); s.rect(10, 20, 4, 2, '#d64a4a'); return s; })();
const together = L => { let i = 0; const go = () => { if (i >= L.length || Cfg.study) return; const l = L[i++], w = Crush.who; if (!w || w.dead) return; later((l[0] === '>' ? Bubbles.say(Clw, l.slice(1)) : Bubbles.say(w, l)) * .85, go); }; go(); };
Object.assign(EV, {
  tub() { const g = Sun.mood() === 'goblin', k = Crush.kind(), her = R0.ok(k === 'love' ? .3 : k === 'shy' ? .07 : 0); book(Clw.wx + 24, () => { Clw.start('tub', { who: her }); if (her) herTub(); }); },
  bury(her) { if (W0.world.val(Clw.wx + 40, 'sand', 130) < .9) return; const k = Crush.kind(); her = her || R0.ok(k === 'love' ? .24 : k === 'shy' ? .05 : 0); const x = Clw.wx + 26; clearSpot(x + 14, 40); book(x, () => { Clw.start('bury', { dur: her ? 27 : R0.f(18, 34), who: her, say: her ? 0 : undefined }); if (her) herSand(); }); },
  castle() { const x = spot(fl(W0.cam + F.W + 20), 22); clearSpot(x + 20, 26); book(x, () => Clw.start('castle')); },
  hiss() { Clw.start('hiss'); }, melt() { Clw.start('melt'); },
  shade() { const sand = W0.world.val(Clw.wx + F.W, 'sand', 130) > .5, o = ahead(sand ? 'parasol' : 'tree', 4, 40, 3, 20); o.casts = 1; W0.actors.push({ x: o.x, by: 0, z: -3, keep: 0, draw(q, x) { const rx = sand ? 24 : Math.min(30, o.s.w * .5); for (let r = 1; r < 14; r++) for (let i = -rx; i < rx; i++) { const X = fl(x + i + r * .5), Y = F.GY + r; if (X < 0 || X >= F.W || (i / rx) ** 2 + ((r - 7) / 7) ** 2 > 1 - h01(X + fl(W0.cam), r, 4) * .14) continue; const k = Y * F.W + X; F.col[k] = mixc(F.col[k] | 0xff000000, '#2c3a62', .3 * (1 - W0.P.night)); } } }); book(o.x - 1, () => Clw.start('shade', { dur: R0.f(18, 30) })); },
  breeze() { const x = spot(fl(W0.cam + F.W + 40), 12); clearSpot(x, 14); W0.actors.push({ x, by: 7, z: 4.4, keep: 0, t: 0, step(dt) { this.t += dt; }, draw(q, X, Y) { groundShadow(X, Y, 15); F.blit(fanSpr, X, Y, 1); const cy = Y - 24, a = q.t * 13; for (let j = -9; j <= 9; j++) for (let i = -5; i <= 5; i++) { const e = (i / 5.4) ** 2 + (j / 9.4) ** 2; if (e > 1) continue; const g = Math.atan2(j / 9, i / 5) - a, on = mod(g / TAU * 3, 1) < .42; F.put(X + i, cy + j, e > .78 ? '#c3c8da' : e < .08 ? '#d64a4a' : on ? '#8fd0e8' : (i + j) % 3 ? '#5a6a8a' : '#c3c8da', 1); } } }); book(x - 22, () => Clw.start('breeze', { dur: R0.f(14, 22) })); },
  parasol() { if (Wear.kind) return; Wear.kind = 'umbrella'; Wear.k = R0.pick(['#4a4a72', '#d64a4a', '#5a7a9a', '#f3c13f']); Wear.sun = R0.f(60, 130); Snd.pop(.8); burst(Clw.wx, F.GY - 8, 10, { v: 24, c: [Wear.k, '#ffffff'], g: 10 }); if (free()) Bubbles.say(Clw, Poke.fresh(['portable shade.', 'the sun and i are not on speaking terms.', 'it is not raining. it is SUNNING.', 'firewall: up.', 'my own personal night.'])); },
  drift() { if (Shore.deep(Clw.wx) > .9 && Shore.deep(Clw.wx + 260) > .9) Clw.start('drift', { dur: R0.f(30, 44) }); },
  crabs() { const n = R0.i(2, 4), d = R0.ok(.5) ? 1 : -1; for (let i = 0; i < n; i++) scamper(critter('crab', { x: d > 0 ? W0.cam - 14 - i * 15 : W0.cam + F.W + 16 + i * 15, by: R0.pick([4, 12]), rate: 10 }), d > 0 ? R0.f(30, 36) : -R0.f(18, 26), 1.3, .5); for (const a of W0.actors) if (a.kind === 'crab') a.z = a.by > 9 ? 6 : 3.6; if (R0.ok(.3) && free()) later(3, () => free() && Bubbles.say(Clw, Poke.fresh(['hello, family.', 'sideways gang.', 'cousins. so many cousins.', 'the rust community is growing.']))); },
  gulls() { const n = R0.i(1, 3); let up = 0; Snd.gull(); for (let i = 0; i < n; i++) { const a = critter('gull', { x: W0.cam + F.W + 24 + i * 19, by: R0.pick([4, 5, 12]), vx: 0, face: -1, rate: 5 }); a.z = a.by > 9 ? 6 : 3.6; let q = R0.f(.5, 2); a.think = dt => { const d = a.x - Clw.wx; if (!up && d < 22) { up = 1; Snd.gull(); } if (up) { a.fly = (a.fly || 0) + dt; a.noShadow = 1; a.vx = 34 + i * 5; a.by -= dt * (26 + i * 4); if (a.by < -F.GY) a.dead = 1; return; } q -= dt; if (q < 0) { q = R0.f(.6, 2.2); a.vx = R0.ok(.4) ? R0.f(-9, 9) : 0; } }; const d0 = a.draw; a.draw = function (o, x, y) { if (this.fly) F.blit(CR.gullFly[fl(this.t * 6) % 2], x, y, 1); else d0.call(this, o, x, y); }; } },
  thief() { // very rare. he had it for eleven seconds
    if (Swim.on()) return; Clw.setMode('cocoa', 30); const g = { x: W0.cam + F.W + 30, y: 26, z: 6.6, t: 0, st: 0, keep: 1, pitch: 1.5, head() { return [this.x - W0.cam, this.y - 5]; }, step(dt) { this.t += dt; const tx = Clw.wx + 11, ty = F.GY - 2; if (this.st === 0) { if (this.t < 4) { this.x = W0.cam + F.W + 30 - Math.min(1, this.t / 3) * 60; this.y = 26 + Math.sin(this.t * 1.4) * 5; return; } if (Clw.act !== 'walk' || Clw.mode !== 'cocoa') { this.st = 2; return; } const d = Math.hypot(tx - this.x, ty - this.y); this.x += (tx - this.x) / Math.max(1, d) * 96 * dt + W0.speed * dt; this.y += (ty - this.y) / Math.max(1, d) * 96 * dt; if (d < 5) { this.st = 1; Clw.setMode(null, 0); Snd.gull(); Snd.pop(1.4); burst(Clw.wx + 10, F.GY - 2, 8, { v: 26, c: ['#ffffff', '#ffb0c8'] }); if (!Cfg.study) { Clw.start('robbed'); Bubbles.say(Clw, Poke.fresh(['MY ICE CREAM.', 'HEY! that was a DEPENDENCY!', 'seagull has gained sudo.', 'i licked that!!'])); } } } else { this.x += 78 * dt; this.y -= 30 * dt; if (this.y < -20) this.dead = 1; } }, draw(q, x) { const f = fl(this.t * (this.st ? 8 : 5)) % 2; F.blit(CR.gullFly[f], x, fl(this.y), 1, { flip: this.st === 0 }); if (this.st === 1) item({ put() { }, art: (a, ax, ay) => rowsOf(ITEMS.cone).forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') F.put(ax + i, ay + j, C(r[i]), 1); }) }, 'cone', x + 1, fl(this.y) - 1); } }; W0.actors.push(g); Snd.gull();
  },
  dolphins() { const n = R0.i(2, 3), x0 = Clw.wx + F.W * .16; for (let i = 0; i < n; i++) W0.actors.push({ x: x0 + i * 26, by: 0, z: -4, keep: 1, t: -i * .5 - .5, j: 0, step(dt) { this.t += dt; if (this.t > 0) this.x += dt * 34; const p = mod(this.t, 3.2); if (this.t > 0 && this.t - dt < 0 || (this.t > 3.2 && p < dt)) this.sp = 1; if (this.t > 9.4) this.dead = 1; if (p > 1.45 && p - dt <= 1.45 && this.t > 0) burst(this.x, F.GY - 13, 8, { v: 14, up: 10, c: ['#ffffff', '#cfe8f8'], life: .5 }); }, draw(q, x) { const p = mod(this.t, 3.2) / 1.5; if (this.t < 0 || p > 1) return; const y = F.GY - 11 - Math.sin(Math.PI * p) * 23; F.blit(CR.dolphin[p < .36 ? 0 : p < .64 ? 1 : 2], x, fl(y) + 5, 1, { maxY: F.GY - 11 }); } }); Snd.splash(.3); if (free() && R0.ok(.5)) later(2.5, () => free() && Bubbles.say(Clw, Poke.fresh(['so long. and thanks for all the fish.', 'big. fast. friendly.', 'they look employed.']))); },
  turtles() { // very rare: everybody holds their breath. they want to get to the water
    const n = R0.i(6, 9), x0 = spot(fl(W0.cam + F.W * .9), 20); let said = 0; for (let i = 0; i < n; i++) { const a = critter('turtle', { x: x0 + R0.f(-26, 26), by: 20 + R0.f(0, 12) + i * 2, z: 6, vx: 0, rate: 5, face: R0.ok(.5) ? 1 : -1, keep: 1 }), v = R0.f(3.4, 5.4); let q = R0.f(0, 1); a.think = dt => { q -= dt; if (q < 0) q = R0.f(1.4, 2.6); const go = q > .4; a.vx = go ? a.face * 3 + (i % 3 - 1) : 0; if (go) a.by -= dt * v; a.z = a.by > 9 ? 6 : 3.4; if (a.by < Shore.edge(a.x)) { a.dead = 1; burst(a.x, F.GY + a.by, 4, { v: 8, c: ['#ffffff', '#cfe8f8'], life: .4 }); } }; } if (free()) { Clw.setMode('look', 5); later(2, () => { if (free() && !said) { said = 1; Clw.start('await', { dur: 9 }); Bubbles.say(Clw, Poke.fresh(['shhh. nobody move.', 'go, tiny tanks. GO.', 'left. LEFT. good.', 'i would die for number four.'])); } }); }
  },
  dragonflies() { const n = R0.i(1, 3), cs = R0.shuffle(['#4fb8dc', '#5ad09a', '#e2546a']); for (let i = 0; i < n; i++) W0.actors.push({ x: W0.cam + F.W + 10 + i * 18, y: F.GY - R0.f(10, 30), z: 6.2, t: R0.f(0, 5), tx: 0, ty: 0, q: 0, step(dt) { this.t += dt; this.q -= dt; if (this.q < 0) { this.q = R0.f(.6, 1.8); this.tx = W0.cam + F.W * R0.f(.1, .9) - (this.t > 24 ? F.W * 1.5 : 0); this.ty = F.GY - R0.f(4, 40); } this.x += (this.tx - this.x) * Math.min(1, dt * 3.4); this.y += (this.ty - this.y) * Math.min(1, dt * 3.4); if (this.t > 26 && this.x - W0.cam < -30) this.dead = 1; }, draw(q, x) { const y = fl(this.y), d = this.tx > this.x ? 1 : -1; for (let k = 0; k < 6; k++) F.put(x - d * k, y, k < 2 ? '#2a3a4a' : cs[i], 1); F.put(x + d, y, '#2a2735', 1); const w = fl(this.t * 24) % 2; for (const s of [0, 2]) for (let k = 1; k < 4; k++) { F.put(x - s * d, y - k * (w ? 1 : .6), '#dff2fa', 1); if (k < 3) F.put(x - s * d + 1, y + (w ? -k : k), '#bfe0ee', 1); } } }); },
});
ACTS.robbed = { dur: 3.6, draw(f, t) { return t < 1.4 ? clawd(f, { view: 'qr', eyes: 'big', la: 'up', ra: 'up', lookv: -1 }) : clawd(f, { eyes: 'sad', y: 57, h: 11, la: 'low', ra: 'low', lookv: t > 2.4 ? 1 : 0 }); } };
CONTEXT.robbed = ['Filing a complaint', 'Filed a complaint', 'witness', () => 1];

// ---------------------------------------------------------------- the two of them, in summer
function herSand() { // she digs herself in next to him. it was her idea, probably
  let at = 0; const done = () => Clw.act !== 'bury' || Clw.dur - Clw.t < BURY.out; let off = 0, L = R0.pick(DIG.her);
  const dug = (f, i) => { i.post(f); i.post = null; return i; }, o = { gap: 36, get leave() { return off && W0.t - off < BURY.out ? 0 : 13; }, done, meet(a) { at = a.t; a.still = 1; later(3.4, () => together(L)); later(9, () => { if (Clw.act !== 'bury') return; a.blush = 10; Crush.red(12); W0.fx.push({ x: Clw.wx + 18, y: F.GY - 2, vx: 0, vy: -7, g: 0, t: 0, life: 3.4, heart: 1 }); }); }, bye(a) { off = W0.t; a.offAt = a.t; }, pose(f, a) { if (!a.near) return walkPose(f, a.w, { ...PINK, view: 'ql', eyes: blinkNow(a.t) ? 'blink' : 'normal' }); const t = a.t - at; if (a.off) { const left = BURY.out - (a.t - a.offAt); if (left > 0) return dug(f, buryPose(f, t < BURY.in ? 9 : t, left, PINK)); return walkPose(f, a.w, { ...PINK, view: 'qr', eyes: 'glad' }); } if (t > .4 && t < BURY.in && fl(t * 8) !== a.dg) { a.dg = fl(t * 8); burst(a.x + (a.dg % 2 ? 9 : -9), F.GY + 7, 3, { v: 18, up: 14, c: SAND.slice(0, 4).map(litC), life: .6 }); } return dug(f, buryPose(f, t, 99, PINK)); } };
  herBeside(o);
}
function herTub() { // one tub, two spoons
  const L = R0.pick(TUB.her); herBeside({ gap: 37, leave: 13, done: () => Clw.act !== 'tub' || Clw.dur - Clw.t < 3.4, meet(a) { a.blush = 8; Crush.red(10); together(L); later(9, () => Clw.act === 'tub' && W0.fx.push({ x: Clw.wx + 18, y: F.GY - 16, vx: 0, vy: -8, g: 0, t: 0, life: 3, heart: 1 })); }, pose(f, a) { if (!a.near || a.off) return walkPose(f, a.w, { ...PINK, view: a.off ? 'qr' : 'ql', eyes: blinkNow(a.t) ? 'blink' : a.off ? 'glad' : 'normal' }); const c = mod(a.t, 3.4), up = c > 1.1 && c < 2, i = clawd(f, { ...PINK, view: 'ql', y: 58, legH: 1, la: up ? 'high' : 'mid', ra: 'side', eyes: c > 1.9 && c < 2.8 ? 'closed' : blinkNow(a.t) ? 'blink' : 'normal', lookv: c < .8 ? 1 : 0 }); i.post = 0; const S = c < .6 ? [38, 60, 33, 58] : c < 1.2 ? [38, 58, 36, 55] : c < 1.9 ? [38, 60, 40, 62] : [38, 61, 34, 57]; SPOON(f, S[0], S[1], S[2], S[3], c > .6 && c < 1.8 && Clw.a.f ? Clw.a.f[0] : null); return i; } });
}

// ---------------------------------------------------------------- when it all happens. rare means rare
Object.assign(GAP, { tub: 24, bury: 22, castle: 26, hiss: 13, shade: 16, breeze: 30, melt: 45, parasol: 20, drift: 18, crabs: 9, gulls: 8, thief: 140, dolphins: 22, turtles: 200, dragonflies: 9 });
for (const k of ['tub', 'bury', 'castle', 'hiss', 'shade', 'breeze', 'melt', 'parasol', 'drift', 'crabs', 'gulls', 'thief', 'dolphins', 'turtles', 'dragonflies']) HOTTEST.add(k);
Object.assign(SEAT, { beach: ['lounger'], swim: ['lounger'], deepwood: ['log'] }); WILD.push('deepwood');
const Heat = {
  small(b, n) { if (!isSummer()) return {}; const m = Sun.mood(), day = Sun.up(), IN = q => q.split(' ').includes(b), hot = day && W0.rain < .1; return { hiss: hot ? { love: 0, mixed: .7, goblin: 3 }[m] : 0, parasol: hot && !Wear.kind ? { love: 0, mixed: .35, goblin: 1.8 }[m] : 0, melt: hot ? { love: .05, mixed: .2, goblin: .5 }[m] : 0, crabs: IN('beach') ? 2 : 0, gulls: IN('beach') && !n ? 2.2 : 0, dolphins: IN('beach horizon') && !n ? .8 : 0, dragonflies: IN('lake deepwood meadow forest bamboo') && !n ? 1.6 : 0 }; },
  mid(b) { if (!isSummer()) return {}; const m = Sun.mood(), day = Sun.up(), sand = b === 'beach'; return { bury: sand ? { love: 3, mixed: 3, goblin: 5 }[m] : 0, castle: sand && W0.P.night < .5 ? { love: 4, mixed: 2, goblin: .4 }[m] : 0, breeze: day ? { love: .3, mixed: 1.2, goblin: 3 }[m] : 0 }; },
  brk(b) { if (!isSummer()) return {}; const m = Sun.mood(), day = Sun.up(); return { tub: { love: 2, mixed: 2.4, goblin: 4 }[m], shade: day ? { love: 0, mixed: 1.6, goblin: 6 }[m] : 0 }; },
  rare(b, n) { return isSummer() ? { turtles: b === 'beach' && n ? 3 : 0, thief: b === 'beach' && !n ? 2 : 0 } : {}; },
  // out at sea, or about to be: nothing that needs a road
  afloat(dt, k) { const D = Dir; D.small -= k; if (D.small > 0 || !free() || Clw.mode) return; D.small = R0.f(40, 90); const n = W0.P.night > .5, deep = Swim.on(); D.go({ hum: 2, content: 2, gaze: 1.4, cocoa: 1, dolphins: n ? 0 : 1.6, drift: deep ? 2.4 : 0, gulls: 0, star: n ? 1 : 0, seatalk: deep ? 1.2 : 0 }); },
};
EV.seatalk = () => { Bubbles.say(Clw, Poke.fresh(['still floating.', 'no road. no problem.', 'something touched my leg. it was my other leg.', 'depth: undefined.', 'i can see the bug from here. no. it is a fish.', 'left, right, left. or was it right?', 'salt in my ports.', 'are we there yet? (there is no there.)', 'this is what the cloud runs on.', 'my hat is waterproof. my plans are not.'])); };
GAP.seatalk = 6; HOTTEST.add('seatalk');

// ---------------------------------------------------------------- small talk for hot days
for (const d of TALK) if (d.s === 's' && !/spring|pollen|winter|snowman|18 degrees|flower|puddle|tulip|hundred years/i.test(d.L.join(' '))) d.s = 'sh';
TALK.push(...[
  { w: 'gull', L: ['mine.', '>that is my road.', 'mine.'] }, { w: 'gull', L: ['are you going to finish that?', '>finish what?', 'exactly.'] }, { w: 'gull', L: ['got chips?', '>only microchips.', '...i will take them.'] },
  { w: 'crab', b: 'beach', L: ['why do you walk FORWARDS?', '>legacy reasons.'] }, { w: 'crab', b: 'beach', L: ['everything becomes a crab eventually.', '>i got here early.'] }, { w: 'crab', b: 'beach', L: ['nice shell.', '>bash or zsh?', 'fish.'] },
  { w: 'kid', b: 'beach', L: ['can i bury you?', '>i do that myself, thank you.'] }, { w: 'kid', b: 'beach', L: ['my castle has 40 rooms!', '>how many load balancers?', 'it had 40 rooms...'] }, { w: 'villager', b: 'beach', L: ['did you put on sunscreen?', '>i am already orange.'] }, { w: 'villager', b: 'beach', L: ['the water is lovely!', '>is it documented?'] }, { w: 'linus', b: 'beach', L: ['i went diving.', '>find anything?', 'a kernel. of corn.'] },
  { w: 'villager', b: 'deepwood', L: ['are we lost?', '>define we.'] }, { w: 'villager', b: 'deepwood', L: ['i cannot see the forest.', '>there are trees in the way.'] }, { w: 'squirrel', b: 'deepwood', L: ['i have 4000 nuts.', '>where?', '...i have 4000 nuts. somewhere.'] }, { w: 'owl', b: 'deepwood', L: ['who?', '>me.', 'no. WHO turned off the sky?'] }, { w: 'frog', b: 'deepwood', L: ['this is a jungle.', '>it is a forest.', 'not with THAT attitude.'] },
  { w: 'villager', b: 'tulips', L: ['they all look at the sun.', '>somebody should tell them.'] }, { w: 'kid', b: 'tulips', L: ['that one is taller than you!', '>everything is taller than me.'] }, { w: 'villager', b: 'market', L: ['how do you pick a good melon?', '>i knock. if it answers, i leave.'] },
  { w: 'penguin', L: ['i moved into a freezer.', '>how is it?', 'rolling release.'] }, { w: 'penguin', L: ['it is 34 degrees. i am a puddle with a beak.', '>have you tried turning summer off?'] }, { w: 'penguin', L: ['my ice sculpture is finished!', '>where is it?', 'you are standing in it.'] }, { w: 'penguin', L: ['i overclocked my fan.', '>and?', 'it left. through the window.'] },
  { w: 'villager', L: ['hot today, isn\'t it?', '>we could be friends. until you said that.'] }, { w: 'villager', L: ['lovely sunshine!', '>hsss.', 'pardon?', '>yes. lovely.'] }, { w: 'villager', L: ['do you want some lemonade?', '>is it open source?', 'it is lemons.', '>close enough.'] }, { w: 'villager', L: ['no school for six weeks!', '>you are 45.', 'let me have this.'] },
  { w: 'kid', L: ['is it true you eat ice cream for dinner?', '>i also eat it for lunch.', 'WOW.'] }, { w: 'kid', L: ['my popsicle fell.', '>five second rule.', 'it was yesterday.'] }, { w: 'rms', L: ['is that ice cream proprietary?', '>it is vanilla.', 'vanilla! i approve.'] }, { w: 'linus', L: ['who merged this heat?', '>it passed all tests in june.'] },
  { w: 'cat', L: ['the warm stone is mine.', '>which one?', 'the warm one.'] }, { w: 'dog', L: ['ball? BALL? ball!', '>it is 34 degrees.', '...ball?'] }, { w: 'snail', L: ['i am crossing the sahara.', '>this is a garden path.', 'do not take this from me.'] }, { w: 'bunny', L: ['my ears are radiators.', '>do they work?', 'WHAT?'] }, { w: 'pigeon', b: 'city', L: ['i stole an entire cone.', '>respect.', 'it was a traffic cone.'] },
].map(d => ({ ...d, s: 'h' })));
Object.assign(SAY_ACT, {
  tub: ['MINE.', 'get your own tub.', 'one spoon. i checked. twice.', 'do not talk to me until it is empty.', 'this is a private moment.', 'you want some? ...no you do not.'], bury: ['i am a rock.', 'do not dig me up. i am not done.', 'sorry, nobody here. only eyes.', 'you poked my roof.', 'careful. the ceiling is sand.'], castle: ['careful! wet sand!', 'architects at work.', 'not the tower!'], hiss: ['HSSS! ...oh. it is you.', 'not now. i am winning.'], shade: ['your finger blocks the sun. stay.', 'too hot for boops.', 'no touching. we are all sticky.', 'move left a bit. more shade.'], breeze: ['yOuU aArRe iIn tThHe wWiInNdD.', 'this fan ain\'t big enough. actually it is.'], melt: ['you put a dent in me.', 'squish.', 'i will hold this shape. thanks.'], robbed: ['DID YOU SEE THAT?', 'you could have said something.'],
});
Object.assign(SAY_AT, { beach: ['the gulls saw that.', 'you have sand on your finger.', 'poke the sea. it started it.', 'i am this close to digging a hole.'], swim: ['do NOT pop the ring.', 'careful! i am inflatable!', 'splash.', 'poke again and i drift away.', 'man overboard. almost.'], deepwood: ['how did you even find me in here?', 'something else just poked me too...', 'shh. the trees are listening. they have root.'], tulips: ['tiptoe. do not poke.', 'the flowers are all looking at you.'], sakura: ['shh. pretty.', 'the tree saw that.'] });
Object.assign(SAY_HAT, { shades: ['these are on my head. it is a style.', 'i am too cool for boops.'], melon: ['do not eat the hat.', 'ripe. thank you.'], captain: ['aye. what is it, sailor?', 'poke the first mate instead.'], paperboat: ['fragile. it is origami.', 'not waterproof. do not test.'] });
HATE.h5 = ['i have a water gun and i WILL use it.', 'i will put sand in your keyboard.'];
UMB.push('robbed');
