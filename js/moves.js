'use strict';
/* moves: Clawd's official animations from claude.dev, redrawn pixel by pixel from the owner's recordings.
   waving hello, skating and spinning, a present, a rainbow, a heart, a rose, a basket, fishing, a sparkler, being bashful */
EYES.glad = [['.KK.', 'K..K'], 2];   // the official happy eyes, four wide
const ROSEC = { a: '#ac3a37', b: '#d65253', d: '#905d1a', f: '#7eb15f' };
const PROP = {
  gift: ['..yy....yy..', '.y..y..y..y.', '..y..yy..y..', '...yyyyyy...', 'RRRRyYYyRRRR', 'RRRyRyyRyRRR', 'RRyRRyyRRyRR', 'RRyRRyyRRyRR', 'RRRRRyyRRRRR', 'RRRRRyyRRRRR', 'RRRRRyyRRRRR', 'RRRRRyyRRRRR'],
  giftside: ['.....l...l...', '....y.l.y.l..', '....y..y..y..', '.....yyYyy...', 'DyyDDRRRllRRR', 'DyyDDRRRllRRR', 'DyyDDRRRllRRR', 'DyyDDRRRllRRR', 'DyyDDRRRllRRR', 'DyyDDRRRllRRR', 'DyyDDRRRllRRR', 'DyyDDRRRllRRR'],
  rose: ['...aab..', 'bbabaabb', '.bbaabb.', '.bbabbb.', '.babbbb.', '..abbb..', '....d...', '....d.ff', '....dfff', '.fffdff.', '.ffd....', '...dd...', '...d....', '...d....', '...d....'],
  basket: ['..y.y...', '.y...y..', 'y.....y.', 'y......y', 'eccccccd', 'yecccdye', 'eyeyeyey', '.eyeyey.'],
  fish: ['.BBB.B', 'BBBBB.', '.BBB.B'], fishup: ['B.B', '.B.', 'BBB', 'BBB', 'BBB', '.B.'], boot: ['nn..', 'nn..', 'nnnn', 'QQQQ'], duck: ['.UU.', 'UKUF', 'UUU.', '.UU.'], cable: ['B..B.', '.BB.B', 'B..BG'],
};
const PMAP = { R: '#d5534f', D: '#aa3a39', y: '#f1c675', Y: '#eeb04f', l: '#f6db96', e: '#bd8231', c: '#8b3b1c', d: '#bd5432', B: '#6999cc' };
const prop = (f, k, x, y, map) => f.art(PROP[k], fl(x), fl(y), { map: k === 'rose' ? ROSEC : { ...PMAP, ...map } });
const BOW = ['..............aaaaaa..............', '...........aaabbbbbbaaa...........', '.........aabbbccccccbbbaa.........', '.......aabbcccddddddcccbbaa.......', '......abbccdddeeeeeedddccbba......', '.....abccddeeeffffffeeeddccba.....', '....abcddeefff......fffeeddcba....', '...abcddeff............ffeddcba...', '...abcdef................fedcba...', '..abcdef..................fedcba..', '..abcdef..................fedcba..', '..abcdef..................fedcba..', '.abcdef....................fedcba.', '.abcdef....................fedcba.', '.abcdef....................fedcba.', '.abcdef....................fedcba.'], BOWC = { a: '#dd0000', b: '#fb8a00', c: '#f1ee10', d: '#047c2f', e: '#004afd', f: '#6d0278' };

