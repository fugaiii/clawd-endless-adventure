'use strict';
/* season: which one it is, how much has melted, and what that does to the ground, the light and the sprites.
   g is "how green": 0 = deep winter, 1 = full spring, in between = snow patches and the first flowers. it belongs to a stretch of road, not to the page.
   heat is the second number: 0 = spring, 1 = high summer. it only means something where it's green */
const Season = {
  list: ['winter', 'spring', 'summer'],
  zone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } },
  SOUTH: /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Apia|Port_Moresby|Noumea|Efate|Tahiti|Rarotonga)|^America\/(Argentina\/|Buenos_Aires|Sao_Paulo|Montevideo|Santiago|Punta_Arenas|Asuncion|La_Paz|Lima|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Bahia|Recife|Fortaleza|Maceio|Araguaina|Belem|Catamarca|Cordoba|Mendoza|Rosario)|^Africa\/(Johannesburg|Maputo|Harare|Windhoek|Gaborone|Lusaka|Maseru|Mbabane|Lubumbashi|Blantyre|Luanda|Dar_es_Salaam|Bujumbura|Kigali)|^Indian\/(Mauritius|Reunion|Antananarivo|Mayotte|Comoro)|^Atlantic\/(Stanley|St_Helena|South_Georgia)|^Asia\/(Jakarta|Makassar|Jayapura|Dili)|^Brazil\//,
  south() { return Cfg.hemi === 2 || (Cfg.hemi !== 1 && this.SOUTH.test(this.zone())); },
  // the calendar: spring comes in the two weeks around 1 march. summer in the two weeks around 1 june. until autumn exists, summer stays until mid october and then the snow returns. the south is six months off
  month(t) { const d = new Date(t), len = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return (d.getMonth() + (d.getDate() - 1 + d.getHours() / 24) / len + (this.south() ? 6 : 0)) % 12; },
  heat(t = Clock.now()) { const m = this.month(t), w = 7 / 30.5; return clamp((m - 5 + w) / (2 * w)) * (m < 10 ? 1 : 0); },
  green(t = Clock.now()) { const m = this.month(t), w = 7 / 30.5; return m < 6 ? clamp((m - 2 + w) / (2 * w)) : 1 - clamp((m - 9.5 + w) / (2 * w)); },
  now() { const c = Cfg.season, g = c ? +(c > 1) : this.green(), heat = c ? +(c > 2) : this.heat(); return { id: g < .5 ? 'winter' : heat >= .5 ? 'summer' : 'spring', g, heat }; },
  id() { return !isSpring() ? 'winter' : isSummer() ? 'summer' : 'spring'; },   // where he's walking right now
  // the winter day is what's written in KEYS. spring gets up earlier and goes to bed later, summer even more so
  WARP: [[0, 0], [4.9, 6], [6.2, 7.5], [9, 9.6], [12.6, 12], [17, 14.8], [18.3, 16.2], [19.3, 17.3], [20.6, 18.6], [22, 20], [24, 24]],
  WARP2: [[0, 0], [3.7, 5.4], [4.7, 6.6], [5.7, 7.5], [7.4, 9], [12.8, 12], [18.4, 14.6], [20.3, 16.2], [21.4, 17.3], [22.4, 18.6], [23.3, 20], [24, 24]],
  bent(h, W) { let i = 0; while (i < W.length - 2 && W[i + 1][0] <= h) i++; return lerp(W[i][1], W[i + 1][1], (h - W[i][0]) / (W[i + 1][0] - W[i][0])); },
  warp(h, g, heat = 0) { if (g <= 0) return h; const v = lerp(h, this.bent(h, this.WARP), g); return heat > 0 ? lerp(v, this.bent(h, this.WARP2), heat * g) : v; },
  sunset(g = W0.g, heat = W0.heat || 0) { return lerp(lerp(16.8, 18.8, g), 20.7, heat * g); },
};

