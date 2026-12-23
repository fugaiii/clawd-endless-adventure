'use strict';
/* scenery: every tree, house and lamp is generated from numbers, so no two are the same.
   Each builder returns a Spr anchored at its bottom centre; extras (lights, smoke, bulbs) are offsets from that anchor. */
const TREE_PALS = [
  ['#4f9a72', '#38805f', '#2a6450', '#1d4a40', '#143632'],   // classic green
  ['#4a94a0', '#347584', '#265b6c', '#1a4356', '#123044'],   // blue spruce
  ['#7a9c58', '#5c8046', '#45653a', '#324c30', '#223824'],   // olive
  ['#5aa68a', '#3f8a74', '#2d6c5e', '#205048', '#163a38'],   // minty
  ['#6b8f8a', '#4e716f', '#3a5658', '#2a4044', '#1c2e34'],   // frosty grey-green
];
const SNOW = ['#fffffe', '#eef3fc', '#dbe4f5', '#c3d0ea', '#aebfe0'], ICICLE = '#cfe2f7'; for (const c of [...SNOW, ICICLE]) SNOWY.add(C(c));   // (never use these for anything that isn't snow: they melt)
const BULBS = ['#ff5a5a', '#ffd34e', '#5ad17a', '#5ab4ff', '#ff8ad0'];

