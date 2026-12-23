'use strict';
/* core: seeded randomness, colours, sprites, the tiny font and the software renderer.
   Everything is drawn on a low-res grid (1 cell = 1 Clawd pixel) and scaled up by a whole number. */
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const fl = Math.floor, rnd = Math.round;

// ---------------------------------------------------------------- randomness
function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function hash(...n) { let h = 374761393; for (const v of n) { h = Math.imul(h ^ (v | 0), 2654435761); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; } return h >>> 0; }
class Rng {
  constructor(seed) { this.s = seed >>> 0; for (let i = 0; i < 3; i++) this.n(); }
  n() { let t = this.s = (this.s + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  f(a, b) { return a + (b - a) * this.n(); }
  i(a, b) { return fl(this.f(a, b + 1)); }
  ok(p) { return this.n() < p; }
  pick(a) { return a[fl(this.n() * a.length)]; }
  w(o) { let s = 0; for (const k in o) s += o[k]; let v = this.n() * s; for (const k in o) { v -= o[k]; if (v < 0) return k; } return Object.keys(o)[0]; }
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = this.i(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }
}
const h01 = (...n) => hash(...n) / 4294967296;
function noise(x, seed) { const i = fl(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h01(i, seed), h01(i + 1, seed), u); }

// ---------------------------------------------------------------- colours (packed little-endian RGBA)
// alpha is a material code: 255 lit by the world, 254 always glows, 253 window (glows only when somebody's home), 252 lantern paper
const pack = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const hex = s => s.length === 4 ? hex('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]) : [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const PAL = {
  O: '#e37e52', o: '#c57047', d: '#a05434', K: '#000000', k: '#403c42', W: '#ffffff', w: '#e2e2ec', L: '#c8c6d6',
  G: '#c3bfb6', g: '#89867d', B: '#6699d0', b: '#383e81', S: '#b0d4f0', C: '#6ec8dc', Y: '#f3b34f', y: '#fad898',
  U: '#ffe25c', R: '#d64040', Z: '#ec5c76', r: '#f4a8b0', P: '#9670c8', p: '#cebaee', E: '#6ab262', e: '#3a7c46',
  N: '#92603e', n: '#623e2a', T: '#f0e0be', M: '#562731', F: '#f89438', H: '#eb6469', V: '#2c5896', m: '#8c1e2d',
  A: '#1e508a', a: '#5590cc',            // the official knit hat blues
  X: '#1c1a24', Q: '#7a4a30', q: '#b98a62', v: '#4b5a8c', x: '#2f6b4f',
};
const _cc = new Map();
function C(c) {
  if (typeof c === 'number') return c;
  let v = _cc.get(c); if (v !== undefined) return v;
  const [r, g, b] = hex(c.length === 1 ? PAL[c] : c); v = pack(r, g, b); _cc.set(c, v); return v;
}
const glow = c => ((C(c) & 0xffffff) | (254 << 24)) >>> 0;
const paper = c => ((C(c) & 0xffffff) | (252 << 24)) >>> 0;   // paper: plain in daylight, glows when the lamps are on
const win = c => ((C(c) & 0xffffff) | (253 << 24)) >>> 0;
function mixc(a, b, t) {
  a = C(a); b = C(b); const u = 1 - t;
  return pack(rnd((a & 255) * u + (b & 255) * t), rnd((a >> 8 & 255) * u + (b >> 8 & 255) * t), rnd((a >> 16 & 255) * u + (b >> 16 & 255) * t));
}
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bay = (x, y) => BAY[(y & 3) << 2 | (x & 3)];

// ---------------------------------------------------------------- the 8-row tiny font (with lowercase, so jokes land)
const FONT = {}; {
  const lo = {   // rows 2..7 unless they start with ^ (then 0..7)
    a: '.###|#..#|#..#|.###', b: '^#...|#...|###.|#..#|#..#|###.', c: '.##|#..|#..|.##', d: '^...#|...#|.###|#..#|#..#|.###',
    e: '.##.|####|#...|.###', f: '^.##|#..|###|#..|#..|#..', g: '.###|#..#|#..#|.###|...#|.##.', h: '^#...|#...|###.|#..#|#..#|#..#',
    i: '^#|.|#|#|#|#', j: '^.#|..|.#|.#|.#|.#|.#|#.', k: '^#..|#..|#.#|##.|##.|#.#', l: '^#|#|#|#|#|#', m: '####.|#.#.#|#.#.#|#.#.#',
    n: '###.|#..#|#..#|#..#', o: '.##.|#..#|#..#|.##.', p: '###.|#..#|#..#|###.|#...|#...', q: '.###|#..#|#..#|.###|...#|...#',
    r: '#.#|##.|#..|#..', s: '.##|#..|..#|##.', t: '^...|.#.|###|.#.|.#.|.##', u: '#..#|#..#|#..#|.###', v: '#.#|#.#|#.#|.#.',
    w: '#.#.#|#.#.#|#.#.#|.#.#.', x: '#.#|.#.|.#.|#.#', y: '#..#|#..#|#..#|.###|...#|.##.', z: '####|..#.|.#..|####',
  };
  const up = {
    A: '.##.|#..#|#..#|####|#..#|#..#', B: '###.|#..#|###.|#..#|#..#|###.', C: '.###|#...|#...|#...|#...|.###', D: '###.|#..#|#..#|#..#|#..#|###.',
    E: '####|#...|###.|#...|#...|####', F: '####|#...|###.|#...|#...|#...', G: '.###|#...|#.##|#..#|#..#|.###', H: '#..#|#..#|####|#..#|#..#|#..#',
    I: '###|.#.|.#.|.#.|.#.|###', J: '..##|...#|...#|...#|#..#|.##.', K: '#..#|#.#.|##..|##..|#.#.|#..#', L: '#...|#...|#...|#...|#...|####',
    M: '#...#|##.##|#.#.#|#...#|#...#|#...#', N: '#..#|##.#|##.#|#.##|#.##|#..#', O: '.##.|#..#|#..#|#..#|#..#|.##.', P: '###.|#..#|#..#|###.|#...|#...',
    Q: '.##.|#..#|#..#|#..#|#.##|.###', R: '###.|#..#|#..#|###.|#.#.|#..#', S: '.###|#...|.##.|...#|...#|###.', T: '###|.#.|.#.|.#.|.#.|.#.',
    U: '#..#|#..#|#..#|#..#|#..#|.##.', V: '#..#|#..#|#..#|#..#|.##.|.##.', W: '#...#|#...#|#...#|#.#.#|##.##|#...#', X: '#..#|#..#|.##.|.##.|#..#|#..#',
    Y: '#.#|#.#|#.#|.#.|.#.|.#.', Z: '####|...#|..#.|.#..|#...|####',
    0: '.##.|#..#|#.##|##.#|#..#|.##.', 1: '.#.|##.|.#.|.#.|.#.|###', 2: '.##.|#..#|...#|.##.|#...|####', 3: '###.|...#|.##.|...#|...#|###.',
    4: '#..#|#..#|####|...#|...#|...#', 5: '####|#...|###.|...#|...#|###.', 6: '.##.|#...|###.|#..#|#..#|.##.', 7: '####|...#|..#.|..#.|.#..|.#..',
    8: '.##.|#..#|.##.|#..#|#..#|.##.', 9: '.##.|#..#|#..#|.###|...#|.##.',
    '!': '#|#|#|#|.|#', '?': '.##.|#..#|..#.|.#..|....|.#..', '.': '.|.|.|.|.|#', ',': '..|..|..|..|.#|.#|#.', ':': '.|.|#|.|.|#', ';': '..|..|.#|..|.#|.#|#.',
    "'": '#|#|.|.|.|.', '"': '#.#|#.#|...|...|...|...', '-': '...|...|...|###|...|...', '+': '...|...|.#.|###|.#.|...', '=': '...|...|###|...|###|...',
    '/': '...#|..#.|..#.|.#..|.#..|#...', '\\': '#...|.#..|.#..|..#.|..#.|...#', '(': '.#|#.|#.|#.|#.|.#', ')': '#.|.#|.#|.#|.#|#.', '[': '##|#.|#.|#.|#.|##', ']': '##|.#|.#|.#|.#|##',
    '<': '...|..#|.#.|#..|.#.|..#', '>': '...|#..|.#.|..#|.#.|#..', '_': '....|....|....|....|....|....|####', '*': '...|#.#|.#.|#.#|...|...', '#': '.#.#.|#####|.#.#.|.#.#.|#####|.#.#.',
    '$': '..#.|.###|##..|..##|###.|.#..', '%': '#..#|...#|..#.|.#..|#...|#..#', '&': '.#..|#.#.|.#..|#.##|#.#.|.#.#', '~': '....|....|.#.#|#.#.|....|....', '^': '.#.|#.#|...|...|...|...',
    '@': '.###.|#...#|#.###|#.###|#....|.###.', '|': '#|#|#|#|#|#|#', ' ': '..|..|..|..|..|..', '♥': '.....|.#.#.|#####|#####|.###.|..#..', '{': '.##|.#.|#..|.#.|.#.|.##', '}': '##.|.#.|..#|.#.|.#.|##.',
  };
  for (const k in lo) { const s = lo[k]; FONT[k] = s[0] === '^' ? s.slice(1).split('|') : ['', '', ...s.split('|')]; }
  for (const k in up) FONT[k] = up[k].split('|');
}
// the 3x5 capitals from clawd-400 (MIT), for signs
const FONT3 = {"A":".#.|#.#|###|#.#|#.#","B":"##.|#.#|##.|#.#|##.","C":".##|#..|#..|#..|.##","D":"##.|#.#|#.#|#.#|##.","E":"###|#..|##.|#..|###","F":"###|#..|##.|#..|#..","G":".##|#..|#.#|#.#|.##","H":"#.#|#.#|###|#.#|#.#","I":"###|.#.|.#.|.#.|###","J":"..#|..#|..#|#.#|.#.","K":"#.#|#.#|##.|#.#|#.#","L":"#..|#..|#..|#..|###","M":"#.#|###|###|#.#|#.#","N":"##.|#.#|#.#|#.#|#.#","O":"###|#.#|#.#|#.#|###","P":"##.|#.#|##.|#..|#..","Q":".#.|#.#|#.#|##.|.##","R":"##.|#.#|##.|#.#|#.#","S":".##|#..|.#.|..#|##.","T":"###|.#.|.#.|.#.|.#.","U":"#.#|#.#|#.#|#.#|###","V":"#.#|#.#|#.#|#.#|.#.","W":"#.#|#.#|###|###|#.#","X":"#.#|#.#|.#.|#.#|#.#","Y":"#.#|#.#|.#.|.#.|.#.","Z":"###|..#|.#.|#..|###","0":".#.|#.#|#.#|#.#|.#.","1":".#.|##.|.#.|.#.|###","2":"##.|..#|.#.|#..|###","3":"##.|..#|.#.|..#|##.","4":"#.#|#.#|###|..#|..#","5":"###|#..|##.|..#|##.","6":".##|#..|###|#.#|###","7":"###|..#|.#.|.#.|.#.","8":"###|#.#|###|#.#|###","9":"###|#.#|###|..#|##.","!":"#|#|#|.|#",".":".|.|.|.|#",",":".|.|.|#|#",":":".|#|.|#|.","'":"#|#|.|.|.","?":"##.|..#|.#.|...|.#.","-":"...|...|###|...|...","+":"...|.#.|###|.#.|...","=":"...|###|...|###|...","/":"..#|..#|.#.|#..|#..","\\":"#..|#..|.#.|..#|..#","<":"..#|.#.|#..|.#.|..#",">":"#..|.#.|..#|.#.|#..","(":".#|#.|#.|#.|.#",")":"#.|.#|.#|.#|#.","[":"##|#.|#.|#.|##","]":"##|.#|.#|.#|##","{":".##|.#.|##.|.#.|.##","}":"##.|.#.|.##|.#.|##.","_":"...|...|...|...|###","*":"...|#.#|.#.|#.#|...","#":"#.#|###|#.#|###|#.#","$":".##|##.|.#.|.##|##.","%":"#..|..#|.#.|#..|..#","^":".#.|#.#|...|...|...","~":"....|.#.#|#.#.|....|....","@":".##.|#..#|#.##|#...|.##.","&":".#.|#.#|.#.|#.#|.##","|":"#|#|#|#|#"," ":"..|..|..|..|.."};
for (const k in FONT3) FONT3[k] = FONT3[k].split('|');
const textW3 = s => { let w = 0; for (const ch of s.toUpperCase()) w += (FONT3[ch] || FONT3['?'])[0].length + 1; return w - 1; };
const glyphW = g => g.reduce((m, r) => Math.max(m, r.length), 0);
const textW = s => { let w = 0; for (const ch of s) w += glyphW(FONT[ch] || FONT['?']) + 1; return w - 1; };
function wrapText(s, max) {
  const out = []; let cur = '';
  for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && textW(t) > max) { out.push(cur); cur = w; } else cur = t; }
  out.push(cur); return out;
}