// ---------------------------------------------------------------- melting. see Spr.cover in core.js: sprites remember what their snow lies on
const GRASS = ['#b4d67c', '#9cc668', '#84b158', '#6c994b', '#567f3f'], EARTH = ['#d9bf93', '#c9ab7e', '#b5956b', '#9c7d59'], PAVE = ['#b9bccb', '#a8abbd', '#9497ab', '#7f8298'], TAR = ['#5d5f74', '#525469', '#484a5e'];
const GRASS2 = ['#c9d873', '#adc75c', '#8fb04c', '#729643', '#587b3a'], SAND = ['#fdeec6', '#f6e0ac', '#ecd093', '#dcbb7a', '#c7a263'];   // summer grass, and what a beach is made of
const FLOWERS = [['#ff8fa8', '#ffd34e', '#ffffff'], ['#ffffff', '#ffe25c', '#b58aea'], ['#ffd34e', '#ff9a4e', '#ffffff'], ['#8fb4ff', '#ffffff', '#ff9ac4'], ['#e2546a', '#ffd34e', '#ffb0c4']];
function melt(s, g) { if (s.un && g > 0) { const w = s.w, sd = s.w * 31 + s.h; for (let i = 0; i < s.px.length; i++) if (SNOWY.has(s.px[i]) && (g >= 1 || noise2((i % w) / 4, fl(i / w) / 3, sd, 64) < g * 1.25 - .12)) s.px[i] = s.un[i]; } s.un = null; }
// small wrap-around tiles for the ground: how long snow stays lying around, blades of grass, and where the flowers stand
const patchTile = (() => { const w = 256, h = 64, d = new Float32Array(w * h); let lo = 1, hi = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (const [q, p, a] of [[32, 9, .62], [12, 4, .38]]) { const i = fl(x / q), j = fl(y / p), f = smooth(0, 1, x / q - i), k = smooth(0, 1, y / p - j), P = Math.ceil(w / q); v += a * lerp(lerp(h01(i, j, 71), h01((i + 1) % P, j, 71), f), lerp(h01(i, j + 1, 71), h01((i + 1) % P, j + 1, 71), f), k); } d[y * w + x] = v; lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < d.length; i++) d[i] = (d[i] - lo) / (hi - lo); return d; })();
const grassTile = (() => { const r = new Rng(21), w = 256, h = 64, d = new Uint8Array(w * h); for (let i = 0; i < 520; i++) { const x = r.i(0, w - 1), y = r.i(1, h - 1), v = r.ok(.6) ? 1 : 2; d[y * w + x] = v; if (r.ok(.6)) d[(y - 1) * w + x] = v; if (r.ok(.3)) d[y * w + (x + 1) % w] = v; } return d; })();
const flowerTile = (() => { const r = new Rng(34), w = 256, h = 64, rank = new Float32Array(w * h).fill(9), col = new Uint8Array(w * h); for (let i = 0; i < 260; i++) { const x = r.i(1, w - 2), y = r.i(2, h - 2), q = r.n(), c = r.i(0, 2), big = r.ok(.35); const put = (a, b, k) => { rank[b * w + a] = q; col[b * w + a] = k; }; put(x, y, c + 1); if (big) { put(x - 1, y, c + 1); put(x + 1, y, c + 1); put(x, y - 1, c + 1); put(x, y + 1, c + 1); put(x, y, 4); } else put(x, y + 1, 5); } return { rank, col }; })();
const GR = GRASS.map(C), GR2 = GRASS2.map(C), SD = SAND.map(C), EA = EARTH.map(C), PV = PAVE.map(C), TA = TAR.map(C), FC = FLOWERS.map(f => [0, ...f.map(C), C('#ffe25c'), C('#567f3f')]), PETAL = [C('#ffd3e0'), C('#f7a9c2')], PETAL2 = [C('#dccbfa'), C('#b79ae8')], SUGAR = ['#ff6a7a', '#7ad0a0', '#ffd34e', '#8ab4ff', '#c08aee'].map(C);