function pine(r, st, o = {}) {
  const h = o.h || r.i(34, 72), W = fl(o.w || h * r.f(.5, .64) * (st.treeFat || 1)) | 1, s = new Spr(W + 6, h + 1), cx = (W + 6) / 2;
  const p = o.pal || st.tree, tiers = o.tiers || clamp(rnd(h / 14), 2, 6), snow = o.snow ?? st.treeSnow, sd = r.i(0, 1e6);
  s.rect(cx - 2, h - 5, 4, 6, 'Q'); s.rect(cx - 2, h - 5, 1, 6, 'n'); s.rect(cx + 1, h - 5, 1, 6, 'n');
  const env = y => (W / 2) * (y / h) ** (st.treeShape || .85), top = 0, bot = h - 3;
  for (let t = tiers - 1; t >= 0; t--) {
    const y0 = fl(top + (bot - top) * (t / tiers) ** .92) - (t ? 3 : 0), y1 = fl(top + (bot - top) * ((t + 1) / tiers) ** .92);
    for (let y = y0; y <= y1; y++) {
      const q = (y - y0) / Math.max(1, y1 - y0), hw = Math.max(.6, lerp(t ? env(y0) * .42 : .4, env(y1), q ** .95)) + (q > .5 ? (h01(y, t, sd) - .5) * 1.8 : 0);
      for (let x = fl(cx - hw); x < cx + hw; x++) {
        const u = (x + .5 - cx) / hw, v = u + (h01(x, y, sd) - .5) * .34; let c = v < -.52 ? 0 : v < .06 ? 1 : v < .52 ? 2 : 3;
        if (y >= y1 - 1) c = Math.min(4, c + 2); else if (h01(x, y, sd + 1) < .05) c = 4;
        if (t && q < .18) c = Math.min(4, c + 1);
        s.put(x, y, p[c]);
      }
      // snow clings to the slopes, thicker on the windward side
      const L = fl(cx - hw), R = Math.ceil(cx + hw) - 1, n = h01(y, t, sd + 2);
      if (y < y1 - 1 && n < snow * 1.3) { const k = 1 + (n < snow * .6) + (n < snow * .25); for (let i = 0; i < k; i++) s.put(L + i, y, SNOW[i > 1 ? 1 : 0]); }
      if (y < y1 - 1 && h01(y, t, sd + 3) < snow * .55) s.put(R, y, SNOW[1]);
    }
    if (snow > .35) for (let i = 0, m = rnd(snow * 5); i < m; i++) { const q = h01(i, t, sd + 4) * .75, y = fl(y0 + q * (y1 - y0)), hw = env(y1) * q * .8, x = fl(cx + (h01(i, t, sd + 5) - .7) * hw), k = 2 + fl(snow * 3 * h01(i, t, sd + 6)); s.rect(x, y, k, 1, SNOW[0]); s.rect(x + 1, y + 1, Math.max(1, k - 2), 1, SNOW[1]); }
  }
  s.put(cx - .5, 0, SNOW[0]); s.put(cx - .5, 1, SNOW[0]);
  return { s, sw: h / 60 };
}
function xmasTree(r, st, big) {
  const o = pine(r, st, { h: big ? r.i(84, 98) : r.i(36, 48), tiers: big ? 6 : 4, snow: .25, pal: TREE_PALS[0] }), s = o.s, b = [];
  for (let y = 7; y < s.h - 8; y += 3) for (let x = 0; x < s.w; x++) if (s.get(x, y) && h01(x, y, 77) < .1) b.push([x - s.ax, y - s.ay, BULBS[(x + y) % 5]]);
  o.bulbs = b; o.star = [0, -s.h - 1]; o.L = big ? [[0, -20, 40, .55], [0, -60, 34, .5]] : [[0, -18, 28, .45]]; o.sw = .3; return o;
}
function oak(r, st) {
  const h = r.i(34, 56), s = new Spr(h + 10, h + 2), cx = s.w / 2; const br = [];
  (function grow(x, y, a, len, w) {
    const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len; for (let i = 0; i < w; i++) s.line(x + i - w / 2, y, x1 + i - w / 2, y1, i === 0 ? '#6b5248' : '#4a362f');
    br.push([x, y, x1, y1]); if (len < 4) return; const k = w > 2 ? 3 : 2; for (let i = 0; i < k; i++) grow(x1, y1, a + r.f(-.75, .75), len * r.f(.6, .8), Math.max(1, w - 1));
  })(cx, h + 2, -Math.PI / 2 + r.f(-.1, .1), h * .3, 4);
  for (const [x0, y0, x1, y1] of br) if (Math.abs(y1 - y0) < Math.abs(x1 - x0) * 1.8) { const n = rnd(Math.abs(x1 - x0)); for (let i = 0; i <= n; i++) { const x = rnd(lerp(x0, x1, i / Math.max(1, n))), y = rnd(lerp(y0, y1, i / Math.max(1, n))); if (h01(x, y) < .55 + st.treeSnow * .4 && !s.get(x, y - 1)) s.put(x, y - 1, SNOW[0]); } }
  return { s, sw: .8 };
}
function birch(r, st) {
  const h = r.i(44, 78), s = new Spr(30, h + 1, 15), sd = r.i(0, 1e6), w = r.i(3, 4), lean = r.f(-3, 3);
  const X = y => 15 + lean * (1 - y / h) ** 2;
  for (let i = 0, n = r.i(7, 11); i < n; i++) { const y = r.i(3, h * .6), d = r.ok(.5) ? 1 : -1, len = r.i(4, 11) * (y / h + .5), x = X(y); s.line(x, y, x + d * len, y - len * .8, '#5b4c50'); s.line(x + d * len * .6, y - len * .5, x + d * len, y - len * .2, '#5b4c50'); for (let k = 1; k < len; k += 1) if (r.ok(.5)) s.put(x + d * k, y - k * .8 - 1, SNOW[0]); }
  for (let y = 0; y <= h; y++) { const x = X(y), ww = y < h * .25 ? Math.max(1, w - 2) : w; for (let i = 0; i < ww; i++) s.put(x + i - ww / 2, y, i === ww - 1 ? '#b9b6c4' : i ? '#f1eee8' : '#dcdae0'); if (h01(y, sd) < .22) s.rect(x - ww / 2 + fl(h01(y, sd + 1) * ww), y, h01(y, sd + 2) < .4 ? 2 : 1, 1, '#38323c'); }
  s.rect(X(h) - 4, h, 9, 1, SNOW[1]); return { s, sw: 1 };
}
function bush(r, st, berries) {
  const w = r.i(12, 22), h = fl(w * .55), s = new Spr(w + 2, h + 1), p = st.tree, sd = r.i(0, 1e6);
  for (let y = 0; y <= h; y++) for (let x = 0; x < w; x++) { const u = (x + .5 - w / 2) / (w / 2), v = (h - y) / h; if (u * u + v * v * .9 > 1 + (h01(x, sd) - .5) * .2) continue; let c = u < -.2 ? 1 : u < .4 ? 2 : 3; if (h01(x, y, sd) < .1) c = 4; s.put(x + 1, y, berries && h01(x, y, sd + 3) < .12 ? '#d64040' : p[c]); if (v > .62 + h01(x, sd + 1) * .15) s.put(x + 1, y, SNOW[v > .75 ? 0 : 1]); }
  return { s, sw: .2 };
}
function rock(r, st, big) {
  const w = big ? r.i(34, 64) : r.i(8, 20), h = big ? r.i(24, 58) : fl(w * r.f(.45, .7)), s = new Spr(w + 2, h + 1), sd = r.i(0, 1e6), c = ['#8d93ad', '#6e7492', '#555a78', '#3f4460'];
  for (let x = 0; x < w; x++) { const u = (x + .5) / w, top = h * (1 - Math.min(1, Math.sin(Math.PI * Math.pow(u, .8)) ** .55 * (0.82 + noise(x / 5, sd) * .3))); for (let y = fl(top); y <= h; y++) { const d = y - top, v = u + (noise(y / 4, sd + 1) - .5) * .5 + (h01(x, y, sd) - .5) * .1; let k = v < .3 ? 0 : v < .6 ? 1 : v < .85 ? 2 : 3; if (noise((x + y) / 3, sd + 9) > .86) k = 3; s.put(x + 1, y, c[k]); if (d < 2 + st.treeSnow * 3 + noise(x / 3, sd + 2) * 2) s.put(x + 1, y, SNOW[d < 2 ? 0 : 2]); } }
  return { s };
}
function crystal(r, st, big) {
  const n = big ? r.i(5, 8) : r.i(2, 4), H = big ? r.i(40, 70) : r.i(12, 26), s = new Spr(H + 14, H + 2), cx = s.w / 2, c = st.crystal, L = [];
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (big ? .3 : .42) + r.f(-.1, .1), len = H * (1 - Math.abs(i - (n - 1) / 2) / n) * r.f(.7, 1), w = Math.max(2, len * .13); for (let t = 0; t < len; t++) { const hw = t > len * .75 ? w * (len - t) / (len * .25) : w, x = cx + Math.sin(a) * t + (i - (n - 1) / 2) * 3, y = H + 1 - Math.cos(a) * t; for (let k = -hw; k < hw; k++) { const u = k / hw; s.put(x + k, y, glow(u < -.35 ? c[0] : u < .2 ? c[1] : u < .6 ? c[2] : c[3])); } } }
  L.push([0, -H * .4, big ? 52 : 26, .75, 1]); s.rect(cx - 8, H, 16, 2, SNOW[1]); return { s, L };
}
function reeds(r) { const s = new Spr(16, 18), n = r.i(4, 8); for (let i = 0; i < n; i++) { const x = r.i(2, 13), h = r.i(7, 16); s.line(x, 18, x + r.i(-1, 1), 18 - h, '#a08a5c'); s.rect(x, 18 - h, 1, 4, '#6b4a34'); s.put(x, 17 - h, SNOW[0]); } return { s, sw: 1.4 }; }
function log(r) { const w = r.i(24, 32), s = new Spr(w, 10); s.rrect(0, 3, w, 7, '#7a4a30'); s.rect(2, 5, w - 4, 1, '#623e2a'); s.rect(3, 8, w - 8, 1, '#623e2a'); s.rrect(w - 6, 3, 6, 7, '#d3a678'); s.rect(w - 4, 5, 2, 3, '#a8784f'); s.rect(1, 2, w - 4, 2, SNOW[0]); s.rect(3, 1, w - 12, 1, SNOW[0]); s.rect(4, 4, 6, 1, SNOW[1]); return { s, seat: 6 }; }
function stump(r) { const s = new Spr(16, 11); s.rect(2, 4, 12, 7, '#7a4a30'); s.rect(1, 9, 14, 2, '#6b4029'); s.rect(4, 5, 1, 5, '#623e2a'); s.rect(9, 6, 1, 5, '#623e2a'); s.rrect(1, 1, 14, 4, '#d3a678'); s.rect(4, 2, 8, 1, '#a8784f'); s.rrect(1, 1, 14, 4, SNOW[0]); s.rect(3, 4, 9, 1, SNOW[2]); return { s }; }
function bench(r, st) { const s = new Spr(34, 18), c = st.benchC; s.rect(4, 11, 2, 7, '#3a3642'); s.rect(28, 11, 2, 7, '#3a3642'); s.rect(3, 1, 2, 11, '#3a3642'); s.rect(29, 1, 2, 11, '#3a3642'); for (const y of [2, 5]) { s.rect(2, y, 30, 2, c[0]); s.rect(2, y + 1, 30, 1, c[1]); } s.rect(1, 9, 32, 2, c[0]); s.rect(1, 11, 32, 1, c[1]); s.rect(2, 1, 30, 1, SNOW[0]); s.rect(1, 8, 10, 1, SNOW[0]); s.rect(25, 8, 8, 1, SNOW[0]); return { s, seat: 9 }; }
function lamp(r, st) {
  const s = new Spr(16, 44), k = st.lampKind, D = '#2a2735', E = '#403c4c';
  s.rect(7, 12, 2, 30, D); s.rect(5, 40, 6, 4, D); s.rect(6, 38, 4, 2, E);
  if (k === 0) { s.rect(4, 3, 8, 10, D); s.rect(5, 4, 6, 8, win('#ffe08a')); s.rect(6, 5, 3, 3, win('#fff3c4')); s.rect(3, 1, 10, 2, SNOW[0]); s.rect(5, 0, 6, 1, SNOW[0]); }
  else if (k === 1) { s.disc(8, 7, 5, win('#ffe08a')); s.disc(7, 6, 2.4, win('#fff6d6')); s.rect(5, 12, 6, 1, D); s.rect(4, 1, 8, 1, SNOW[0]); s.rect(5, 0, 6, 1, SNOW[0]); s.rect(3, 2, 2, 1, SNOW[0]); s.rect(11, 2, 2, 1, SNOW[0]); }
  else { s.rect(7, 4, 2, 9, D); s.rect(1, 4, 14, 1, D); for (const x of [0, 11]) { s.rect(x, 6, 5, 6, D); s.rect(x + 1, 7, 3, 4, win('#ffe08a')); s.rect(x, 5, 5, 1, SNOW[0]); } s.rect(5, 2, 6, 2, SNOW[0]); s.rect(2, 3, 12, 1, SNOW[0]); }
  return { s, L: [[0, -36, 34, .85], [0, -2, 30, .35, 0, .4]], wreath: r.ok(.3) };
}
function fence(r) { const n = r.i(2, 4), s = new Spr(n * 12 + 4, 14); for (let i = 0; i <= n; i++) { s.rect(i * 12, 3, 3, 11, '#8a6248'); s.rect(i * 12 + 2, 3, 1, 11, '#5f4030'); s.rect(i * 12, 1, 3, 2, SNOW[0]); } for (const y of [6, 10]) { s.rect(0, y, n * 12 + 2, 1, '#7a5440'); s.rect(0, y - 1, n * 12 + 2, 1, SNOW[0]); } return { s }; }
function snowman(r, st) {
  const s = new Spr(22, 32), c = r.pick(['#c2314a', '#2f7d5b', '#3b6fc4', '#8a4fb0', '#e08a2e']); const b = (x, y, R) => { s.disc(x, y, R, '#ffffff'); for (let j = -R; j <= R; j++) for (let i = 0; i <= R; i++) if (i * i + j * j < R * R && i + j * .4 > R * .45 && s.get(x + i, y + j)) s.put(x + i, y + j, SNOW[2]); };
  b(11, 25, 7.4); b(11, 14, 5.4); s.rect(6, 31, 10, 1, SNOW[3]);
  s.put(8, 12, 'K'); s.put(12, 12, 'K'); s.rect(10, 14, r.i(3, 5), 2, '#f08a32'); s.rect(5, 18, 12, 2, c); s.rect(13, 19, 3, 6, c); s.put(10, 22, 'K'); s.put(10, 25, 'K');
  const h = r.i(0, 3); if (h === 0) { s.rect(7, 3, 8, 6, '#23202e'); s.rect(5, 9, 12, 1, '#23202e'); s.rect(7, 7, 8, 1, c); } else if (h === 1) { s.rect(6, 6, 10, 4, c); s.rect(9, 4, 4, 3, c); s.rect(10, 2, 2, 2, '#fff'); s.rect(5, 9, 12, 1, '#fff'); } else if (h === 2) { s.rect(6, 7, 10, 3, '#9aa0b4'); s.rect(7, 5, 8, 2, '#b8bdce'); s.rect(5, 9, 12, 1, '#7e8498'); } else { s.rect(10, 5, 2, 4, '#4a9a5c'); s.rect(7, 4, 3, 2, '#4a9a5c'); s.rect(12, 3, 3, 2, '#4a9a5c'); }
  s.line(5, 20, 0, 15, '#5b4138'); s.line(17, 20, 21, 14, '#5b4138'); return { s, face: 1 };
}
function sign(r, st, text) {
  const ls = text.split('|'), w = Math.max(...ls.map(textW3)) + 7, h = ls.length * 7 + 5, s = new Spr(w, h + 11), c = r.pick([['#b0835a', '#7a5438'], ['#9a7458', '#65483a'], ['#b8935f', '#806040']]);
  s.rect((w >> 1) - 1, h - 1, 2, 12, '#623e2a'); s.rect(0, 2, w, h - 2, c[1]); s.rect(1, 3, w - 2, h - 4, c[0]);
  s.rect(0, 1, w, 1, SNOW[0]); s.rect(2, 0, w - 6, 1, SNOW[0]); s.rect(1, 2, w - 8, 1, SNOW[1]); ls.forEach((l, i) => s.text3(l, 4, 5 + i * 7, '#2c1c16')); return { s, text };
}
function mailbox(r) { const s = new Spr(12, 20), c = r.pick(['#c2413f', '#3f6fae', '#4a8a5a']); s.rect(5, 9, 2, 11, '#5f4030'); s.rrect(0, 3, 12, 7, c); s.rect(1, 6, 10, 1, mixc(c, '#000000', .25)); s.rect(9, 1, 1, 4, '#ffd34e'); s.rect(1, 2, 8, 1, SNOW[0]); s.rect(0, 3, 9, 1, SNOW[0]); return { s }; }
function woodpile(r) { const s = new Spr(26, 14); for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - (j === 2 ? 1 : 0); i++) { const x = i * 5 + (j % 2 ? 2 : 0), y = 10 - j * 4; s.rrect(x, y, 5, 4, '#7a4a30'); s.rect(x + 1, y + 1, 3, 2, '#cfa074'); } s.rect(1, 1, 21, 2, SNOW[0]); s.rect(4, 0, 12, 1, SNOW[0]); return { s }; }
function sled(r) { const s = new Spr(24, 11), c = r.pick(['#c2413f', '#3f6fae', '#4a8a5a']); s.rect(1, 9, 20, 1, '#8f94a8'); s.line(20, 9, 23, 6, '#8f94a8'); s.rect(4, 6, 1, 3, '#6b4a34'); s.rect(16, 6, 1, 3, '#6b4a34'); s.rect(1, 4, 20, 2, c); s.rect(1, 3, 12, 1, SNOW[0]); return { s }; }
function gifts(r) { const s = new Spr(28, 14), cs = [['#c2413f', '#ffd34e'], ['#3f6fae', '#ffffff'], ['#4a8a5a', '#e2414f'], ['#8a5fc0', '#ffd34e']]; let x = 1; for (const [a, b] of r.shuffle(cs).slice(0, 3)) { const w = r.i(6, 9), h = r.i(5, 9); s.rect(x, 14 - h, w, h, a); s.rect(x + (w >> 1), 14 - h, 1, h, b); s.rect(x, 14 - h + (h >> 1), w, 1, b); s.put(x + (w >> 1) - 1, 13 - h, b); s.put(x + (w >> 1) + 1, 13 - h, b); x += w + 1; } return { s }; }
function barrel(r) { const s = new Spr(12, 15); s.rrect(0, 2, 12, 13, '#8a5a3c'); s.rect(0, 5, 12, 1, '#4b4658'); s.rect(0, 11, 12, 1, '#4b4658'); s.rect(3, 3, 1, 12, '#6b4029'); s.rect(8, 3, 1, 12, '#6b4029'); s.rect(1, 1, 10, 2, SNOW[0]); return { s }; }
function campfire() { const s = new Spr(22, 8); s.rect(2, 5, 18, 2, '#6b4029'); s.rect(4, 3, 14, 2, '#4a2c20'); for (const x of [0, 5, 11, 17]) s.rrect(x, 5, 5, 3, '#6e7492'); return { s, L: [[0, -8, 56, .9], [0, 2, 40, .3, 0, .35]], fire: 1 }; }
function lanternPost(r) { const s = new Spr(12, 26, 4); s.rect(3, 4, 2, 22, '#6b4a34'); s.rect(3, 4, 8, 1, '#6b4a34'); s.rect(3, 3, 8, 1, SNOW[0]); s.rect(8, 6, 4, 5, '#2a2735'); s.rect(9, 7, 2, 3, win('#ffca62')); return { s, L: [[5, -17, 24, .65]] }; }
function cairn(r) { const s = new Spr(16, 20); let y = 20, w = 14; while (y > 3 && w > 3) { const h = r.i(2, 4); s.rrect(8 - w / 2 + r.i(-1, 1), y - h, w, h, r.pick(['#8d93ad', '#6e7492', '#7c82a0'])); y -= h; w -= r.i(1, 3); } s.rect(6, y - 1, 5, 1, SNOW[0]); return { s }; }
function flags(r) { const W = 84, s = new Spr(W, 34); s.rect(1, 2, 2, 32, '#6b4a34'); s.rect(W - 3, 2, 2, 32, '#6b4a34'); const cs = ['#4a7ad0', '#ffffff', '#d64a4a', '#4fa860', '#f0c040']; for (let x = 3; x < W - 3; x++) { const y = 4 + Math.sin(Math.PI * x / W) * 9; s.put(x, y, '#4b4658'); if (x % 7 < 5 && x > 4 && x < W - 7) s.rect(x, y + 1, 1, 5 - (x % 7 === 4 ? 1 : 0), cs[fl(x / 7) % 5]); } return { s }; }
function stringLights(r) { const W = 72, s = new Spr(W, 44), b = [], L = []; s.rect(0, 4, 2, 40, '#4a3a38'); s.rect(W - 2, 4, 2, 40, '#4a3a38'); s.rect(0, 3, 2, 1, SNOW[0]); s.rect(W - 2, 3, 2, 1, SNOW[0]); for (let x = 1; x < W - 1; x++) { const y = 5 + Math.sin(Math.PI * x / W) * 10; s.put(x, y, '#2a2735'); if (x % 6 === 3) b.push([x - s.ax, fl(y) + 1 - s.ay, BULBS[fl(x / 6) % 5], 2]); } L.push([-18, -30, 26, .4], [18, -30, 26, .4]); return { s, bulbs: b, L }; }
function dock(r) { const s = new Spr(44, 10); s.rect(0, 2, 44, 3, '#8a6248'); for (let x = 0; x < 44; x += 5) s.rect(x, 2, 1, 3, '#5f4030'); for (const x of [3, 20, 38]) s.rect(x, 5, 2, 5, '#4a3228'); s.rect(0, 1, 30, 1, SNOW[0]); return { s }; }
function iceHut(r, st) { const s = new Spr(26, 27), c = r.pick(st.roofs); s.rect(3, 10, 20, 15, '#9a6e50'); for (let y = 12; y < 25; y += 3) s.rect(3, y, 20, 1, '#7a5038'); s.rect(9, 14, 6, 11, '#5f4030'); s.rect(17, 14, 4, 4, win('#ffd873')); for (let y = 0; y < 9; y++) { s.rect(12 - y * 1.3, y + 2, y * 2.6 + 2, 1, c); if (y < 5) s.rect(12 - y * 1.3, y + 2, y * 2.6 + 2, 1, SNOW[0]); } s.rect(1, 10, 24, 1, SNOW[1]); s.rect(1, 25, 24, 1, '#5b617c'); return { s, L: [[6, -11, 18, .6]], smoke: [[-6, -26]] }; }
function phoneBox(r) { const s = new Spr(16, 36), c = '#c2314a'; s.rect(1, 4, 14, 32, c); s.rect(2, 2, 12, 2, c); s.rect(1, 1, 14, 2, SNOW[0]); s.rect(4, 0, 8, 1, SNOW[0]); s.rect(3, 5, 10, 3, '#f4ece0'); for (let y = 10; y < 32; y += 5) for (const x of [3, 7, 11]) s.rect(x, y, 2 + (x === 7), 4, win('#ffe9a8')); s.rect(1, 34, 14, 2, '#8a2035'); return { s, L: [[0, -18, 26, .55]] }; }