// ---------------------------------------------------------------- sprites
const rowsOf = a => Array.isArray(a) ? a : a.trim().split('\n').map(s => s.trim());
// snow is paint on top. while Spr.track is on, a sprite remembers what lies under it, so spring can melt it off again (season.js)
const SNOWY = new Set();
class Spr {
  static track = false; static warm = false;
  cover(i) { if (!this.un) this.un = new Uint32Array(this.px.length); if (!SNOWY.has(this.px[i])) this.un[i] = this.px[i]; }
  constructor(w, h, ax = w >> 1, ay = h) { this.w = w; this.h = h; this.ax = ax; this.ay = ay; this.px = new Uint32Array(w * h); }
  clear() { this.px.fill(0); return this; }
  put(x, y, c) { x = fl(x); y = fl(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) { const i = y * this.w + x, v = c === null ? 0 : C(c); if (Spr.track && SNOWY.has(v)) this.cover(i); this.px[i] = v; } }
  get(x, y) { x = fl(x); y = fl(y); return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[y * this.w + x] : 0; }
  rect(x, y, w, h, c) {
    c = c === null ? 0 : C(c); x = fl(x); y = fl(y); w = fl(w); h = fl(h);
    const x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
    const sn = Spr.track && SNOWY.has(c); for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) { if (sn) this.cover(j * this.w + i); this.px[j * this.w + i] = c; }
  }
  box(x, y, w, h, c) { this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c); this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c); }
  rrect(x, y, w, h, c) { this.rect(x + 1, y, w - 2, h, c); this.rect(x, y + 1, w, h - 2, c); }
  disc(cx, cy, r, c) { for (let y = fl(cy - r - 1); y <= cy + r + 1; y++) for (let x = fl(cx - r - 1); x <= cx + r + 1; x++) if ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r) this.put(x, y, c); }
  line(x0, y0, x1, y1, c) {
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.put(rnd(x0 + (x1 - x0) * i / n), rnd(y0 + (y1 - y0) * i / n), c);
  }
  art(a, x, y, o = {}) {
    const rows = rowsOf(a), wm = rows.reduce((m, r) => Math.max(m, r.length), 0);
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      let ch = rows[j][i]; if (ch === '.' || ch === ' ') continue;
      if (o.map && o.map[ch] !== undefined) ch = o.map[ch]; if (ch === null) continue;
      this.put(x + (o.flip ? wm - 1 - i : i), y + j, o.glow ? glow(ch) : ch);
    }
    return this;
  }
  text(s, x, y, c = 'K') {
    for (const ch of s) { const g = FONT[ch] || FONT['?']; g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') this.put(x + i, y + j, c); }); x += glyphW(g) + 1; }
    return this;
  }
  text3(s, x, y, c = 'K') { for (const ch of s.toUpperCase()) { const g = FONT3[ch] || FONT3['?']; g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') this.put(x + i, y + j, c); }); x += g[0].length + 1; } return this; }
  blit(o, dx = 0, dy = 0) { for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const c = o.px[y * o.w + x]; if (c) this.put(x + dx, y + dy, c); } return this; }
  mirror() { const s = new Spr(this.w, this.h, this.w - this.ax, this.ay); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) s.px[y * s.w + this.w - 1 - x] = this.px[y * this.w + x]; return s; }
  rot180() { const s = new Spr(this.w, this.h, this.ax, this.ay); const n = this.px.length; for (let i = 0; i < n; i++) s.px[n - 1 - i] = this.px[i]; return s; }
}
const sprOf = (a, o = {}) => { const r = rowsOf(a), w = r.reduce((m, x) => Math.max(m, x.length), 0); const s = new Spr(w, r.length); s.art(r, 0, 0, o); return s; };