// one half of him a pixel higher, that arm in the air. s = 1 right, -1 left. under a big hat the arm goes up beside it
function lean(f, s, o = {}) {
  const { x = 40, y = 56, eyes = 'normal', body = 'O', shade = 'o', wig = 0, up = 1 } = o, R = (a, b, w, h, c) => f.rect(s > 0 ? x + a : x + 16 - a - w, b, w, h, c), hat = o.hat ?? Wear.hat();
  for (const l of [0, 4, 10, 14]) R(l, y + 12, 2, 3, body); R(0, y, 16, 12, body); R(8, y - 1, 8, 1, body); R(-4, y + 5, 4, 4, body); const E = (a, b) => { const g = EYES[eyes], w = wid(g[0]), r = g[0]; f.art(r, (s > 0 ? x + a : x + 16 - a - 2) - ((w - 2) >> 1), b + g[1]); }; E(2, y); E(12, y - 1);
  const arm = up ? (hat ? [[17 + wig, y - 5, 4, 8], [16, y + 1, 2, 3]] : [[12 - wig, y - 4, 4, 3]]) : [[16, y + 3, 4, 4]], info = { x, y, w: 16, h: 12, hx: x + 8, top: y - 1, view: 'front', shade, legs: [0, 0, 0, 0] }, ax = arm[0][0] + 2, ay = arm[0][1]; info.hand = [s > 0 ? x + ax : x + 16 - ax, ay]; info.lh = s > 0 ? [x - 4, y + 7] : info.hand; info.rh = s > 0 ? info.hand : [x + 20, y + 7];
  const paint = g => { for (const [a, b, w, h] of arm) g.rect(s > 0 ? x + a : x + 16 - a - w, b, w, h, body); if (up && !hat) g.rect(s > 0 ? x + arm[0][0] : x + 16 - arm[0][0] - 4, y - 2, 4, 1, shade); }; paint(f); info.post = paint; info.arm = paint; return info;
}
// video 9: he squirms, one shoulder up, looking away
function bashful(f, t, s = -1, o = {}) {
  const { x = 40, body = 'O', shade = 'o' } = o; if (t < .22) return clawd(f, { y: 57, h: 11, body, shade, legs: [0, 0, 0, 0], dx: [1, 1, -1, -1] }); const y = 56, X = (a, w) => s < 0 ? x + a : x + 16 - a - w; for (const l of [0, 4, 10, 14]) f.rect(x + l, y + 12, 2, 3, body);
  f.rect(X(-2, 2), y + 5, 2, 4, body); f.rect(X(15, 3), y + 6, 3, 5, shade); f.rect(x, y, 16, 12, body); f.rect(X(0, 9), y - 1, 9, 1, body); f.rect(X(15, 1), y, 1, 12, shade); const e = blinkNow(t) ? 'blink' : 'normal', g = EYES[e]; f.art(g[0], X(1, 2), y - 1 + g[1]); f.art(g[0], X(11, 2), y + g[1]); return { x, y, w: 16, h: 12, hx: x + 8, top: y - 1, view: 'front', shade, legs: [0, 0, 0, 0], lh: [x - 2, y + 7], rh: [x + 18, y + 7] };
}
// the official blush: a small pale dash, one pixel under each eye. it finds the eyes by itself, so it works in every pose
const BLUSH = { him: ['#e39a85', '#ebb0ae'], her: ['#f3a9bd', '#ffdbe4'] };
function blushOn(f, i, v, c) { if (v <= 0 || !i || i.view.startsWith('b')) return; const K = C('K'), col = c[v < .35 ? 0 : 1], m = i.x + i.w / 2; for (const d of [0, 1]) { let lo = 99, hi = -1, b = -1; for (let y = i.top + 1; y < i.top + 7; y++) for (let x = d ? fl(m) : i.x; x < (d ? i.x + i.w : m); x++) if (f.px[y * f.w + x] === K) { lo = Math.min(lo, x); hi = Math.max(hi, x); b = Math.max(b, y); } if (b >= 0) f.rect(fl((lo + hi) / 2), Math.max(b + 2, i.top + 5), 2, 1, col); } }