// ---------------------------------------------------------------- houses
function windowAt(s, x, y, w, h, frame, L, r) {
  s.rect(x - 1, y - 1, w + 2, h + 2, frame); s.rect(x, y, w, h, win('#ffd873')); s.rect(x, y, w, 1, win('#ffe9a8'));
  s.rect(x + (w >> 1), y, 1, h, frame); s.rect(x, y + (h >> 1), w, 1, frame); s.rect(x - 1, y + h + 1, w + 2, 1, SNOW[0]); s.rect(x - 1, y - 2, w + 2, 1, SNOW[1]);
  L.push([x + w / 2 - s.ax, y + h / 2 - s.ay, 17, .5]);
}
function house(r, st, kind) {
  kind = kind || r.w({ cabin: 5, gable: 3, tall: st.timber ? 4 : 1.5, aframe: 1.2 });
  const L = [], bulbs = [], smoke = [], sd = r.i(0, 1e6), roof = r.pick(st.roofs), wood = r.pick(st.woods), rd = mixc(roof, '#000000', .28), rl = mixc(roof, '#ffffff', .14), wd = mixc(wood, '#000000', .25), wl = mixc(wood, '#ffffff', .1), fr = st.trim, th = 3 + rnd(st.treeSnow * 5);
  const lights = r.ok(st.lights), W = kind === 'tall' ? r.i(34, 44) : kind === 'aframe' ? r.i(38, 48) : r.i(42, 62), ov = 4;
  const wall = kind === 'tall' ? r.i(32, 38) : r.i(19, 24), rh = kind === 'cabin' ? r.i(16, 21) : kind === 'aframe' ? r.i(38, 46) : r.i(20, 26), H = 12 + rh + (kind === 'aframe' ? 0 : wall);
  const s = new Spr(W + ov * 2 + 2, H + 1), x0 = ov + 1, yW = H - wall, cx = x0 + W / 2;
  const planks = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let c = j % 4 === 3 ? wd : (i + fl(j / 4) * 7) % 19 === 0 ? wd : j % 4 === 0 ? wl : wood; if (i > w * .8 && c === wood) c = mixc(wood, '#000000', .12); s.put(x + i, y + j, c); } };
  const chim = x => { s.rect(x, 5, 7, 7 + rh, '#8c4236'); for (let y = 6; y < 11 + rh; y += 3) { s.rect(x, y, 7, 1, '#6b2e28'); s.put(x + (y % 2 ? 2 : 5), y + 1, '#6b2e28'); } s.rect(x - 1, 2, 9, 3, SNOW[0]); s.rect(x - 1, 5, 9, 1, SNOW[2]); smoke.push([x + 3 - s.ax, 1 - s.ay]); };
  const door = (x, w, h) => { const c = r.pick(st.doors); s.rect(x - 1, H - h - 1, w + 2, h + 1, fr); s.rect(x, H - h, w, h, c); s.rect(x + 1, H - h + 1, w - 2, 1, mixc(c, '#ffffff', .2)); s.put(x + w - 2, H - (h >> 1), '#ffd34e'); if (r.ok(.6) && !Spr.warm) { s.disc(x + w / 2, H - h + 5, 2.6, '#3a7c46'); s.put(x + w / 2 - .5, H - h + 5, c); s.put(x + w / 2 - .5, H - h + 7, '#d64040'); } s.rect(x - 1, H, w + 2, 1, SNOW[1]); };
  const icicles = (x, y, w) => { for (let i = 0; i < w; i++) { const n = h01(i, sd, 9); if (n < .3) for (let k = 0; k < 1 + fl(n * 12); k++) s.put(x + i, y + k, k ? ICICLE : SNOW[0]); } };
  if (kind === 'cabin') {
    chim(x0 + (r.ok(.5) ? r.i(6, 12) : W - r.i(12, 18)));
    planks(x0, yW, W, wall); s.rect(x0, yW, 2, wall, wd); s.rect(x0 + W - 2, yW, 2, wall, wd); s.rect(x0, yW, W, 2, wd);
    for (let y = 0; y < rh; y++) { const q = y / (rh - 1), hw = lerp(W / 2 - 5, W / 2 + ov, q); for (let x = fl(cx - hw); x < cx + hw; x++) { const lim = th + 2 + noise(x / 4, sd) * 5 + (h01(x, sd) < .12 ? 2 : 0); s.put(x, yW - rh + y, y % 5 === 4 ? rd : (x - cx) / hw < -.6 ? rl : roof); if (y < lim) s.put(x, yW - rh + y, SNOW[y > lim - 2 ? 1 : 0]); } }
    s.rect(cx - W / 2 - ov, yW - 1, W + ov * 2, 2, SNOW[0]); icicles(x0 - ov, yW + 1, W + ov * 2);
    const dl = r.ok(.5), dw = 8, dx = dl ? x0 + 6 : x0 + W - 14; door(dx, dw, 14);
    const free = dl ? [x0 + 19, x0 + W - 5] : [x0 + 5, x0 + W - 19], span = free[1] - free[0], n = span > 26 ? 2 : 1; for (let i = 0; i < n; i++) windowAt(s, fl(free[0] + span * (i + .5) / n - 4), yW + 7, 9, 8, wd, L, r);
    if (lights) for (let x = 2; x < W + ov * 2 - 1; x += 4) bulbs.push([x0 - ov + x - s.ax, yW + 1 - s.ay, BULBS[fl(x / 4) % 5]]);
  } else if (kind === 'aframe') {
    for (let y = 0; y < rh; y++) { const hw = (y + 1) / rh * (W / 2 + ov - 1), yy = H - rh + y; for (let x = fl(cx - hw); x < cx + hw; x++) { const e = hw - Math.abs(x + .5 - cx); s.put(x, yy, e < 4 + th * .5 ? roof : (yy % 4 === 3 ? wd : wood)); if (e < 1 + th * .5) s.put(x, yy, SNOW[0]); } }
    windowAt(s, fl(cx) - 4, H - rh + 17, 8, 8, wd, L, r); door(fl(cx) - 4, 8, 13); if (lights) for (let y = 6; y < rh - 2; y += 4) { const hw = (y + 1) / rh * (W / 2 + ov - 1) - 3; bulbs.push([fl(cx - hw) - s.ax, H - rh + y - s.ay, BULBS[fl(y / 4) % 5]], [fl(cx + hw) - s.ax, H - rh + y - s.ay, BULBS[fl(y / 4 + 2) % 5]]); }
    smoke.push([4, -rh - 1]);
  } else {
    const tall = kind === 'tall'; chim(x0 + W - 15);
    if (tall && st.timber) { s.rect(x0, yW, W, wall, '#efe4cf'); s.rect(x0 + W * .8, yW, W * .2, wall, '#dccfb8'); const B = '#6b4433'; for (const x of [0, W - 2, fl(W / 3), fl(W * 2 / 3)]) s.rect(x0 + x, yW, 2, wall, B); s.rect(x0, yW + (wall >> 1), W, 2, B); s.rect(x0, yW, W, 2, B); s.line(x0 + 2, yW + (wall >> 1), x0 + W / 3, yW + 2, B); s.line(x0 + W - 3, yW + (wall >> 1), x0 + W * 2 / 3, yW + 2, B); } else { planks(x0, yW, W, wall); s.rect(x0, yW, 2, wall, wd); s.rect(x0 + W - 2, yW, 2, wall, wd); }
    for (let y = 0; y < rh; y++) { const hw = (y + 1) / rh * (W / 2 + ov), yy = yW - rh + y; for (let x = fl(cx - hw); x < cx + hw; x++) { const e = (hw - Math.abs(x + .5 - cx)); s.put(x, yy, e < 5 + th * .7 ? (e < 1 ? rl : roof) : tall && st.timber ? '#efe4cf' : yy % 4 === 3 ? wd : wood); if (e < 2 + th * .7) s.put(x, yy, SNOW[e < 2 ? 0 : 1]); } }
    s.rect(cx - W / 2 - ov, yW - 1, 6, 2, SNOW[0]); s.rect(cx + W / 2 + ov - 6, yW - 1, 6, 2, SNOW[0]); s.rect(x0 + 2, yW - 1, W - 4, 1, wd);
    windowAt(s, fl(cx) - 3, yW - 10, 6, 6, wd, L, r); const dl = r.ok(.5), dx = dl ? x0 + 5 : x0 + W - 13; door(dx, 8, 14); windowAt(s, dl ? x0 + W - 15 : x0 + 6, H - 15, 9, 8, wd, L, r); if (tall) { windowAt(s, x0 + 5, yW + 4, 7, 8, wd, L, r); windowAt(s, x0 + W - 12, yW + 4, 7, 8, wd, L, r); }
    if (lights) for (let y = 5; y < rh; y += 4) { const hw = (y + 1) / rh * (W / 2 + ov) - 2; bulbs.push([fl(cx - hw) - s.ax, yW - rh + y - s.ay, BULBS[fl(y / 4) % 5]], [fl(cx + hw) - s.ax, yW - rh + y - s.ay, BULBS[fl(y / 4 + 2) % 5]]); }
  }
  for (let x = x0 - 2; x < x0 + W + 2; x++) if (h01(x, sd, 4) < .7) s.put(x, H, SNOW[0]);
  return { s, L, bulbs, smoke, thr: r.f(.08, .6), late: r.ok(.25) };
}
function inn(r, st) { // room at the inn: big arched door, one window upstairs that's his
  const W = 84, wall = 44, rh = 26, s = new Spr(W + 12, wall + rh + 13), x0 = 6, H = s.h - 1, yW = H - wall, cx = x0 + W / 2, L = [], smoke = [], bulbs = [], roof = st.roofs[0], rd = mixc(roof, '#000000', .28), wood = st.woods[1], wd = mixc(wood, '#000000', .28), B = '#5f3c2e', th = 5 + rnd(st.treeSnow * 5);
  for (const x of [x0 + 12, x0 + W - 20]) { s.rect(x, 5, 8, 34, '#8c4236'); for (let y = 7; y < 36; y += 3) s.rect(x, y, 8, 1, '#6b2e28'); s.rect(x - 1, 2, 10, 3, SNOW[0]); s.rect(x - 1, 5, 10, 1, SNOW[2]); smoke.push([x + 4 - s.ax, 1 - s.ay]); }
  s.rect(x0, yW, W, wall, '#efe2c8'); s.rect(x0 + W * .84, yW, W * .16, wall, '#ddceb2'); for (let y = 0; y < 20; y++) for (let x = 0; x < W; x++) s.put(x0 + x, H - 20 + y, y % 4 === 3 || (x + fl(y / 4) * 7) % 19 === 0 ? wd : wood);
  for (const x of [0, 26, W - 28, W - 2]) s.rect(x0 + x, yW, 2, wall, B); s.rect(x0, yW, W, 2, B); s.rect(x0, H - 22, W, 2, B);
  for (let y = 0; y < rh; y++) { const q = y / (rh - 1), hw = lerp(W / 2 - 9, W / 2 + 5, q); for (let x = fl(cx - hw); x < cx + hw; x++) { const lim = th + 3 + noise(x / 5, 91) * 6; s.put(x, yW - rh + y, y % 5 === 4 ? rd : roof); if (y < lim) s.put(x, yW - rh + y, SNOW[y > lim - 2 ? 1 : 0]); } } s.rect(x0 - 5, yW - 1, W + 10, 2, SNOW[0]); for (let i = 0; i < W + 8; i++) { const n = h01(i, 5, 17); if (n < .28) for (let k = 0; k < 1 + fl(n * 14); k++) s.put(x0 - 4 + i, yW + 1 + k, k ? ICICLE : SNOW[0]); }
  const ww = (x, y) => windowAt(s, x, y, 9, 9, B, L, r); ww(x0 + 8, yW + 8); ww(x0 + W - 18, yW + 8); ww(x0 + 7, H - 16); ww(x0 + W - 17, H - 16);
  const dx = rnd(cx), room = [x0 + 34 - s.ax + 12 - 8, 0]; s.rect(dx - 14, H - 32, 28, 32, B); for (let y = 0; y < 30; y++) for (let x = -12; x < 12; x++) if (!(y < 5 && Math.abs(x + .5) > 12 - (5 - y) * .9)) s.put(dx + x, H - 30 + y, glow(y > 25 ? '#a8573a' : x < -8 || x > 7 ? '#f0b45c' : '#ffd98a'));
  s.rect(dx - 13, H, 26, 1, SNOW[1]); const wx = dx - 4, wy = yW + 3; // his window sits right above the door
  s.rect(wx - 1, wy - 1, 11, 11, B); s.rect(wx, wy, 9, 9, win('#ffd873')); s.rect(wx + 4, wy, 1, 9, B); s.rect(wx, wy + 4, 9, 1, B); s.rect(wx - 1, wy + 10, 11, 1, SNOW[0]);
  s.rect(dx + 17, H - 31, 1, 4, '#2a2735'); s.rect(dx + 15, H - 28, 19, 10, '#4a2c22'); s.rect(dx + 16, H - 27, 17, 8, '#b0835a'); s.text3('INN', dx + 19, H - 26, '#2c1c16'); s.rect(dx + 15, H - 29, 19, 1, SNOW[0]);
  for (let x = 2; x < W + 8; x += 5) bulbs.push([x0 - 4 + x - s.ax, yW + 1 - s.ay, BULBS[fl(x / 5) % 5]]); L.push([0, -16, 30, .4]);
  return { s, L, bulbs, smoke, thr: .1, door: dx - s.ax, room: [wx - dx, wy - s.ay] };
}
function stall(r, st) {
  const W = r.i(34, 42), s = new Spr(W + 4, 34), c = r.pick([['#c2413f', '#fff4e4'], ['#2f7d5b', '#fff4e4'], ['#3b6fc4', '#fff4e4'], ['#d98a2e', '#fff4e4'], ['#8a4fb0', '#fff4e4']]);
  s.rect(4, 10, 2, 24, '#6b4a34'); s.rect(W - 2, 10, 2, 24, '#6b4a34'); s.rect(6, 12, W - 8, 11, win('#ffcf70')); s.rect(6, 12, W - 8, 2, win('#c98a3e')); s.rect(2, 22, W, 12, '#8a5a3c'); for (let x = 6; x < W; x += 6) s.rect(x, 23, 1, 11, '#6b4029'); s.rect(1, 21, W + 2, 2, '#a87a52');
  for (let x = 0; x < W + 4; x++) { const k = c[fl(x / 4) % 2]; for (let y = 5; y < 12 - (x % 4 === 0 || x % 4 === 3 ? 1 : 0); y++) s.put(x, y, y === 11 ? mixc(k, '#000000', .2) : k); } s.rect(1, 2, W + 2, 3, SNOW[0]); s.rect(4, 1, W - 8, 1, SNOW[0]);
  const kind = r.i(0, 3); for (let x = 7; x < W - 4; x += 5) { if (kind === 0) { s.rect(x, 18, 3, 3, r.pick(['#d64040', '#ffd34e', '#5ab4ff', '#5ad17a'])); s.put(x + 1, 17, '#ffd34e'); } else if (kind === 1) { s.rect(x, 18, 3, 3, '#fff'); s.put(x + 3, 19, '#fff'); s.rect(x, 18, 3, 1, '#623e2a'); } else if (kind === 2) { s.rect(x, 17, 3, 4, '#b06a3c'); s.put(x + 1, 18, '#fff'); s.put(x + 1, 20, '#fff'); } else { s.rect(x, 19, 4, 2, '#e8b060'); s.rect(x + 1, 18, 2, 1, '#f4cc84'); } }
  return { s, L: [[0, -16, 32, .5], [0, 0, 28, .3, 0, .4]], smoke: kind === 1 ? [[6, -33]] : [], bulbs: Array.from({ length: fl(W / 5) }, (_, i) => [i * 5 + 3 - s.ax, 12 - s.ay, BULBS[i % 5]]) };
}

