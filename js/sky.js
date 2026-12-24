'use strict';
/* sky: time of day, dithered gradients, stars, moon, sun, clouds, aurora and the far mountains */
// hour: [top, mid, horizon, mountain lit, mountain shade, treeline, ambient light 0..1, haze, stars, lamps]
const KEYS = [
  [0, '#090c22', '#131a47', '#26376f', '#6f80c0', '#4a5896', '#1f2c58', [.66, .73, .95], '#2c3c78', 1, 1],
  [5.4, '#0c102b', '#1a2256', '#374684', '#7484c4', '#4d5b9a', '#24315f', [.67, .74, .95], '#36467f', 1, 1],
  [6.6, '#1f2a60', '#5a4f92', '#c07f98', '#a58ec4', '#6d659c', '#3a3d70', [.76, .72, .90], '#8d6f9c', .45, .85],
  [7.5, '#40599c', '#b68bb0', '#ffbf94', '#e6b0b8', '#8f80ae', '#565a8a', [.98, .84, .84], '#d9a4a8', 0, .3],
  [9, '#5b92d0', '#a3c6ea', '#f3e3d6', '#dbe4f2', '#9db0d4', '#6d86aa', [1, .98, .96], '#c9d7ea', 0, 0],
  [12, '#5a9ade', '#97c5ee', '#d9ecf8', '#e6eef8', '#a6bcdd', '#7391b0', [1, 1, 1], '#cfe0f0', 0, 0],
  [14.6, '#5f97d6', '#b0c6e2', '#f8e2c0', '#f0e2d8', '#a9b0d0', '#7a8caa', [1, .96, .88], '#d8d4d4', 0, 0],
  [16.2, '#454f98', '#b9799c', '#ffae72', '#f0a896', '#8f6f9c', '#5c5482', [.98, .80, .76], '#d08f8c', 0, .35],
  [17.3, '#232a66', '#6d4a90', '#ea7c74', '#a884b8', '#665a94', '#383767', [.76, .68, .88], '#7e5c90', .35, .9],
  [18.6, '#0f1436', '#28306f', '#58559a', '#7f84c6', '#515798', '#262e5e', [.69, .72, .94], '#40457f', .85, 1],
  [20, '#090c22', '#131a47', '#26376f', '#6f80c0', '#4a5896', '#1f2c58', [.66, .73, .95], '#2c3c78', 1, 1],
  [24, '#090c22', '#131a47', '#26376f', '#6f80c0', '#4a5896', '#1f2c58', [.66, .73, .95], '#2c3c78', 1, 1],
];
const rgbOf = c => { c = C(c); return [c & 255, c >> 8 & 255, c >> 16 & 255]; };
const packA = a => pack(clamp(rnd(a[0]), 0, 255), clamp(rnd(a[1]), 0, 255), clamp(rnd(a[2]), 0, 255));
function paletteAt(h, st, over, g = 0, heat = 0) {
  h = mod(Season.warp(mod(h, 24), g, heat), 24); let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++;
  const A = KEYS[i], B = KEYS[i + 1], t = smooth(A[0], B[0], h), P = { h };
  const m = k => mixc(A[k], B[k], t), night = lerp(A[9], B[9], t);
  const tn = c => mixc(c, st.nightTint, night * .3);     // each world leans its nights a slightly different colour
  const grey = mixc('#1c2340', '#c3ccdc', 1 - night), ov = c => over > 0 ? mixc(c, grey, over * .55) : c;
  P.top = ov(tn(m(1))); P.mid = ov(tn(m(2))); P.hor = ov(tn(m(3))); P.mtL = ov(tn(m(4))); P.mtS = ov(tn(m(5))); P.hill = tn(m(6));
  P.stars = night * (1 - over * .8); P.lamp = lerp(A[10], B[10], t); P.night = night;
  const a = A[7].map((v, k) => lerp(v, B[7][k], t) * (1 - over * .06)), hz = rgbOf(ov(m(8)));
  if (g > 0) { const gr = packA([118 * a[0], 158 * a[1], 104 * a[2]]); P.hill = mixc(P.hill, gr, .5 * g); P.mtS = mixc(P.mtS, gr, .16 * g); P.mtL = mixc(P.mtL, gr, .1 * g); P.leaf = packA([150 * a[0], 190 * a[1], 116 * a[2]]); }
  if (heat > 0) { const d = smooth(7.6, 9.6, h) * (1 - smooth(13.6, 15.6, h)) * heat * (1 - over * .7); P.top = mixc(P.top, '#2f86e0', .42 * d); P.mid = mixc(P.mid, '#7cc6f4', .4 * d); P.hor = mixc(P.hor, '#fdf0cf', .3 * d); P.hill = mixc(P.hill, packA([84 * a[0], 140 * a[1], 84 * a[2]]), .3 * heat); }   // summer: a deeper blue, a pale hot horizon
  P.a = a; P.haze = ov(m(8)); P.over = over; P.heat = heat;
  P.amb = [null, [...a, ...hz, .0, 1], [a[0] * .92, a[1] * .94, a[2], ...hz, .34, .7], [a[0], a[1], a[2], ...hz, .5, .5]];
  P.alt = st.altLight; P.iceF = mixc(P.mid, packA([190 * a[0], 215 * a[1], 240 * a[2]]), .55); P.iceHi = mixc(P.iceF, '#ffffff', .35);
  P.snowF = packA([255 * a[0], 255 * a[1], 255 * a[2]]); P.smoke = mixc(packA([215 * a[0], 220 * a[1], 240 * a[2]]), P.mid, .25);
  P.lut = []; const N = 30; for (let k = 0; k <= N; k++) { const q = k / N; P.lut.push((q < .55 ? mixc(P.top, P.mid, q / .55) : mixc(P.mid, P.hor, (q - .55) / .45)) >>> 0); }
  P.mt = [0, mixc(P.mtL, P.hor, .18), mixc(P.mtS, P.hor, .18), mixc(P.snowF, P.hor, .22), mixc(P.mtL, P.hor, .1), mixc(P.mtS, P.hor, .62)];
  P.mt2 = [0, mixc(P.mtS, P.hill, .25), mixc(P.mtS, P.hill, .62), mixc(P.snowF, P.mtS, .35), mixc(P.mtL, P.mtS, .6), mixc(P.hill, P.hor, .45)];
  P.tl = [0, mixc(P.hill, P.haze, .12), mixc(P.hill, P.snowF, .34), mixc(P.hill, P.haze, .45), mixc(P.hill, P.snowF, .62)];
  if (g > 0) { P.tl[2] = mixc(P.tl[2], mixc(P.hill, P.leaf, .5), g); P.tl[3] = mixc(P.tl[3], mixc(P.hill, P.haze, .4), g); P.tl[4] = mixc(P.tl[4], mixc(P.hill, P.leaf, .7), g); }
  P.cl = [0, mixc(mixc(P.snowF, P.hor, .45), P.mid, .18 + night * .46), mixc(mixc(P.mid, P.hor, .5), P.snowF, .05 + .14 * (1 - night)), mixc(mixc(P.snowF, P.hor, .22), P.mid, .06 + night * .44)];
  GLASS = [mixc('#5f7698', P.hor, .25), mixc('#a9c2dc', P.hor, .3)];
  return P;
}
// craters, traced by feel
const MOON = [[-4, -4, 2.4], [2, -3, 3.2], [-1, 3, 2.2], [5, 3, 2], [-6, 1.5, 1.3], [1, 7, 1.4], [6, -6, 1.2]];
const Sky = {
  buf: null, at: -99, key: '',
  body(P) { // where the moon and the sun are
    const { W, GY } = F, u = mod(P.h - 16.5, 24) / 15.5, v = (P.h - 7) / 9.6;
    const arc = (q, lo, hi, k) => ({ x: W * (.95 - (lo > .67 ? .67 : .9) * q), y: GY * lerp(lo, hi, Math.sin(Math.PI * clamp(q))), q, k }), low = Math.max(.7, 1 - 26 / GY);   // the sun goes down behind the trees, and fades at the very edge
    return { moon: u >= 0 && u <= 1 ? arc(u, .66, .24, 1) : null, sun: v >= -.05 && v <= 1.05 ? arc(v, low, .22, smooth(-.05, .04, v) * (1 - smooth(.96, 1.05, v))) : null };
  },
  draw(P, st, t) {
    const { W, H, GY } = F, key = W + 'x' + H + ':' + P.h.toFixed(3) + ':' + P.over.toFixed(2) + ':' + (P.heat || 0).toFixed(1);
    if (!this.buf || this.buf.length !== W * H || this.key !== key) { this.key = key; this.render(P, st); }
    F.col.set(this.buf); F.lid.fill(5);
    const sky = GY - 18;
    if (P.stars > .05) for (const s of st.stars) {
      const x = fl(s.x * W), y = fl(s.y * sky), bg = this.buf[y * W + x]; if (this.hot[y * W + x]) continue;
      const tw = Math.sin(t * s.f + s.p), a = P.stars * (.55 + .45 * tw); if (a < s.d) continue;
      const c = mixc(bg, s.c, clamp(a * 1.25)); F.put(x, y, c, 5);
      if (s.k === 1 && tw > .2) { const d = mixc(bg, s.c, a * .55); F.put(x - 1, y, d, 5); F.put(x + 1, y, d, 5); F.put(x, y - 1, d, 5); F.put(x, y + 1, d, 5); }
    }
  },
  render(P, st) {
    const { W, H, GY } = F, n = W * H; if (!this.buf || this.buf.length !== n) { this.buf = new Uint32Array(n); this.hot = new Uint8Array(n); } const b = this.buf, hot = this.hot; hot.fill(0);
    const N = P.lut.length - 1, B = this.body(P); this.pos = B;
    for (let y = 0; y < H; y++) { const q = clamp(y / (GY - 6)) ** 1.15 * N; for (let x = 0; x < W; x++) b[y * W + x] = P.lut[Math.min(N, fl(q + bay(x, y)))]; }
    const halo = (o, R, c, pow) => { const cc = rgbOf(c); for (let y = Math.max(0, fl(o.y - R)); y < Math.min(H, o.y + R); y++) for (let x = Math.max(0, fl(o.x - R)); x < Math.min(W, o.x + R); x++) { const d = Math.hypot(x - o.x, y - o.y) / R; if (d >= 1) continue; const a = fl((1 - d) ** 2 * pow * 7 + bay(x, y)) / 7; if (!a) continue; const p = b[y * W + x]; b[y * W + x] = pack(lerp(p & 255, cc[0], a), lerp(p >> 8 & 255, cc[1], a), lerp(p >> 16 & 255, cc[2], a)); } };
    const veil = 1 - P.over * .75;
    if (B.sun && B.sun.k > .02) { const s = B.sun, veil = (1 - P.over * .75) * s.k; halo(s, 62, mixc('#fff3c8', P.hor, .3), .75 * veil); for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y < 60) { const X = fl(s.x + x), Y = fl(s.y + y), bg = X >= 0 && Y >= 0 && X < W && Y < H ? b[Y * W + X] : P.mid; set(X, Y, mixc(bg, x + y > 6 ? '#ffe39a' : '#fff6d8', veil)); } }
    if (B.moon && P.night > .02) {
      const m = B.moon, R = st.moonR, vis = clamp(P.night * 1.6) * veil, base = st.moonC; halo(m, R * 4.4, base, .5 * vis);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        if ((x + .5) ** 2 + (y + .5) ** 2 > R * R) continue; if (st.phase && (x + .5 - st.phase * R) ** 2 + (y + .5 + 2) ** 2 < R * R * .92) { continue; }
        let c = x + y > R * .75 ? mixc(base, '#8a86a0', .22) : base; for (const [cx, cy, cr] of MOON) if (Math.hypot(x - cx * R / 12, y - cy * R / 12) < cr * R / 12) c = mixc(base, '#a89c86', .38);
        set(m.x + x, m.y + y, mixc(P.mid, c, vis));
      }
    }
    function set(x, y, c) { x = fl(x); y = fl(y); if (x < 0 || y < 0 || x >= W || y >= H) return; b[y * W + x] = c; hot[y * W + x] = 1; }
  },
  aurora(P, st, t, amt) {
    if (amt < .03 || P.stars < .1) return; const { W, GY } = F, A = W0.aurC || st.aurora.map(rgbOf), amtS = amt * P.stars;
    for (let x = 0; x < W; x++) for (let k = 0; k < 2; k++) {
      const u = x / 46 + t * .018 * (k ? -1 : 1), base = GY * (.52 - k * .16) + Math.sin(u * 1.7 + k * 2) * 9 + (noise(u * 2.2, 40 + k) - .5) * 20;
      const len = 18 + noise(x / 9 + t * .12, 50 + k) * 34, pw = noise(x / 5 + t * .25, 60 + k) * .7 + noise(u * 1.3, 61 + k) * .6;
      for (let j = 0; j < len; j++) { const y = fl(base - j); if (y < 0) break; const q = j / len, a = fl(amtS * pw * (q < .1 ? q * 10 : 1 - q) * .75 * 6 + bay(x, y)) / 6; if (a <= 0) continue; const i = y * W + x; if (this.hot[i]) continue; const p = F.col[i], c = q < .5 ? 0 : 1; F.col[i] = pack(lerp(p & 255, A[c][0], a), lerp(p >> 8 & 255, A[c][1], a), lerp(p >> 16 & 255, A[c][2], a)); }
    }
  },
};