// ---------------------------------------------------------------- skating
const BOOT = '#e4ddcf', BLADE = '#a7a29f';
const boots = (f, list, y) => { for (const [x, d] of list) { f.rect(x, y, 2, 2, BOOT); f.put(x + (d ?? 2), y + 1, BOOT); f.rect(x - 1, y + 2, 5, 1, BLADE); } };
function skater(f, k, o = {}) { // k: stand, push, glide, in, kick
  const c = { body: o.body || 'O', shade: o.shade || 'o' }, e = o.eyes || 'normal', x = 40; let i;
  if (k === 'glide' || k === 'in') { const y = k === 'glide' ? 55 : 56; i = clawd(f, { ...c, view: 'qr', y, h: 11, legH: 0, eyes: e, la: k === 'glide' ? 'high' : 'side', ra: 'high' }); f.rect(x + 3, y + 11, 12, 1, c.body); for (const l of [7, 12]) f.rect(x + l, y + 12, 2, 69 - y - 12, c.body); boots(f, [[x + 7], [x + 12]], 69); const by = k === 'glide' ? 63 : 65; f.rect(x - 5, by, 7, 2, c.shade); f.rect(x - 8, by, 3, 2, BOOT); f.rect(x - 6, by - 1, 2, 1, BOOT); for (const [a, b] of [[-9, -1], [-10, 0], [-10, 1], [-9, 2], [-11, 2]]) f.put(x + a, by + b, BLADE); return i; }
  if (k === 'kick') { i = clawd(f, { ...c, view: 'qr', y: 55, h: 12, legs: [0, 0, 3, 3], eyes: e, la: 'side', ra: 'side' }); boots(f, [[x + 1], [x + 5]], 69); f.rect(x + 13, 67, 2, 2, c.body); f.rect(x + 14, 66, 3, 2, BOOT); f.rect(x + 16, 64, 1, 5, BLADE); return i; }
  const q = k === 'push' ? 1 : 0; i = clawd(f, { ...c, view: 'qr', y: 55 + q, h: 13 - q, legs: [0, 0, 0, 0], dx: q ? [-2, 0, 0, 0] : [0, 0, 0, 0], eyes: e }); boots(f, [[x + 1 - q * 2], [x + 5], [x + 9], [x + 13]], 69); return i;
}
const TURNS = ['kick', 'kick', 'r', 'r2', 'b', 'b2', 'l', 'l2', 'q', 'q', 'land'];   // twelve pictures a second, just like the original
function spinner(f, n, o = {}) {
  const k = TURNS[Math.min(TURNS.length - 1, n)], b = o.body || 'O', s = o.shade || 'o', x = 40, y = 55; if (k === 'kick') return skater(f, 'kick', o); if (k === 'land') return skater(f, 'stand', o);
  const L = k[0] === 'l' || k === 'q', i = { x, y, w: 16, h: 11, hx: 48, top: y, view: k[0] === 'b' ? 'back' : L ? 'ql' : 'qr', shade: s, legs: [1, 1, 1, 1] }, K = (a, c) => { f.rect(a, 57, 2, 2, 'K'); };
  f.rect(x, y, 16, 11, b); const band = { r: [0, 6], r2: [0, 11], b: [0, 16], b2: [2, 14], l: [7, 9], l2: [9, 7], q: [13, 3] }[k]; f.rect(x + band[0], y, band[1], 11, s); if (k === 'r') K(x + 10); if (k === 'r2') K(x + 13); if (k === 'l') K(x + 2); if (k === 'l2') K(x + 6); if (k === 'q') { K(x + 2); K(x + 11); }
  for (const a of [3, 9]) { f.rect(x + a, y + 11, 2, 2, s); f.rect(x + a, y + 13, 2, 2, BOOT); f.rect(x + a + (L ? -1 : 1), y + 15, 1, 2, BLADE); } const kx = L ? x - 3 : x + 16; f.rect(kx, y + 7, 3, 2, L ? b : b); f.rect(L ? kx - 2 : kx + 2, y + 6, 2, 4, BOOT); f.rect(L ? kx - 3 : kx + 4, y + 5, 1, 6, BLADE);
  const col = PAL.B, z = L ? -1 : 1; for (let q = 0; q < 6; q++) { f.put(x + 8 + z * -(11 + q), y - 1 + (q * q >> 3), col); if (q < 4) { f.put(x + 8 + z * -(11 + q), y + 1 + (q >> 1), b); f.put(x + 8 + z * -(10 + q), y + 7 + (q >> 1), BOOT); } } return i;
}
const SKATE = [[.4, 'stand'], [.16, 'push'], [1.25, 'glide'], [.18, 'in'], [.3, 'stand'], [.24, 'kick'], [.22, 'stand'], [.16, 'push'], [.95, 'glide'], [.16, 'in']], SKT = SKATE.reduce((a, q) => a + q[0], 0);
// where in the routine he is: gliding, and every third round a spin
const skateAt = t => { const n = fl(t / SKT), u = t - n * SKT; if (n % 3 === 1 && u < .92) return ['spin', fl(u * 12)]; return [seqAt(u, SKATE), 0]; };
const drawSkate = (f, t, o) => { const [k, n] = skateAt(t); return k === 'spin' ? spinner(f, n, o) : skater(f, k, o); };
Object.assign(ACTS.skate, {
  speed(t) { const [k] = skateAt(t); return t < .6 ? 8 : t > this.dur - 1.2 ? 14 : k === 'spin' ? 22 : k === 'glide' ? 34 : 26; },
  step(dt, t, a) { if (t > 1 && W0.world.val(this.wx + 40, 'ice') < .6) this.dur = Math.min(this.dur, t + 1.2); const [k] = skateAt(t); a.q = (a.q || 0) + dt; if (a.q > .05 && k !== 'spin') { a.q = 0; W0.prints.push({ x: this.wx - 4, y: 9, t: W0.t, life: 9, w: 3, c: '#ffffff' }); } if (k !== a.k) { if (k === 'push' || a.k === 'spin') { burst(this.wx - 10, F.GY + 6, 7, { v: 20, vx: -16, up: 10, c: ['#bfe0f4', '#ffffff'], life: .6 }); Snd.skate(); } a.k = k; } },
  draw(f, t) { this.yo = -1; return drawSkate(f, t); },
});