// ---------------------------------------------------------------- landmarks: the "wait, what was THAT" things
const LANDMARK = {
  clock(r, st) { // village clock tower; hands show the world's time
    const s = new Spr(38, 104), w = '#a79a94', d = '#7f726f'; s.rect(8, 34, 22, 70, w); s.rect(24, 34, 6, 70, d); for (let y = 38; y < 104; y += 5) for (let x = 8 + (y % 2 ? 3 : 0); x < 30; x += 7) s.rect(x, y, 4, 1, d); s.rect(6, 32, 26, 3, d); s.rect(6, 31, 26, 1, SNOW[0]);
    for (let y = 0; y < 26; y++) { const h = 1 + y * .55; const c = r.s % 2 ? '#3f6272' : st.roofs[0]; s.rect(19 - h, y + 5, h * 2, 1, y % 5 === 1 ? mixc(c, '#000000', .25) : c); if (y % 5 < 2) s.rect(19 - h, y + 5, h * 2, 1, SNOW[0]); } s.rect(18, 0, 2, 6, '#ffd34e'); s.disc(19, 46, 9, '#4b4658'); s.disc(19, 46, 8, win('#fff0c0')); s.rect(14, 84, 10, 20, '#5f4030'); s.rect(15, 66, 8, 10, win('#ffd873')); return { s, L: [[0, -58, 34, .6], [0, -33, 20, .4]], clock: [0, -58], thr: .1 };
  },
  church(r, st) { const s = new Spr(76, 88), w = '#d9d0cc', d = '#b3a8a8', c = st.roofs[0]; s.rect(8, 46, 20, 42, w); s.rect(24, 46, 4, 42, d); s.rect(28, 58, 44, 30, w); for (let y = 0; y < 34; y++) { const h = 1 + y * .34; s.rect(18 - h, 12 + y, h * 2, 1, y % 6 === 5 ? mixc(c, '#000000', .25) : c); if (y > 22 || h01(y, 3) < .35) s.rect(18 - h, 12 + y, h * 2, 1, SNOW[0]); } s.rect(17, 7, 2, 7, '#4b4658'); s.art(['...U...', '...U...', '.UUUUU.', '..UUU..', '..U.U..'], 15, 2); for (let y = 0; y < 18; y++) { s.rect(27 - y * .1, 41 + y, 38 + y * .6, 1, y % 5 === 4 ? mixc(c, '#000000', .25) : c); if (y < 9) s.rect(27 - y * .1, 41 + y, 38 + y * .6, 1, SNOW[0]); } for (const x of [34, 46, 58]) { s.rect(x, 66, 6, 13, '#6b5a60'); for (let j = 0; j < 12; j++) for (let i = 0; i < 4; i++) s.put(x + 1 + i, 67 + j, win(['#ff9a6a', '#ffd873', '#8ac8ff', '#c89aff'][(i + (j >> 1)) % 4])); } s.rect(13, 72, 10, 16, '#6b4433'); s.disc(18, 56, 4, win('#ffd873')); return { s, L: [[4, -14, 30, .5], [24, -14, 26, .5], [-20, -32, 16, .4]], thr: .1 }; },
  servers() { // a rack, in the woods, humming
    const s = new Spr(48, 40), b = []; for (const x of [2, 18, 34]) { s.rect(x, 4, 13, 34, '#23202e'); s.rect(x + 1, 5, 11, 32, '#34313f'); for (let y = 7; y < 36; y += 4) { s.rect(x + 2, y, 9, 2, '#1a1822'); b.push([x + 3 - 24, y - 40, '#5ad17a', 1, r01(x, y)], [x + 5 - 24, y - 40, '#5ab4ff', 1, r01(y, x)], [x + 9 - 24, y - 40, '#ff5a5a', 1, .9 + r01(x, y, 2) * .1]); } s.rect(x - 1, 2, 15, 2, SNOW[0]); s.rect(x + 2, 1, 9, 1, SNOW[0]); } s.rect(2, 38, 45, 2, SNOW[1]); return { s, bulbs: b, blink: 1, L: [[0, -20, 34, .5, 1]], note: 'PROD|do not touch' }; },
  spring(r) { // hot spring with two very calm capybaras
    const s = new Spr(92, 26); for (let y = 0; y < 14; y++) for (let x = 0; x < 92; x++) { const u = (x - 46) / 44, v = (y - 7) / 7; if (u * u + v * v < 1) s.put(x, y + 12, u * u + v * v > .78 ? '#8d93ad' : (x + y * 3) % 11 < 3 ? '#8fd0dc' : '#5fb0c4'); } for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; s.rrect(43 + Math.cos(a) * 43, 16 + Math.sin(a) * 7, 7, 5, i % 2 ? '#6e7492' : '#8d93ad'); s.rect(44 + Math.cos(a) * 43, 15 + Math.sin(a) * 7, 5, 1, SNOW[0]); } return { s, spring: 1, L: [[0, -8, 34, .25, 1]] };
  },
  bear() { const s = sprOf(BEAR); return { s, zzz: [-10, -20] }; },
  lighthouse(r, st) { const s = new Spr(40, 100); for (let y = 24; y < 96; y++) { const h = 6 + (y - 24) * .07; s.rect(20 - h, y, h * 2, 1, fl((y - 24) / 12) % 2 ? '#c2413f' : '#f1eee8'); s.rect(20 + h * .5, y, h * .5, 1, fl((y - 24) / 12) % 2 ? '#8f2c34' : '#cfcbd4'); } s.rect(11, 21, 18, 3, '#3a3642'); s.rect(14, 11, 12, 10, win('#fff0c0')); s.rect(13, 10, 14, 1, '#3a3642'); for (let y = 0; y < 7; y++) { s.rect(20 - 1 - y, 3 + y, 2 + y * 2, 1, '#8f2c34'); if (y < 4) s.rect(20 - 1 - y, 3 + y, 2 + y * 2, 1, SNOW[0]); } s.rect(17, 84, 6, 12, '#5f4030'); s.rect(18, 50, 4, 6, win('#ffd873')); s.rrect(4, 94, 32, 6, '#6e7492'); s.rect(6, 93, 28, 1, SNOW[0]); return { s, beam: [0, -84], L: [[0, -84, 30, .8], [0, -47, 12, .4]], thr: .1 }; },
  waterfall(r) { const s = new Spr(86, 92), sd = r.i(0, 1e6); for (let x = 0; x < 86; x++) { const t = 8 + noise(x / 9, sd) * 14 + Math.abs(x - 43) * .25; for (let y = fl(t); y < 92; y++) { const n = noise(x / 5 + y / 13, sd + 1); s.put(x, y, n < .35 ? '#555a78' : n < .7 ? '#6e7492' : '#8d93ad'); if (y - t < 4) s.put(x, y, SNOW[0]); } } for (let x = 26; x < 60; x++) { const n = h01(x, sd), t = 14 + noise(x / 5, sd + 4) * 6, len = 60 + n * 18 - Math.abs(x - 43) * .8; for (let y = 0; y < len; y++) s.put(x, t + y, ['#e6f4ff', '#bfe0f7', '#9ccdf0', '#d6ecfb'][(x * 7 + fl(y / 9) * (x % 3)) % 4]); } s.rect(20, 89, 46, 3, SNOW[0]); return { s, L: [[0, -40, 46, .3, 1]] }; },
  observatory(r) { const s = new Spr(58, 58); s.rect(6, 30, 46, 28, '#cfcbd8'); s.rect(42, 30, 10, 28, '#aaa6b8'); s.rect(4, 28, 50, 3, '#8a8698'); for (let y = 0; y < 26; y++) for (let x = 0; x < 58; x++) { const u = (x + .5 - 29) / 23, v = (26 - y) / 24; if (u * u + v * v < 1) { s.put(x, y + 2, u > .5 ? '#7e8ab0' : '#a3aed0'); if (u <= .5 && (v > .75 || h01(x, y) < .04)) s.put(x, y + 2, SNOW[0]); } } for (let y = 2; y < 27; y++) s.rect(31 + (26 - y) * .15, y, 5, 1, '#23202e'); s.line(33, 12, 42, 1, '#d8b060'); s.line(34, 12, 43, 1, '#d8b060'); s.line(35, 13, 44, 2, '#a88040'); s.rect(26, 44, 8, 14, '#5f4030'); s.rect(12, 38, 7, 7, win('#ffd873')); return { s, L: [[-14, -16, 18, .5]], thr: .1 }; },
  wheel(r) { return { s: wheelBase(), wheel: r.i(24, 32), L: [[0, -36, 48, .5]] }; },
  bigtree(r, st) { return xmasTree(r, st, true); },
  globe(r, st) { // a snow globe the size of a house. nobody knows
    const s = new Spr(64, 66); s.rect(10, 56, 44, 10, '#7a4a30'); s.rect(13, 53, 38, 3, '#ffd34e'); s.rect(10, 62, 44, 1, '#5f3826'); for (let y = 0; y < 56; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x + .5 - 32, y + .5 - 28); if (d < 28) s.put(x, y, d > 26.6 ? '#e8f2ff' : y > 42 ? (y > 44 ? SNOW[0] : SNOW[1]) : '#8fb4e0'); } const t = pine(new Rng(9), st, { h: 26, snow: .5 }).s; s.blit(t, 16, 18); const t2 = pine(new Rng(4), st, { h: 18, snow: .5 }).s; s.blit(t2, 38, 26); s.rect(28, 33, 11, 10, '#c2413f'); for (let y = 0; y < 7; y++) s.rect(33 - y, 27 + y, y * 2 + 1, 1, SNOW[0]); s.rect(31, 36, 4, 4, win('#ffd873')); s.rect(14, 8, 7, 3, '#ffffff'); s.rect(11, 12, 4, 4, '#ffffff'); s.text('hello world', 13, 57, '#ffd34e'); return { s, globe: 1, still: 1, L: [[0, -30, 34, .35]] }; },
  phone(r) { return phoneBox(r); },
  bigcrystal(r, st) { return crystal(r, st, true); },
  portal(r, st) { const s = new Spr(48, 60), c = st.crystal; for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI, x = 24 + Math.cos(a) * 19, y = 24 + Math.sin(a) * 20; s.rrect(x - 3, y - 3, 7, 7, i % 2 ? '#6e7492' : '#8d93ad'); } for (let y = 24; y < 60; y += 7) { s.rrect(1, y, 8, 7, y % 2 ? '#6e7492' : '#7c82a0'); s.rrect(39, y, 8, 7, y % 2 ? '#7c82a0' : '#6e7492'); } for (let i = 4; i < 22; i++) { const a = Math.PI + i / 25 * Math.PI; s.put(24 + Math.cos(a) * 22, 24 + Math.sin(a) * 23, SNOW[0]); s.put(24 + Math.cos(a) * 21, 23 + Math.sin(a) * 23, SNOW[0]); } return { s, portal: c, L: [[0, -28, 46, .9, 1]] }; },
};
// ---------------------------------------------------------------- the bamboo valley
const BAMBOO = ['#c2dc84', '#8fbc58', '#659445', '#446f39', '#2f5230'], RED = ['#e2604a', '#c8402f', '#9a2c28', '#6e2024'];
function bamboo(r, st) { // a clump of jointed stalks with drooping leaves, each leaf carrying its share of snow
  const n = r.i(2, 4), H = r.i(66, 104), s = new Spr(46, H + 2, 23), sn = st.treeSnow;
  for (let i = 0; i < n; i++) {
    const h = H * (i ? r.f(.62, .95) : 1), x0 = 23 + (i - (n - 1) / 2) * r.f(5, 8), lean = r.f(-7, 7), seg = r.i(8, 11), w = r.ok(.6) ? 3 : 2, dim = i % 2, X = y => x0 + lean * ((H - y) / H) ** 2.2, y0 = H + 1 - h;
    for (let y = fl(y0); y <= H + 1; y++) { const x = X(y), k = (H + 1 - y) % seg; for (let j = 0; j < w; j++) s.put(x + j, y, k === 0 ? BAMBOO[0] : k === 1 ? BAMBOO[3 + (dim && j ? 1 : 0)] : BAMBOO[Math.min(4, (j === 0 ? 1 : j === 1 ? 2 : 3) + dim)]); }
    for (let k = 1; k * seg < h; k++) { const y = H + 1 - k * seg, u = k * seg / h; if (u < .34 || !r.ok(.5 + u * .5)) continue; for (const d of r.ok(.55 + u * .3) ? [-1, 1] : [r.ok(.5) ? -1 : 1]) { const bx = X(y) + 1, L = r.i(4, 9); for (let q = 0; q < L; q++) s.put(bx + d * q, y - 1 - q * .35, BAMBOO[3]); for (let q = 0, m = r.i(2, 4); q < m; q++) { const lx = bx + d * (L * (q + 1) / m), ly = y - 1 - L * .3 * (q + 1) / m, ll = r.i(3, 6); for (let z = 0; z < ll; z++) { const c = BAMBOO[(z < 2 ? 1 : 2) + (q % 2)]; s.put(lx + d * z * .8, ly + z * .85, c); s.put(lx + d * z * .8, ly + z * .85 + 1, BAMBOO[3]); if (z < ll - 1 && r.ok(sn * .75)) s.put(lx + d * z * .8, ly + z * .85 - 1, SNOW[0]); } } } }
    s.put(X(y0), y0 - 1, SNOW[0]);
  }
  for (let x = 12; x < 34; x++) if (r.ok(.6)) s.put(x, H + 1, SNOW[r.i(0, 1)]); return { s, sw: 1.5 };
}
function torii(r) { // the big red gate
  const w = r.i(48, 60), h = r.i(44, 54), s = new Spr(w + 4, h + 1), m = (w + 4) / 2, L = 8, R = w - 8;
  for (const x of [L, R]) { for (let y = 8; y <= h; y++) for (let i = 0; i < 4; i++) s.put(x + i, y, RED[i === 0 ? 0 : i === 3 ? 2 : 1]); s.rect(x - 1, h - 5, 6, 6, '#3a3642'); s.rect(x - 1, h - 6, 6, 1, SNOW[1]); }
  s.rect(6, 17, w - 8, 3, RED[1]); s.rect(6, 19, w - 8, 1, RED[2]); s.rect(6, 16, w - 8, 1, SNOW[1]);
  for (let x = 0; x < w + 4; x++) { const c = rnd(((x - m) / m) ** 2 * 4); s.rect(x, 7 - c, 1, 4, RED[1]); s.put(x, 10 - c, RED[2]); s.rect(x, 5 - c, 1, 2, '#2f2a38'); const t = 2 + (noise(x / 5, 71) > .5 ? 1 : 0); s.rect(x, 5 - c - t, 1, t, SNOW[0]); }
  s.rect(m - 3, 10, 6, 7, '#2f2a38'); s.rect(m - 2, 11, 4, 5, '#e8b84a');
  for (let x = L + 4; x < R; x++) { const y = 21 + Math.sin(Math.PI * (x - L - 4) / (R - L - 4)) * 5; s.rect(x, y, 1, 2, x % 3 ? '#d8bf86' : '#b09660'); if ((x - L) % 9 === 6) { s.rect(x, y + 2, 2, 2, '#ffffff'); s.rect(x + 1, y + 4, 2, 2, '#e8edf8'); s.rect(x, y + 6, 2, 1, '#ffffff'); } } return { s };
}
function stoneLantern(r) { const s = new Spr(16, 25), a = '#9aa0b8', b = '#737995', d = '#565b78'; s.rect(3, 22, 10, 3, b); s.rect(6, 15, 4, 7, a); s.rect(9, 15, 1, 7, d); s.rect(3, 13, 10, 2, b); s.rect(4, 7, 8, 6, d); s.rect(5, 8, 6, 4, win('#ffd07a')); s.rect(7, 8, 1, 4, d); s.rect(1, 5, 14, 2, b); s.rect(3, 4, 10, 1, a); s.rect(1, 4, 13, 1, SNOW[0]); s.rect(2, 3, 12, 1, SNOW[0]); s.rect(4, 2, 8, 1, SNOW[0]); s.rect(7, 0, 2, 2, SNOW[1]); return { s, L: [[0, -15, 26, .7], [0, 0, 20, .3, 0, .4]] }; }
function paperLanterns(r) { const W = 88, s = new Spr(W, 46), L = [], cs = r.pick([['#ff7a4a', '#ffb060'], ['#ff5a5a', '#ff9a7a'], ['#ffd27a', '#fff0b8']]); for (const x of [1, W - 3]) { for (let y = 3; y < 46; y++) s.rect(x, y, 2, 1, y % 9 === 3 ? BAMBOO[0] : y % 9 === 4 ? BAMBOO[4] : BAMBOO[2]); s.put(x, 2, SNOW[0]); s.put(x + 1, 2, SNOW[0]); }
  for (let x = 2; x < W - 2; x++) { const y = 6 + Math.sin(Math.PI * x / W) * 7; s.put(x, y, '#2a2735'); if (x % 17 === 10) { const Y = fl(y) + 1; s.rect(x - 1, Y, 3, 1, '#2a2735'); s.rect(x - 2, Y + 1, 5, 7, paper(cs[0])); s.rect(x - 3, Y + 2, 7, 5, paper(cs[0])); s.rect(x - 1, Y + 2, 2, 5, paper(cs[1])); s.rect(x - 3, Y + 4, 7, 1, paper(mixc(cs[0], '#7a2020', .3))); s.rect(x - 1, Y + 8, 3, 1, '#2a2735'); s.put(x, Y + 9, '#c8402f'); s.put(x, Y + 10, '#c8402f'); L.push([x - W / 2, Y + 4 - 46, 17, .5]); } } return { s, L }; }