// ---------------------------------------------------------------- index sprites for things whose colours change with the hour
class Idx { constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h); } set(x, y, v) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = v; } }
F.blitIdx = function (s, x, by, pal, lid = 5, fade = 1) { const W = this.W, H = this.H; for (let j = 0; j < s.h; j++) { const yy = by - s.h + j; if (yy < 0 || yy >= H) continue; for (let i = 0; i < s.w; i++) { const v = s.d[j * s.w + i], xx = x + i; if (!v || xx < 0 || xx >= W || (fade < 1 && bay(i, j) > fade)) continue; const k = yy * W + xx; this.col[k] = pal[v]; this.lid[k] = lid; } } };

// ---------------------------------------------------------------- clouds. the sky picks a mood and slowly drifts to another one
// kinds: clear, puffs (small and round), cumulus (big cauliflowers), cirrus (thin high streaks), mackerel (a whole ceiling of little clumps), sheet (soft overcast)
function noise2(x, y, sd, px) { const i = fl(x), j = fl(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = mod(i, px), b = mod(i + 1, px); return lerp(lerp(h01(a, j, sd), h01(b, j, sd), u), lerp(h01(a, j + 1, sd), h01(b, j + 1, sd), u), v); }
function cloudSpr(r, kind) { // 1 lit, 2 shade, 3 highlight. a skyline of domes, bubbled over, on a soft bottom
  const sh = kind === 'cumulus' ? r.w({ heap: 3, castle: 3, wide: 2.4, bun: 2 }) : kind, [w, H] = { heap: [r.i(58, 96), r.i(22, 34)], castle: [r.i(64, 112), r.i(28, 44)], wide: [r.i(90, 140), r.i(14, 22)], bun: [r.i(36, 60), r.i(14, 22)], flat: [r.i(60, 130), r.i(5, 9)], puffs: [r.i(20, 46), r.i(7, 14)] }[sh];
  const pad = 8, s = new Idx(w + pad * 2, H + pad * 2), base = H + pad, bl = [], sd = r.i(0, 1e6), T = [];
  for (let i = 0, n = { heap: 2, castle: r.i(2, 4), wide: r.i(3, 5), flat: r.i(3, 6) }[sh] || 1; i < n; i++) T.push([n === 1 ? r.f(.38, .62) : (i + r.f(.3, .7)) / n, r.f(.45, 1), r.f(.75, 1.25) * (n === 1 ? .46 : .72 / n + .1)]); T[r.i(0, T.length - 1)][1] = 1;
  if (sh === 'flat') { // a thin streak: a few long lenses lying across each other, thinning out at both ends
    const n = T.length + 1, q = i => h01(i, sd, 5), len = []; for (let i = 0; i < n; i++) { const hw = w * (i ? .13 + .12 * q(i) : .3), hh = i ? 1.6 + q(i + 20) * 1.6 : Math.max(3, H * .5); len.push([pad + (i ? hw + (w - hw * 2) * q(i + 40) : w / 2), base - H * .42 + (i ? (q(i + 60) - .55) * H * .5 : 0), hw, hh]); }
    for (const [cx, cy, hw, hh] of len) for (let x = fl(cx - hw); x <= cx + hw; x++) { const u = (x + .5 - cx) / hw, e = 1 - u * u; if (e <= 0) continue; const a = e ** 1.15, up = hh * a * (.6 + .8 * h01(x >> 2, sd, 7)), dn = hh * a * (.35 + .4 * h01(x >> 3, sd, 8)); for (let y = fl(cy - up); y < cy + dn; y++) { const v = (y - cy) / (hh || 1); if (bay(x, y) > (1 - Math.abs(u)) * 3.4) continue; s.set(x, y, v < -.45 && bay(x, y) < .7 ? 3 : v + (bay(x, y) - .5) * .5 < .12 ? 1 : 2); } }
    return s;
  }
  const env = u => { let m = 0; for (const [c, h, q] of T) { const d = (u - c) / q; if (Math.abs(d) < 1) m = Math.max(m, h * Math.cos(d * Math.PI / 2) ** .8); } const e = Math.min(u, 1 - u) * 5; return (u < T.at(0)[0] || u > T.at(-1)[0] ? m : Math.max(m, .16)) * Math.min(1, Math.sqrt(Math.max(0, e))); };
  const lump = sh === 'flat' ? 2.6 : sh === 'puffs' ? 3.4 : 5; for (let x = 0; x <= w; x += lump * r.f(.55, 1)) { const u = x / w, h = env(u) * H; if (h < 1.5) continue; for (let y = h; y > 0; y -= lump * r.f(.9, 1.5)) { const R = clamp(lump * r.f(.7, 1.35) * (.72 + .5 * h / H), 1.6, Math.max(2, h * .62)); bl.push([pad + x + r.f(-1.5, 1.5), base - Math.max(R * .8, y - R * .75), R]); } }
  bl.sort((a, b) => a[1] - b[1]);   // lower lumps sit in front
  for (const [cx, cy, R] of bl) for (let y = fl(cy - R); y <= cy + R; y++) for (let x = fl(cx - R); x <= cx + R; x++) {
    const dx = (x + .5 - cx) / R, dy = (y + .5 - cy) / R; if (dx * dx + dy * dy > 1 || y >= base + (h01(x >> 1, sd) < .4 ? 1 : 0)) continue;
    const up = clamp((base - y) / H), l = (-dx * .42 - dy * .8) * .62 + up * .95 - .28 + (bay(x, y) - .5) * .34; s.set(x, y, l > .72 ? 3 : l > .2 ? 1 : 2);
  }
  return s;
}
const Clouds = {
  tex: {}, done: {}, key: '', clear: 0, kinds: { clear: 3, puffs: 3, cumulus: 2.4, cirrus: 2, mackerel: 2, sheet: 1 }, force: null, cur: {},
  pick(k, seed) { return new Rng(hash(seed, k, 777)).w(this.kinds); },
  step(dt, seed) { // about seven minutes per mood, with a long crossfade
    const T = 430, u = W0.t / T + (seed % 997) / 7, k = fl(u), f = smooth(.74, 1, u - k), a = this.force || this.pick(k, seed), b = this.force || this.pick(k + 1, seed), want = {}; this.clear = Math.max(0, this.clear - dt); const c = this.clear > 0 ? 0 : 1;
    want[a] = (want[a] || 0) + (1 - f) * c; want[b] = (want[b] || 0) + f * c; want.sheet = Math.max(want.sheet || 0, W0.over); for (const q of ['puffs', 'cumulus', 'cirrus', 'mackerel']) if (want[q]) want[q] *= 1 - W0.over;
    for (const q in this.kinds) { const v = this.cur[q] || 0, w = want[q] || 0; this.cur[q] = this.snap ? w : v + clamp(w - v, -dt * .07, dt * .07); } this.snap = 0;
  },
  field(kind) { // wrap-around density tiles, made the first time they're needed
    const { GY } = F, key = GY + ':' + W0.st.seed; if (this.key !== key) { this.key = key; this.tex = {}; } if (this.tex[kind]) return this.tex[kind];
    const w = 384, h = GY, d = new Uint8Array(w * h), sd = (W0.st.seed & 0xffff) + kind.length * 31;
    for (let y = 0; y < h; y++) {
      const v = y / h, far = kind === 'mackerel' ? 1 + v * 1.4 : 1;   // clumps shrink towards the horizon
      for (let x = 0; x < w; x++) {
        let q; if (kind === 'mackerel') { // a jittered grid of little round clumps, thinned out by one big slow noise
          const n = Math.max(6, rnd(w / (17 / far))), cw = w / n, ch = 9.5 / far, gx = x / cw, gy = y / ch + v * 2; q = 0;
          for (let b = fl(gy) - 1; b <= fl(gy) + 1; b++) for (let a = fl(gx) - 1; a <= fl(gx) + 1; a++) { const A = mod(a, n), jx = a + .5 + (b & 1) * .5 + (h01(A, b, sd) - .5) * .7, jy = b + .5 + (h01(A, b, sd + 1) - .5) * .6, R = .42 + .3 * h01(A, b, sd + 2), d = Math.hypot(gx - jx, (gy - jy) * .92) / R; q = Math.max(q, 1.05 - d * .62); }
          q = q * .74 + (noise2(x / 48, y / 30, sd + 2, 8) - .5) * .95 + .06;
        }
        else if (kind === 'cirrus') { const sl = x + y * 1.6; q = noise2(sl / 24, y / 3.2, sd, 16) * .34 + noise2(sl / 64, y / 9, sd + 1, 6) * .5 + noise2(x / 96, y / 40, sd + 2, 4) * .32 - .08; }
        else q = noise2(x / 48, y / 13, sd, 8) * .5 + noise2(x / 16, y / 6, sd + 1, 24) * .2 + noise2(x / 128, y / 34, sd + 2, 3) * .4;
        d[y * w + x] = clamp(q) * 255;
      }
    } return this.tex[kind] = { w, h, d };
  },
  layer(kind, amt, cover, soft, P, speed) {
    // the clouds crawl, so each layer is only worked out again when it has moved a pixel or the light has changed
    const key = [F.W, F.GY, fl(W0.cam * .018 + W0.clouds * speed), rnd(amt * 60), P.h.toFixed(2), P.over.toFixed(1), W0.st.seed].join(), old = this.done[kind] || (this.done[kind] = {}); let B = old.px;
    if (old.key === key) { for (let i = 0; i < B.length; i++) if (B[i]) { F.col[i] = B[i]; F.lid[i] = 5; } return; }
    if (!B || B.length !== F.W * F.GY) B = old.px = new Uint32Array(F.W * F.GY); else B.fill(0); old.key = key;
    const { W, GY } = F, T = this.field(kind), th = lerp(1, 1 - cover, amt), off = fl(W0.cam * .018 + W0.clouds * speed), M = Sky.pos && (Sky.pos.moon || Sky.pos.sun), lit = kind === 'cirrus' ? mixc(P.cl[1], P.mid, .32) : P.cl[1], sh = P.cl[2], hi = P.cl[3], bot = GY * (kind === 'sheet' ? .82 : .78);
    for (let y = 0; y < bot; y++) { const fade = smooth(bot, bot * .55, y); for (let x = 0; x < W; x++) {
      const q = T.d[y * T.w + mod(x + off, T.w)] / 255, b = bay(x, y), v = q - th; if (v + (b - .5) * soft <= 0 || b > fade * (kind === 'cirrus' ? .86 : 1.02)) continue;
      const up = y > 1 ? T.d[(y - 2) * T.w + mod(x + off - 1, T.w)] / 255 : q, i = y * W + x; let c = kind === 'cirrus' ? lit : up < q - .012 ? hi : up > q + .03 ? sh : lit;
      if (M) { const d = Math.hypot(x - M.x, y - M.y); if (d < 30 && b > d / 32) c = mixc(c, st_moon(), .28 * M.k); } F.col[i] = B[i] = c; F.lid[i] = 5;
    } }
  },
  draw(P) {
    const c = this.cur, cc = W0.cam * .02 + W0.clouds, w = W0.world, pal = [0, P.cl[1], P.cl[2], P.cl[3]], { W, GY } = F;
    if (c.cirrus > .02) this.layer('cirrus', c.cirrus, .47, .15, P, .5);
    if (c.mackerel > .02) this.layer('mackerel', c.mackerel, .56, .07, P, .8);
    if (c.sheet > .02) this.layer('sheet', c.sheet, .66, .22, P, .9);
    const lay = (kind, amt, N, y0, y1, mul) => { if (amt < .03) return; const o = cc * mul; for (let i = fl((o - 170) / N); i <= fl((o + W) / N); i++) { const q = w.get('cloud', i)[kind]; if (!q) continue; const f = clamp((amt - q.t * .5) * 2.4); if (f > .02) F.blitIdx(q.s, fl(i * N + q.x - o), fl(lerp(y0, y1, q.y) * GY) + q.s.h, pal, 5, f); } };
    lay('flat', Math.max(c.puffs, c.cumulus) * .8, 190, .3, .52, .7); lay('puffs', c.puffs, 74, .04, .42, 1); lay('cumulus', c.cumulus, 150, .05, .33, 1.25);
  },
};
const st_moon = () => W0.P.night > .3 ? W0.st.moonC : '#fff6dc';

// ---------------------------------------------------------------- auroras come in flavours: [low colour, high colour]
const AURORAS = [['#5af0b0', '#7a6af0'], ['#4ae0d0', '#b05ae0'], ['#8af07a', '#3aa0f0'], ['#ff7ab8', '#7a6af0'], ['#ff5a6a', '#8a3ad0'], ['#6ab8ff', '#e0a8ff'], ['#ffd06a', '#5ae08a'], ['#5af0b0', '#ff6a9a'], ['#b8ffe0', '#4a8af0']];

// ---------------------------------------------------------------- real constellations: right ascension (hours), declination (degrees), magnitude
const CONST = {
  ORION: { s: [[5.919, 7.41, .5], [5.242, -8.20, .1], [5.419, 6.35, 1.6], [5.796, -9.67, 2.1], [5.679, -1.94, 1.7], [5.604, -1.20, 1.7], [5.533, -.30, 2.2], [5.585, 9.93, 3.4], [5.590, -5.91, 2.8]], l: [[0, 7], [7, 2], [0, 4], [2, 6], [6, 5], [5, 4], [4, 3], [6, 1], [3, 1]] },
  'BIG DIPPER': { s: [[11.062, 61.75, 1.8], [11.031, 56.38, 2.4], [11.897, 53.69, 2.4], [12.257, 57.03, 3.3], [12.900, 55.96, 1.8], [13.399, 54.93, 2.2], [13.792, 49.31, 1.9]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]] },
  CASSIOPEIA: { s: [[.153, 59.15, 2.3], [.675, 56.54, 2.2], [.945, 60.72, 2.4], [1.430, 60.24, 2.7], [1.906, 63.67, 3.4]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  CYGNUS: { s: [[20.690, 45.28, 1.2], [20.370, 40.26, 2.2], [20.770, 33.97, 2.5], [19.750, 45.13, 2.9], [19.512, 27.96, 3.1]], l: [[0, 1], [1, 4], [3, 1], [1, 2]] },
  LEO: { s: [[10.139, 11.97, 1.4], [10.122, 16.76, 3.5], [10.333, 19.84, 2], [10.278, 23.42, 3.4], [9.879, 26.01, 3.9], [9.764, 23.77, 3], [11.235, 20.52, 2.6], [11.818, 14.57, 2.1], [11.237, 15.43, 3.3]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 0], [6, 8]] },
  GEMINI: { s: [[7.577, 31.89, 1.6], [7.755, 28.03, 1.1], [6.629, 16.40, 1.9], [6.383, 22.51, 2.9], [6.732, 25.13, 3], [7.335, 21.98, 3.5], [7.068, 20.57, 4], [6.248, 22.51, 3.3]], l: [[0, 4], [4, 3], [3, 7], [1, 5], [5, 6], [6, 2], [0, 1]] },
  TAURUS: { s: [[4.599, 16.51, .9], [5.438, 28.61, 1.7], [5.627, 21.14, 3], [4.477, 19.18, 3.5], [4.330, 15.63, 3.7], [4.011, 12.49, 3.4], [4.382, 17.54, 3.8]], l: [[1, 3], [3, 6], [6, 4], [4, 0], [0, 2], [4, 5]] },
  'CANIS MAJOR': { s: [[6.752, -16.72, -1.5], [6.378, -17.96, 2], [7.140, -26.39, 1.8], [6.977, -28.97, 1.5], [7.402, -29.30, 2.4]], l: [[1, 0], [0, 2], [2, 4], [2, 3]] },
  LYRA: { s: [[18.616, 38.78, 0], [18.835, 33.36, 3.5], [18.982, 32.69, 3.3], [18.908, 36.90, 4.3], [18.746, 37.61, 4.3]], l: [[0, 4], [4, 3], [3, 2], [2, 1], [1, 4]] },
};
Sky.stars9 = function (P, t, dt) { // fades the stars in, draws the lines one by one, names it, lets it go again
  const c = this.con; if (!c) return; c.t += dt; const D = 46; if (c.t > D) { this.con = null; return; }
  const { W, GY } = F, K = CONST[c.k];
  if (!c.p) { const ra0 = K.s.reduce((m, q) => m + q[0], 0) / K.s.length, de0 = K.s.reduce((m, q) => m + q[1], 0) / K.s.length, k = Math.cos(de0 * Math.PI / 180) * 15, pts = K.s.map(([a, d, m]) => [-(a - ra0) * k, -(d - de0), m]), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), sc = Math.min(Math.min(W * .4, 96) / w, Math.min(GY * .34, 74) / h, 7); const mo = this.pos && this.pos.moon, left = mo ? mo.x > W / 2 : true, cx = W * (W < 200 ? .5 : left ? .3 : .7), cy = mo && W < 200 ? (mo.y < GY * .3 ? GY * .5 : GY * .22) : GY * .23; const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2; c.p = pts.map(([x, y, m]) => [fl(cx + (x - mx) * sc), fl(cy + (y - my) * sc), m]); c.bot = Math.max(...c.p.map(q => q[1])); c.cx = cx; }
  const out = 1 - smooth(D - 5, D, c.t), a = P.stars * out, put = (x, y, col, al) => { if (x < 0 || y < 0 || x >= W || y >= GY) return; const i = y * W + x; F.col[i] = mixc(F.col[i] | 0xff000000, col, clamp(al)); F.lid[i] = 5; };
  K.l.forEach(([u, v], n) => { const q = smooth(5 + n * .9, 6.4 + n * .9, c.t); if (!q) return; const [x0, y0] = c.p[u], [x1, y1] = c.p[v], N = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 2; i < N * q - 1; i++) if (i % 2) put(rnd(lerp(x0, x1, i / N)), rnd(lerp(y0, y1, i / N)), '#9ab8ff', .55 * a); });
  c.p.forEach(([x, y, m], n) => { const q = smooth(n * .35, 2.4 + n * .35, c.t) * a, tw = .82 + .18 * Math.sin(t * 2.3 + n * 2), z = (m < 1.3 ? 1 : m < 2.6 ? .7 : .3); put(x, y, '#ffffff', q); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i, y + j, '#dfe9ff', q * z * tw); if (m < .6) for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) put(x + i, y + j, '#cfe0ff', q * .5 * tw); });
  const na = smooth(6 + K.l.length * .9, 9 + K.l.length * .9, c.t) * a * .75; if (na > .02) { let x = fl(c.cx - textW3(c.k) / 2); for (const ch of c.k) { const g = FONT3[ch]; g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') put(x + i, c.bot + 5 + j, '#c8d8ff', na); }); x += g[0].length + 1; } }
};