// ---------------------------------------------------------------- the moves themselves
const sparkAt = (g, x, y, t, n = 11) => { for (let i = 0; i < n; i++) { const a = h01(i, fl(t * 9), 3) * TAU, r = 1 + h01(i, fl(t * 9), 4) ** .7 * 5.4; g.put(x + Math.cos(a) * r, y + Math.sin(a) * r, i % 3 === 2 ? '#fbf5e2' : '#f1c677'); } };
// a heart w wide. rim > 0 keeps only that many pixels of its edge, so it can hollow out and vanish
const heartShape = (g, cx, cy, w, rim) => { const h = Math.ceil(w * .86), M = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return 0; const u = Math.abs(x + .5 - w / 2) / (w / 2), v = y / h; return u <= (v < .34 ? 1 : 1.06 - (v - .34) / .66) && !(v < .2 && (u < .24 - v * .7 || u > .72 + v * 1.3)) ? 1 : 0; }; const deep = (x, y, n) => { for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (Math.abs(a) + Math.abs(b) <= n && !M(x + a, y + b)) return 0; return 1; }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (M(x, y) && !(rim && deep(x, y, rim))) g.put(cx - w / 2 + x, cy - h / 2 + y, '#e84242'); };
const over = () => { const h = Wear.hat(); return h ? hatH(h) : 0; };
Object.assign(ACTS, {
  hello: { // video 3: how he greets you when you open a world
    dur: 5.2, draw(f, t) { if (t < .5) return clawd(f, {}); if (t < .64) return clawd(f, { y: 58, h: 10 }); if (t < .78) { const i = lean(f, -1, { up: 0 }); i.post = null; return i; } if (t < 2.3) return lean(f, -1, { eyes: 'glad', wig: fr(t, 130) % 2 }); if (t < 3) return clawd(f, { eyes: blinkNow(t + 1.35) ? 'blink' : 'normal' }); if (t < 3.14) return clawd(f, { y: 58, h: 10 }); if (t < 4.5) return lean(f, -1, { eyes: 'glad', wig: fr(t, 130) % 2 }); return clawd(f, t < 4.9 ? {} : { view: 'qr' }); },
  },
  present: { // video 4: out of nowhere, up on one hand, very proud
    dur: 6.6, step(dt, t, a) { if (t > .5 && !a.p) { a.p = 1; Snd.pop(.9); } if (t > 1.9 && !a.u) { a.u = 1; Snd.pop(1.4); } if (t > 5.9 && !a.d) { a.d = 1; if (a.who) { a.who.hold = 'gift'; a.who.blush = 7; a.who.eyes = 'glad'; Crush.red(6); Bubbles.say(a.who, R0.pick(['for me?!', 'it is not even my birthday.', 'i will act surprised. oh!', 'you wrapped it yourself. i can tell.'])); } else if (a.leave !== 0) { const o = W0.world.make('gifts', R0, this.wx + 22); o.by = 5; o.z = 4; W0.extras.push(o); Snd.pop(.7); } } },
    draw(f, t, a) { const up = t > 1.8 && t < 4.6, h = over(); if (t < .35) return clawd(f, { view: 'qr', y: 57, h: 11 }); if (up) { const j = clamp((t - 1.8) / .5), dy = j < 1 ? -Math.sin(Math.PI * j) * 6 : 0, i = lean(f, 1, { eyes: t > 2.9 ? 'glad' : 'normal' }), arm = i.arm; i.post = g => { arm(g); if (h) prop(g, 'gift', 43, 55 - h - 12 + dy + 1); else prop(g, 'gift', 48, 41 + dy); }; return i; } const i = clawd(f, { view: 'qr', y: t < .6 || t > 6.2 ? 57 : 56, h: t < .6 || t > 6.2 ? 11 : 12, eyes: t > .9 && t < 1.8 ? 'glad' : 'normal', ra: 'none' }); if (a.who && t > 5.9) return i; i.post = g => { const n = t < .6 ? 5 : t > 6.2 ? 6 : 0; prop(g, 'giftside', 53 - n, 57); g.rect(52, 60, 4, 5, 'O'); g.rect(52, 65, 4, 1, 'o'); }; return i; },
  },
  rainbow: { // video 5: he keeps one for after the rain
    dur: 7.4, step(dt, t, a) { if (t > .9 && !a.s) { a.s = 1; Snd.chime(1.1); } }, draw(f, t) {
      const h = Math.max(0, over() - 5), p = clamp((t - .75) / .85), q = clamp((t - 6) / .7), blink = t > 3.2 && t < 3.35, i = t < .35 ? clawd(f, { eyes: 'blink', y: 57, h: 11 }) : t < .75 ? clawd(f, { view: 'ql', la: 'mid' }) : clawd(f, { eyes: blink ? 'blink' : t > 4 && t < 5.6 ? 'glad' : 'normal', la: p < 1 || q > 0 ? 'high' : 'side', ra: p > .5 && p < 1 ? 'high' : 'side' });
      if (t > .7 && q < 1) i.post = g => { const X = 31, Y = 43 - h; for (let r = 0; r < BOW.length + h; r++) { const row = BOW[Math.min(BOW.length - 1, r)]; for (let x = 0; x < 34; x++) { if (row[x] === '.') continue; const a = 1 - Math.atan2(Math.max(0, 16 - r), x - 16.5) / Math.PI; if (a <= p + .02 && a >= q - .02) g.put(X + x, Y + r, BOWC[row[x]]); } } [[.1, -3, 6, '#004afd'], [.16, -2, 0, '#f1ee10'], [.5, 17, -4, '#047c2f'], [.78, 31, 0, '#dd0000'], [1, 36, 15, '#6d0278']].forEach(([w, x, y, c]) => { const d = (p - w) * .85 + (p >= 1 ? t - 1.6 : 0); if (p < w || d > .55) return; const r = 1 + fl(d * 7); for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) g.put(X + x + a, Y + y + b, c); }); }; return i;
    }, end() { this.setMode('happy', 4); },
  },
  heart: { // video 6: squash, streeetch, and it pops out of the top
    dur: 4.6, step(dt, t, a) { if (t > .55 && !a.s) { a.s = 1; Snd.pop(1.5); } if (a.who && t > 1.3 && !a.w) { a.w = 1; a.who.blush = 6; a.who.eyes = 'glad'; Crush.red(6); if (R0.ok(.6)) Bubbles.say(a.who, R0.pick(['oh!', 'that is a lot of heart for a small guy.', '<3', 'did that come out of your HEAD?'])); } }, draw(f, t) { const h = over(), T = t - .55; let i; if (t < .55) i = clawd(f, { top: 1, y: t < .3 ? 56 : 58, h: t < .3 ? 12 : 10 }); else if (T < .75) { i = clawd(f, { y: 51, h: 14, legH: 6, la: 'none', ra: 'none' }); if (!h) for (const x of [41, 51]) { f.rect(x, 48, 4, 2, 'O'); f.rect(x, 50, 4, 1, 'o'); } else { f.rect(36, 49, 4, 7, 'O'); f.rect(56, 49, 4, 7, 'O'); } } else i = clawd(f, { eyes: T < 1.4 ? 'normal' : 'glad', la: T < .9 ? 'high' : 'side', ra: T < .9 ? 'high' : 'side' });
      i.post = g => { if (T < 0 || T > 2.5) return; const cy = 42 - h - Math.min(6, T * 4); if (T < .1) return g.rect(46, 45 - h, 4, 4, '#e84242'); heartShape(g, 48, cy, T < .7 ? 9 : T < 1.2 ? 11 : 15, T < 1.6 ? 0 : T < 1.8 ? 4 : T < 2.05 ? 2 : 1); }; return i; },
  },
  rose: { // video 6 again. he has been carrying this around all day
    dur: 8.4, step(dt, t, a) { if (t > 1.5 && !a.p) { a.p = 1; Snd.pop(1.2); } if (t > 2.5) Crush.red(1); if (a.who) { if (t > 3.2 && !a.q) { a.q = 1; Bubbles.say(a.who, R0.pick(['for me?', 'oh.', 'is that a rose?', 'where did you keep that?'])); } if (t > 4.9 && !a.g) { a.g = 1; a.who.hold = 'rose'; a.who.blush = 7; a.who.eyes = 'glad'; Snd.chime(1.2); W0.fx.push({ x: this.wx + 12, y: F.GY - 16, vx: 0, vy: -9, g: 0, t: 0, life: 2.6, heart: 1 }); } if (t > 6 && !a.r) { a.r = 1; Bubbles.say(a.who, R0.pick(['...thank you.', 'i will compile it a vase.', 'it is my favourite colour.', 'smooth. for a brick.'])); } } },
    draw(f, t, a) { if (t < 1.4) return clawd(f, { view: 'qr' }); if (t < 1.6) { const i = clawd(f, { y: 57, h: 11, ra: 'none' }); i.post = g => { g.rect(56, 62, 2, 5, '#ac3a37'); g.rect(57, 63, 1, 3, '#d65253'); }; return i; } if (a.g && a.who) return bashful(f, t - 4.9, -1); const up = t > 3.8 ? 2 : 0, i = clawd(f, { eyes: t > 3 && t < 3.15 ? 'blink' : 'normal', ra: up ? 'mid' : 'side' }); i.post = g => { prop(g, 'rose', 56, 51 - up - (t < 1.75 ? 1 : 0)); g.rect(56, 60 - up, 3, 4, 'O'); }; return i; }, end(a) { if (!a.who) return null; a.nextArgs = { dur: 5 }; return 'skip'; },
  },
  forage: { // video 7: spring has eggs, strawberries and mushrooms in it. this one ends with a full basket
    dur: 12, speed(t) { return t < 1 ? 0 : t < 2.6 ? 13 : t < 5.6 ? 0 : t < 7 ? 13 : t < 9.6 ? 0 : 13; }, enter(a) { a.kind = a.kind || R0.pick(isSummer() ? ['berry', 'berry', 'shroom'] : ['egg', 'berry', 'shroom']); a.c = { egg: ['#ffb0c8', '#a8d0ff', '#ffe08a', '#b8e6a0'], berry: ['#d64040', '#e2546a'], shroom: ['#b07a48', '#d6a068'] }[a.kind]; a.n = 0; },
    step(dt, t, a) { a.pick = -1; for (const [i, q] of [2.9, 3.75, 4.6, 7.2, 8.05, 8.9].entries()) { if (t > q && t < q + .75) a.pick = (t - q) / .75; if (t > q + .7 && a.n <= i) { a.n = i + 1; Snd.pop(1.1 + i * .06); } if (t > q + .25 && !a['k' + i]) { a['k' + i] = 1; burst(this.wx + 9, F.GY + 6, 4, { v: 12, up: 10, c: ['#9cc668', '#84b158'], life: .5 }); } } if (t > 10 && !a.s) { a.s = 1; if (R0.ok(.5)) Bubbles.say(this, a.kind === 'egg' ? R0.pick(['who hides eggs outside?', 'six eggs. zero chickens.', 'found your easter eggs.']) : a.kind === 'berry' ? R0.pick(['snacks: acquired.', 'one for the basket. one for me.', 'organic. free range.']) : R0.pick(['probably edible.', 'fun guys.', 'i will not eat these.'])); } },
    draw(f, t, a) { const go = W0.speed > 2, p = a.pick, i = go ? walkPose(f, this.walked, { la: 'side', ra: 'side' }) : clawd(f, { y: p >= 0 ? 58 : 56, h: p >= 0 ? 10 : 12, ra: p < 0 ? 'side' : p < .35 ? 'low' : p < .6 ? 'high' : 'side', lookv: p >= 0 && p < .4 ? 1 : 0, eyes: t > 9.6 ? 'glad' : 'normal' }); i.post = g => { const [hx, hy] = i.lh, bx = fl(hx) - 4, by = fl(hy) + 1; prop(g, 'basket', bx, by, { c: '#8b5a2c', d: '#a06a34' }); for (let k = 0; k < Math.min(6, a.n); k++) { const c = a.c[k % a.c.length]; g.rect(bx + 1 + k, by + 4 - (k % 2), 1 + (k < 5), 1, c); g.put(bx + 1 + k, by + 3 - (k % 2), c); } if (p >= .2) { const u = (p - .2) / .8, c = a.c[a.n % a.c.length], x = lerp(58, bx + 3, u), y = lerp(66, by + 2, u) - Math.sin(Math.PI * u) * (22 + over()); g.rect(x, y, 2, 2, c); g.put(x + (u * 9 & 1), y, mixc(c, '#ffffff', .4)); } }; return i; },
  },
  fish: { // video 8: the lake is behind him, so that's where the line goes
    dur: 15.5, enter(a) { a.what = R0.w({ fish: 6, boot: 1.4, duck: 1, cable: 1 }); a.pull = R0.f(6.6, 8); this.dur = a.pull + 7; }, step(dt, t, a) { const P = a.pull; if (t > 1.6 && !a.c) { a.c = 1; Snd.gust(); } if (t > 2.1 && !a.w) { a.w = 1; Snd.splash(.3); this.ring(3); } if (t > P && !a.b) { a.b = 1; Snd.splash(.5); this.ring(8); } if (t > P + 1.9 && !a.o) { a.o = 1; Snd.splash(1); this.ring(20); } if (t > P + 3 && !a.s) { a.s = 1; Snd.pop(1.2); Bubbles.say(this, a.what === 'fish' ? R0.pick(['got one.', 'hello. you may go.', 'O(n) fish. n is one.', 'he looks busy. putting him back.']) : a.what === 'boot' ? R0.pick(['size 44. not mine.', 'a boot. it does not boot.']) : a.what === 'duck' ? 'so THIS is where you debug.' : R0.pick(['found the ethernet cable.', 'the lake was online all along.'])); } if (t > P + 5.6 && !a.z) { a.z = 1; Snd.splash(.4); this.ring(6); } },
    draw(f, t, a) {
      const P = a.pull, pull = t > P && t < P + 1.9, out = t >= P + 1.9 && t < P + 2.7, have = t >= P + 2.7, back = t > P + 5.2, bob = Math.sin(t * 2.2) > 0 ? 1 : 0, wx = 76, wy = 55 + bob; const i = pull ? clawd(f, { y: 54, h: 14, la: 'low', ra: 'none', eyes: fr(t, 400) % 3 ? 'normal' : 'focus' }) : out ? clawd(f, { view: 'ql', legs: [0, 1, 1, 0], la: 'high', ra: 'high', eyes: 'big' }) : clawd(f, { view: have ? 'front' : 'qr', eyes: have && !back && t > P + 3.4 ? 'glad' : t > 4 && t < 4.15 ? 'blink' : 'normal', la: have ? (back ? 'high' : 'side') : 'side', ra: 'side' });
      i.post = g => {
        const cap = over() > 0, hx = pull ? (cap ? 58 : 47) : out ? 58 : i.rh[0] - 1, hy = pull ? i.top - (cap ? 4 : 1) : i.rh[1], rod = [], n = 15; for (let k = 0; k < n; k++) { const b = pull ? Math.sin(k / n * 2.6) * -4 + (k > 11 ? (k - 11) * 1.6 : 0) : t > 1.4 && t < 1.7 ? -k * .5 : t > 2 && !have ? k * .12 : 0; rod.push([hx + b, hy - 3 - k]); } if (t > .5) { for (const [k, [x, y]] of rod.entries()) { g.put(x, y, '#8a83b5'); if (k % 4 === 3) g.put(x + 1, y, 'K'); } g.rect(hx, hy - 3, 1, 6, 'K'); g.rect(hx + 1, hy - 2, 3, 2, 'K'); g.rect(hx + 2, hy - 3, 2, 1, '#d2cdc8'); if (pull) g.rect(hx - 2, hy - 1, 4, cap ? 11 : 3, 'O'); }
        const [tx, ty] = rod[n - 1], L = (x0, y0, x1, y1, sag) => { for (let k = 0; k <= 26; k++) { const u = k / 26; g.put(lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(Math.PI * u) * sag, '#dcd8d0'); } };
        if (t > 1.7 && t < 2.1) L(tx, ty, lerp(tx, wx, (t - 1.7) / .4), lerp(ty - 6, wy, (t - 1.7) / .4), -7); else if (t >= 2.1 && t < P + 1.9) { L(tx, ty, wx, wy, pull ? 0 : 3); if (!pull) { g.rect(wx - 1, wy - 1, 2, 1, '#d64040'); g.put(wx - 1, wy, '#ffffff'); } }
        const W = a.what, F2 = W === 'fish' ? 'fishup' : W; if (out) { const u = (t - P - 1.9) / .8, x = lerp(wx, 33, u), y = lerp(wy, 58, u) - Math.sin(Math.PI * u) * (34 + over() * .6); if (u < .7) L(tx, ty, x + 3, y, 6); prop(g, W, x, y); } else if (have && !back) { const [lx, ly] = i.lh; prop(g, F2, lx - 2, ly - 1); } else if (back && t < P + 5.7) { const u = (t - P - 5.2) / .5; prop(g, W, lerp(34, 72, u), lerp(56, 54, u) - Math.sin(Math.PI * u) * 26); }
      }; return i;
    }, end() { this.setMode('happy', 4); },
  },
  sparkler: { // video 10: a bit of new year for the winter town
    dur: 10.5, step(dt, t, a) { if (t > 1 && !a.s) { a.s = 1; Snd.chime(1.4); } if (t > 1 && t < 8.8 && R0.ok(dt * 7)) Snd.crackle(); }, draw(f, t) {
      const lit = t > 1 && t < 9.2, front = t > 4 && t < 6.6, n = t > 8.4 ? fl((9.2 - t) * 9) : 12; if (t < .8) return clawd(f, t > .55 ? { y: 58, h: 10 } : {}); if (front) { const w = fr(t, 240) % 4, i = clawd(f, { ra: w === 1 ? 'mid' : 'side', eyes: 'normal' }); i.post = g => { const [x, y] = i.rh, d = [0, -2, -3, -1][w]; g.line(x, y, x + 5, y + d, 'K'); if (lit) sparkAt(g, x + 7, y + d - 1, t, n); }; if (lit) F.light(fl(this.x) + 20, F.GY + 2, 26, .5 + h01(fl(t * 9)) * .2); return i; }
      const i = lean(f, 1, { eyes: t > 9.4 ? 'normal' : 'glad' }), arm = i.arm; i.post = g => { arm(g); const [x, y] = i.hand; g.rect(x - 1, y - 5, 1, 5, 'K'); if (lit) sparkAt(g, x - 1, y - 7, t, n); }; if (lit) F.light(fl(this.x) + i.hand[0] - 48, F.GY + 9 - 71 + i.hand[1] - 6, 30, .6 + h01(fl(t * 9)) * .2); return i;
    }, end() { this.setMode('happy', 4); },
  },
});
Clw.ring = n => burst(Clw.wx + 28, F.GY - 7, n, { v: 14 + n, up: 8 + n, w: 4, c: ['#cfe8f8', '#8fbcd8', '#ffffff'], life: .5 });
Object.assign(CONTEXT, { hello: ['Saying hi', 'Said hi', 'waves', 1.6], present: ['Balancing a gift', 'Balanced a gift', 'gift', () => 1], rainbow: ['Unpacking a rainbow', 'Unpacked a rainbow', 'colours', () => 6], heart: ['Sending love', 'Sent love', 'heart', () => 1], rose: ['Being brave', 'Was brave', 'rose', () => 1], forage: ['Foraging', 'Foraged', 'finds', t => Math.min(6, fl(t / 1.9))], fish: ['Fishing', 'Fished', 'nibbles', .3], sparkler: ['Sparkling', 'Sparkled', 'sparks', 60] });
Object.assign(ONE, { colours: 'colour' });