// ---------------------------------------------------------------- frame buffer
// lid = lighting id per pixel: 0 final colour, 1 main plane, 2 back row (hazy), 3 far hills, 5 sky (only picks up lamp halos)
const F = {
  W: 0, H: 0, GY: 0, x0: 0,
  size(W, H, GY) {
    this.W = W; this.H = H; this.GY = GY; const n = W * H;
    this.col = new Uint32Array(n); this.lid = new Uint8Array(n); this.lw = new Float32Array(n); this.lc = new Float32Array(n);
    this.img = new ImageData(W, H); this.out = new Uint32Array(this.img.data.buffer);
  },
  put(x, y, c, lid = 0) { x = fl(x); y = fl(y); if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; const i = y * this.W + x; this.col[i] = C(c); this.lid[i] = lid; },
  rect(x, y, w, h, c, lid = 0) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, c, lid); },
  // draw a sprite with its anchor at (x, y); sway bends the top, winOn 0..1 lights the windows
  blit(s, x, y, lid = 1, o) {
    const W = this.W, H = this.H, col = this.col, L = this.lid, px = s.px, sw = s.w;
    const flip = o && o.flip, sway = (o && o.sway) || 0, on = o && o.win !== undefined ? o.win : 1, clipX = o && o.clipX;
    const bx = fl(x) - (flip ? sw - s.ax : s.ax), by = fl(y) - s.ay;
    if (bx >= W || bx + sw < 0) return;
    const maxY = o && o.maxY !== undefined ? Math.min(H, o.maxY) : H;
    for (let j = 0; j < s.h; j++) {
      const yy = by + j; if (yy < 0 || yy >= maxY) continue;
      const dx = sway ? rnd(sway * ((s.h - j) / s.h) ** 1.6) : 0;
      for (let i = 0; i < sw; i++) {
        const c = px[j * sw + (flip ? sw - 1 - i : i)]; if (!c) continue;
        const xx = bx + i + dx; if (xx < 0 || xx >= W || (clipX && xx < clipX)) continue;
        const k = yy * W + xx, a = c >>> 24;
        if (a === 255) { col[k] = c; L[k] = lid; }
        else if (a === 252) { col[k] = c | 0xff000000; L[k] = on > .5 ? 0 : lid; }
        else if (a === 254) { col[k] = c | 0xff000000; L[k] = 0; }
        else if (on > .5) { col[k] = c | 0xff000000; L[k] = 0; }
        else { col[k] = GLASS[(i + j) % 5 === 0 ? 1 : 0]; L[k] = lid; }
      }
    }
  },
  kern: new Map(),
  // round pool of light; kind 0 = warm, 1 = the scene's cool colour
  light(x, y, r, v, kind = 0, sy = 1) {
    if (v <= .01) return;
    const W = this.W, H = this.H, B = kind ? this.lc : this.lw; x = rnd(x); y = rnd(y); if (x < -r || x > W + r) return;
    let k = this.kern.get(r); if (!k) { k = new Float32Array((r + 1) * (r + 1)); for (let j = 0; j <= r; j++) for (let i = 0; i <= r; i++) { const d = Math.hypot(i, j) / r; k[j * (r + 1) + i] = d < 1 ? (1 - d) ** 1.5 : 0; } this.kern.set(r, k); }
    const ry = fl(r * sy);
    for (let j = -ry; j <= ry; j++) {
      const yy = y + j; if (yy < 0 || yy >= H) continue; const kj = Math.min(r, rnd(Math.abs(j) / sy)) * (r + 1);
      for (let i = Math.max(-r, -x); i <= r && x + i < W; i++) { const q = k[kj + (i < 0 ? -i : i)]; if (q) B[yy * W + x + i] += q * v; }
    }
  },
  begin() { this.lw.fill(0); this.lc.fill(0); },
  // combine albedo + ambient + dithered light
  shade(P) {
    const { W, H, col, lid, lw, lc, out } = this, A = P.amb, alt = P.alt, x0 = this.x0 | 0;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      const l = lid[i], c = col[i]; if (l === 0) { out[i] = c | 0xff000000; continue; }
      let w = lw[i], k = lc[i];
      if (w > 0 || k > 0) { const b = BAY[(y & 3) << 2 | (x + x0 & 3)]; w = w > 1 ? 1 : w; w = fl(w * 6 + b) / 6; k = k > 1 ? 1 : k; k = fl(k * 6 + b) / 6; }
      let r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255;
      if (l === 5) { if (w || k) { r += w * 78 + k * alt[0] * 60; g += w * 48 + k * alt[1] * 60; b += w * 10 + k * alt[2] * 60; } }
      else {
        const a = A[l], q = a[7];
        r = r * (a[0] + w * .62 * q + k * alt[0] * .8 * q); g = g * (a[1] + w * .36 * q + k * alt[1] * .8 * q); b = b * (a[2] - w * .1 * q + k * alt[2] * .8 * q);
        const z = a[6]; if (z) { const u = 1 - z; r = r * u + a[3] * z; g = g * u + a[4] * z; b = b * u + a[5] * z; }
      }
      out[i] = 0xff000000 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r);
    }
  },
};
let GLASS = [C('#6f86a8'), C('#a9c2dc')];