const curl = (s, cx, y, hw, h, c, d, th) => { for (let j = 0; j < h; j++) { const q = j / (h - 1), w = hw * (.52 + .48 * q ** .8); for (let x = fl(cx - w); x < cx + w; x++) { const e = Math.abs(x + .5 - cx) / hw, up = e > .72 ? rnd((e - .72) * 14 * q) : 0; s.put(x, y + j - up, j === h - 1 ? d : c); if (j < th + noise(x / 4, 33) * 2.4) s.put(x, y + j - up, SNOW[j < th ? 0 : 1]); } } };   // a roof with lifted corners
function teahouse(r, st) {
  const W = 66, s = new Spr(W + 18, 52), cx = s.w / 2, x0 = cx - W / 2, B = '#4a332c', L = [], y0 = 22, sm = 2 + rnd(st.treeSnow * 3);
  s.rect(x0, y0, W, 25, '#eadfca'); s.rect(x0, y0, W, 2, B); for (const x of [0, 21, 43, W - 2]) s.rect(x0 + x, y0, 2, 26, B);
  for (const [a, w] of [[2, 19], [45, 19]]) { s.rect(x0 + a, y0 + 3, w, 20, paper('#ffe2a0')); for (let x = 4; x < w; x += 5) s.rect(x0 + a + x, y0 + 3, 1, 20, B); for (let y = 7; y < 23; y += 5) s.rect(x0 + a, y0 + y, w, 1, B); L.push([x0 + a + w / 2 - cx, y0 + 12 - 52, 22, .5]); }
  s.rect(x0 + 23, y0 + 3, 20, 22, '#3a2822'); for (let i = 0; i < 4; i++) { s.rect(x0 + 24 + i * 5, y0 + 3, 4, 8, '#35548a'); s.put(x0 + 25 + i * 5, y0 + 6, '#ffffff'); s.put(x0 + 26 + i * 5, y0 + 7, '#ffffff'); }
  s.rect(x0 - 5, 47, W + 10, 3, '#8a6248'); s.rect(x0 - 5, 46, W + 10, 1, '#a87a5a'); for (let x = 0; x < W + 10; x += 12) s.rect(x0 - 4 + x, 50, 2, 2, B); s.rect(x0 - 5, 46, 8, 1, SNOW[0]); s.rect(x0 + W - 4, 46, 9, 1, SNOW[0]);
  curl(s, cx, 6, s.w / 2 - 1, 17, '#4b5068', '#34384e', sm); s.rect(cx - 24, 4, 48, 3, '#34384e'); s.rect(cx - 24, 2, 48, 2, SNOW[0]); s.rect(x0 + 45, 25, 1, 3, '#2a2735');
  const lx = x0 + 43; s.rect(lx - 2, 28, 6, 8, paper('#ff7a4a')); s.rect(lx - 1, 27, 4, 10, paper('#ff9a5a')); L.push([lx - cx, 32 - 52, 18, .5]); return { s, L, smoke: r.ok(.6) ? [[18, -50]] : [], thr: .1 };
}
LANDMARK.pagoda = (r, st) => { // four roofs, one very good boy of a tower
  const n = 4, TH = 102, s = new Spr(82, TH), cx = 41, L = [], sm = 2 + rnd(st.treeSnow * 3); let y = TH; s.rrect(cx - 27, y - 6, 54, 6, '#737995'); s.rect(cx - 26, y - 7, 52, 1, SNOW[0]); y -= 6;
  for (let i = 0; i < n; i++) { const w = 42 - i * 7, h = i ? 9 : 15; s.rect(cx - w / 2, y - h, w, h, '#efe3cf'); s.rect(cx + w * .3, y - h, w * .2, h, '#d8c9b2'); for (let k = 0; k <= 4; k++) s.rect(cx - w / 2 + k * (w - 2) / 4, y - h, 2, h, k === 4 ? RED[2] : RED[1]); if (i === 0) { s.rect(cx - 4, y - 12, 8, 12, '#4a332c'); for (const d of [-14, 9]) s.rect(cx + d, y - 11, 5, 6, win('#ffd98a')); } else for (const d of [-1, 1]) s.rect(cx + d * w * .23 - 2, y - h + 2, 4, 4, win('#ffd98a')); L.push([0, y - 6 - TH, 26, .42]); y -= h; curl(s, cx, y - 9, w / 2 + 11, 10, i % 2 ? '#4b5068' : '#454a62', '#2f3348', sm); s.rect(cx - w / 2 - 2, y, w + 4, 1, RED[2]); y -= 8; }
  s.rect(cx - 1, y - 16, 2, 16, '#c79a3a'); for (let k = 0; k < 4; k++) s.rect(cx - 3 + k * .5, y - 5 - k * 3, 6 - k, 1, '#ffd34e'); s.rect(cx - 1, y - 18, 2, 2, '#fff0b0'); return { s, L, thr: .1 };
};
LANDMARK.onsen = (r) => { const o = LANDMARK.spring(r); return { ...o, spring: 0, onsen: 1 }; };
const r01 = h01;
function wheelBase() { const s = new Spr(44, 38); s.line(22, 0, 4, 37, '#5b5670'); s.line(23, 0, 5, 37, '#5b5670'); s.line(22, 0, 40, 37, '#5b5670'); s.line(21, 0, 39, 37, '#5b5670'); s.rect(2, 36, 40, 2, '#4b4658'); s.rect(4, 35, 36, 1, SNOW[0]); return s; }