// ---------------------------------------------------------------- when they happen
Object.assign(EV, {
  present() { if (nearTown() && R0.ok(.5)) { const o = ahead('xmas', 6, 40, 3.6); return book(o.x - 34, () => Clw.start('present')); } book(Clw.wx + 20, () => Clw.start('present')); },
  sparkler() { book(Clw.wx + 20, () => Clw.start('sparkler')); }, rainbow() { Clw.start('rainbow'); Bow.t = Bow.t || .01; }, heart() { Clw.start('heart'); }, forage() { Clw.start('forage'); },
  fish() { if (W0.world.val(Clw.wx + 60, 'lake', 260) < .95) return; let x = Clw.wx + 40; clearSpot(x + 26, 12); book(x, () => Clw.start('fish')); },
});
Object.assign(GAP, { present: 25, sparkler: 28, rainbow: 30, heart: 40, forage: 22, fish: 16 });
for (const k of ['present', 'sparkler']) WINTERY.add(k); for (const k of ['rainbow', 'forage', 'fish']) SPRINGY.add(k); UMB.push('hello', 'heart');
// a real one in the sky, some of the times it has rained
const Bow = { t: 0, was: 0,
  step(dt) { if (this.t > 0 && (this.t += dt) > 58) this.t = 0; const wet = W0.rain > .2; if (this.was && !wet && W0.rain < .12) { this.was = 0; if (isSpring() && W0.P.night < .1) { if (R0.ok(.6)) this.t = .01; this.his = R0.ok(.65) ? 6 : 0; } } if (wet) this.was = 1; if (this.his > 0 && (this.his -= dt) <= 0) { if (free() && !Wear.kind) Dir.run('rainbow'); else this.his = 3; } },
  draw() { const v = smooth(0, 9, this.t) * (1 - smooth(44, 58, this.t)) * (1 - W0.P.night) * .5; if (v < .02) return; const { W, GY, col, lid } = F, cx = W * .7, cy = GY + 6, R = Math.min(W * .62, GY * .82), cs = ['#ff5a5a', '#ffa04a', '#ffe66a', '#6ad08a', '#5a9aff', '#a070e0'].map(C); for (let y = Math.max(0, fl(cy - R)); y < GY - 8; y++) for (const s of [-1, 1]) { const yy = cy - y, xo = Math.sqrt(R * R - yy * yy), xi = Math.sqrt(Math.max(0, (R - 12) ** 2 - yy * yy)); for (let q = xi; q < xo; q++) { const x = fl(cx + s * q); if (x < 0 || x >= W) continue; const k = y * W + x; if (lid[k] !== 5) continue; const d = R - Math.hypot(q, yy), b = fl(d / 2 + (bay(x, y) - .5) * .7); if (b >= 0 && b < 6) col[k] = mixc(col[k] | 0xff000000, cs[b], v); } } },
};
