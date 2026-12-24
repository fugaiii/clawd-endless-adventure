'use strict';
/* scene: paints one frame of the world, back to front */
const W0 = { t: 0, cam: 0, speed: 0, world: null, st: null, hour: 20, P: null, over: 0, snow: .4, wind: 0, gust: 0, aurora: 0, extras: [], actors: [], prints: [], fx: [], clouds: 0, snowSet: 'auto', windSet: 'auto', shake: 0, glitch: 0, timers: [] };
const iceTile = (() => { const r = new Rng(3), w = 256, h = 64, d = new Uint8Array(w * h); for (let i = 0; i < 90; i++) { let x = r.i(0, w), y = r.i(0, h - 1), n = r.i(5, 22), s = r.pick([0, 0, 0, .35, -.35]); const v = r.ok(.65) ? 1 : 2; for (let k = 0; k < n; k++) { const yy = fl(y + k * s); if (yy >= 0 && yy < h) d[yy * w + (x + k) % w] = v; } } return { w, h, d }; })();
const snowTile = (() => { const r = new Rng(8), w = 256, h = 64, d = new Uint8Array(w * h); for (let i = 0; i < 120; i++) { const x = r.i(0, w), y = r.i(1, h - 1), n = r.i(2, 9), v = r.ok(.7) ? 1 : 2; for (let k = 0; k < n; k++) d[y * w + (x + k) % w] = v; if (n > 5) for (let k = 2; k < n - 1; k++) if (y + 1 < h) d[(y + 1) * w + (x + k) % w] = v; } for (let i = 0; i < 40; i++) d[r.i(2, h - 1) * w + r.i(0, w - 1)] = 3; return { w, h, d }; })();
const cobTile = (() => { const r = new Rng(5), w = 128, h = 10, d = new Uint8Array(w * h); for (let y = 0; y < h; y += 3) for (let x = (y % 2) * 3; x < w; x += 7) if (r.ok(.62)) for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) if (y + j < h && r.ok(.86)) d[(y + j) * w + (x + i) % w] = j ? 2 : 1; return { w, h, d }; })();
const ICE = ['#dff1fb', '#c8e4f5', '#b2d5ee', '#9bc3e4', '#86b0d8'].map(C), SN = SNOW.map(C), COB = [C('#b9bdd2'), C('#a3a8c2')];

const Scene = {
  each(layer, N, p, fn) { const c = W0.cam * p, a = fl((c - 120) / N), b = fl((c + F.W + 120) / N); for (let i = a; i <= b; i++) fn(W0.world.get(layer, i), i, c); },
  draw() {
    const { W, H, GY } = F, w = W0.world, st = W0.st, P = W0.P, t = W0.t, cam = fl(W0.cam); F.x0 = cam; F.begin();
    Sky.draw(P, st, t); Sky.aurora(P, st, t, W0.aurora);
    for (const a of W0.actors) if (a.layer === 'sky') a.draw(a);
    Sky.stars9(P, t, W0.dt || .033); Clouds.draw(P); Bow.draw();
    for (const a of W0.actors) if (a.layer === 'air') a.draw(a);   // things that fly below the clouds
    { this.each('mtA', 128, .04, (s, i, c) => F.blitIdx(s, fl(i * 128 - fl(c)), GY, P.mt)); this.each('mtB', 128, .09, (s, i, c) => F.blitIdx(s, fl(i * 128 - fl(c)), GY, P.mt2)); }
    this.each('hill', 128, .2, (s, i, c) => F.blitIdx(s, fl(i * 128 - fl(c)), GY + 1, P.tl));
    for (const a of W0.actors) if (a.layer === 'far') a.draw(a);
    this.each('row', 200, .5, (L, i, c) => { for (const o of L) this.obj(o, o.x - fl(c), GY + 1, 2); });
    Deep.draw(cam); this.sea(cam); this.lake(cam);
    this.flakes(0);
    this.ground(cam); Shore.draw(cam); Puddle.draw(cam); Train.rails(cam);
    // main row, extras and actors, sorted by depth
    const list = []; this.each('main', 240, 1, L => { for (const o of L) if (o.x - cam > -120 && o.x - cam < W + 120) list.push(o); });
    for (const o of W0.extras) list.push(o); for (const a of W0.actors) if (!a.layer) list.push(a);
    list.push({ z: 5, by: 9, clawd: 1 });
    list.sort((a, b) => a.z - b.z || a.by - b.by);
    for (const o of list) { if (o.clawd) { this.prints(cam); Clw.draw(); } else if (o.draw) o.draw(o, fl(o.x) - cam, GY + (o.by || 0)); else this.obj(o, fl(o.x) - cam, GY + o.by, 1); }
    this.each('near', 260, 1.35, (L, i, c) => { for (const o of L) F.blit(o.s, o.x - fl(c), H - o.by + 2, 1); }); Deep.front(cam);
    Air.glow(); F.shade(P);
    this.flakes(1); Air.draw();
    for (const f of W0.fx) f.draw && f.draw(f);
    for (const a of W0.actors) if (a.over) a.over(a, fl(a.x) - cam, GY + (a.by || 0));
    Bubbles.draw();
    if (W0.glitch > 0) this.glitch();
  },
  obj(o, x, y, lid) {
    if (o.hide || (Cfg.study && (o.kind === 'sign' || o.kind === 'btc'))) return;
    const P = W0.P, t = W0.t, on = P.lamp > (o.thr ?? .15) && !(o.late && P.h > 1 && P.h < 6) ? 1 : 0, s = o.s;
    if (x + s.w < -60 || x - s.w > F.W + 60) return;
    const sway = o.sw ? Math.sin(t * 1.3 + o.ph) * o.sw * (.4 + Math.abs(W0.gust) * 1.5) + W0.gust * o.sw * 1.6 : 0;
    if (o.wheel) this.wheel(o, x, y, on); if (o.jets) for (let i = 0; i < 26; i++) { const p = mod(t * .9 + i / 26, 1), a = (i % 7 - 3) * 3.4; F.put(x + a * p, y - 27 - Math.sin(p * Math.PI) * (13 - Math.abs(a) * .5) + p * p * 14, i % 3 ? '#cfeaf6' : '#ffffff', lid); }
    if (o.bob) y += rnd(Math.sin(t * 1.1 + o.ph) * .7);
    F.blit(s, x, y, lid, { sway, win: on });
    const k = lid === 2 ? .5 : 1;
    if (o.L) for (const [dx, dy, r, v, kind, sy] of o.L) { const always = kind === 1 || o.fire; const lv = always ? v * (kind === 1 ? .45 + .55 * P.night : .5 + .5 * P.lamp) : on * P.lamp * v; F.light(x + dx, y + dy, r, lv * k * (o.fire ? .88 + .12 * Math.sin(t * 9 + Math.sin(t * 23)) : 1), kind || 0, sy || 1); }
    if (o.bulbs && (on || o.blink)) for (let i = 0; i < o.bulbs.length; i++) { const [dx, dy, c, sz, ph] = o.bulbs[i]; const lit = o.blink ? Math.sin(t * (2 + ph * 9) + ph * 40) > -.2 : Math.sin(t * 1.6 + i * 2.1 + o.ph) > -.55; if (o.dark) continue; const xx = x + dx + (sway ? rnd(sway * (-dy / s.h) ** 1.6) : 0); if (lit) { F.put(xx, y + dy, c, 0); if (sz === 2) { F.put(xx + 1, y + dy, c, 0); F.put(xx, y + dy + 1, c, 0); F.put(xx + 1, y + dy + 1, c, 0); } } else F.put(xx, y + dy, mixc(c, '#1c1a30', .55), 0); }
    if (o.star && !o.noStar) { const [dx, dy] = o.star, xx = x + rnd(sway); F.put(xx + dx, y + dy - 2, '#ffe25c', 0); F.rect(xx + dx - 1, y + dy - 1, 3, 1, '#ffe25c', 0); F.rect(xx + dx - 2, y + dy, 5, 1, '#ffe25c', 0); F.put(xx + dx - 1, y + dy + 1, '#ffe25c', 0); F.put(xx + dx + 1, y + dy + 1, '#ffe25c', 0); F.light(xx + dx, y + dy, 16, .6 * P.lamp); }
    if (o.smoke && (on || P.h > 6 && P.h < 23)) for (const [dx, dy] of o.smoke) this.smoke(x + dx, y + dy, o.ph, lid === 2 ? .35 : 0);
    if (o.fire) this.fire(x, y - 4); if (o.blades) this.blades(x + o.blades[0], y + o.blades[1], lid); if (o.traffic) { const p = mod(t + o.ph * 7, 26), k = p < 13 ? 2 : p < 16 ? 1 : 0, c = ['#ff5a4a', '#ffc84a', '#5af08a'][k]; F.rect(x - 2, y - 37 + k * 5, 4, 3, c, 0); F.light(x, y - 36 + k * 5, 10, .5 * P.lamp); }
    if (o.bees && P.night < .4 && !Cfg.study) for (let i = 0; i < 4; i++) { const a = t * (1.6 + i * .3) + i * 2 + o.ph, bx = x + Math.cos(a) * (9 + i * 2), by = y - 12 + Math.sin(a * 1.7) * 6; F.put(bx, by, '#ffd34e', 1); F.put(bx + 1, by, '#3a2a26', 1); if (fl(t * 12 + i) % 2) F.put(bx, by - 1, '#ffffff', 1); }
    if (o.spray) for (let i = 0; i < 34; i++) { const p = mod(t * .9 + i / 34, 1), d = i % 2 ? 1 : -1, q = 10 + (i % 5) * 4; F.put(x + d * p * q * (1.1 + Math.sin(t * .8 + o.ph) * .4 * d), y - 6 - Math.sin(p * Math.PI) * (9 + i % 4 * 2) + p * p * 5, i % 3 ? '#d8f0fa' : '#8fd0e8', lid); }   // a lawn sprinkler
    if (o.clock) this.clock(x + o.clock[0], y + o.clock[1]);
    if (o.beam && P.lamp > .1) this.beam(x + o.beam[0], y + o.beam[1]);
    if (o.spring) this.spring(x, y); if (o.onsen) this.onsen(x, y);
    if (o.zzz) this.zzz(x + o.zzz[0], y + o.zzz[1], t * .5);
    if (o.globe) for (let i = 0; i < 26; i++) { const a = h01(i, 3) * 50 - 25, yy = mod(h01(i, 4) * 44 + t * (4 + h01(i, 5) * 4), 44) - 22; if (a * a + yy * yy < 25 * 25) F.put(x + a + Math.sin(t + i), y - 38 + yy, '#fff', 0); }
    if (o.portal) for (let yy = -54; yy < 0; yy++) for (let xx = -14; xx < 15; xx++) { const top = -36; if (yy < top && xx * xx + (yy - top) ** 2 > 15 * 15) continue; const v = noise(xx / 5 + t * .6, 7) + noise(yy / 6 - t * 1.1 + noise(xx / 4, 5) * 2, 8) + (bay(xx & 3, yy & 3) - .5) * .3; F.put(x + xx, y + yy, o.portal[v < .7 ? 3 : v < 1.05 ? 2 : v < 1.4 ? 1 : 0], 0); }
    if (o.s2 && !Cfg.study) F.blit(o.s2, x + s.w / 2 + 18, y + 3, lid);
  },
  blades(x, y, lid) { const a0 = W0.t * (.35 + Math.abs(W0.wind) * .5); for (let i = 0; i < 4; i++) { const a = a0 + i * TAU / 4, c = Math.cos(a), s = Math.sin(a); for (let k = 2; k < 25; k++) { F.put(x + c * k, y + s * k, '#6b4a34', lid); if (k > 6) for (let j = 1; j < 6; j++) if (k % 4 !== 0 || j === 5) F.put(x + c * k - s * j, y + s * k + c * j, j === 5 ? '#c9bba8' : '#f4ede2', lid); } } F.rect(x - 1, y - 1, 3, 3, '#4a342a', lid); },
  smoke(x, y, ph, haze) {
    const c = [mixc(W0.P.smoke, W0.P.hor, haze), mixc(mixc(W0.P.smoke, W0.P.mid, .3), W0.P.hor, haze), mixc(mixc(W0.P.smoke, W0.P.mid, .6), W0.P.hor, haze)];
    for (let i = 0; i < 5; i++) { const p = mod(W0.t * .075 + ph + i / 5, 1), yy = fl(y - p * 38), xx = fl(x + Math.sin(p * 7 + ph * 3 + i) * (1 + p * 3) + W0.wind * p * p * 34), k = p < .15 ? 0 : p < .75 ? 1 : 0, q = c[p < .35 ? 0 : p < .7 ? 1 : 2]; if (p > .94) continue; if (!k) F.rect(xx, yy, 2, 2, q, 0); else { F.rect(xx - 1, yy, 4, 2, q, 0); F.rect(xx, yy - 1, 2, 4, q, 0); } }
  },
  fire(x, y) { const t = W0.t; for (let i = -5; i <= 5; i++) { const h = (6.5 - Math.abs(i) * .95) * (.65 + .6 * noise(t * 7 + i * 3.1, 3)) + 3; for (let j = 0; j < h; j++) { const q = j / h; F.put(x + i + (q > .6 ? rnd(W0.gust) : 0), y + 1 - j, q < .3 && Math.abs(i) < 3 ? '#fff3b0' : q < .55 && Math.abs(i) < 4 ? '#ffd34e' : q < .82 ? '#f89438' : '#e2542e', 0); } } for (let i = 0; i < 5; i++) { const p = mod(t * .7 + i * .2, 1); if (h01(i, fl(t * .7 + i * .2)) < .7) F.put(x + Math.sin(i * 9 + p * 5) * 5 + W0.wind * p * 8, y - 8 - p * 18, p < .5 ? '#ffd34e' : '#f89438', 0); } },
  zzz(x, y, t) { for (let i = 0; i < 3; i++) { const p = mod(t * .55 + i / 3, 1); if (p < .06 || p > .95) continue; const a = rowsOf(ITEMS[p < .4 ? 'z' : 'z2']), xx = fl(x + p * 11 + Math.sin(p * 9) * 1.5), yy = fl(y - p * 20); a.forEach((r, j) => { for (let k = 0; k < r.length; k++) if (r[k] === 'B') F.put(xx + k, yy + j, 'B', 0); }); } },
  clock(x, y) { const h = W0.hour, a = h / 12 * TAU - Math.PI / 2, m = h % 1 * TAU - Math.PI / 2; for (let i = 0; i < 6; i++) F.put(x + Math.cos(m) * i, y + Math.sin(m) * i, '#23202e', 0); for (let i = 0; i < 4; i++) F.put(x + Math.cos(a) * i, y + Math.sin(a) * i, '#23202e', 0); },
  beam(x, y) { const a = W0.t * .5, d = Math.cos(a), len = 150 * Math.abs(d); if (Math.sin(a) < -.2) return; const s = Math.sign(d); for (let i = 6; i < len; i++) { const hw = i * .07 + 1; for (let j = -hw; j <= hw; j++) { const xx = fl(x + s * i), yy = fl(y + j + i * .02); if (xx < 0 || xx >= F.W || yy < 0 || yy >= F.GY) continue; if (bay(xx, yy) < .5 * (1 - i / len) * W0.P.lamp) { const k = yy * F.W + xx; F.col[k] = mixc(F.col[k] | 0xff000000, '#fff0b8', .5); } } } },
  spring(x, y) { const t = W0.t, b = fl(Math.sin(t * .8) + .5); const s = CR.capy[0]; F.blit(s, x - 14, y - 9 + b, 1, { maxY: y - 8 }); F.blit(s, x + 12, y - 7 - b, 1, { flip: 1, maxY: y - 6 }); F.rect(x - 18, y - 15 + b, 3, 2, '#f08a32', 1); F.put(x - 17, y - 16 + b, '#3a7c46', 1); this.steam(x, y); },
  steam(x, y) { const t = W0.t; for (let i = 0; i < 9; i++) { const p = mod(t * .16 + i / 9, 1), xx = fl(x - 34 + i * 8 + Math.sin(p * 6 + i) * 3 + W0.wind * p * 14), yy = fl(y - 12 - p * 26); if (p < .9) { const c = mixc(W0.P.smoke, W0.P.mid, p * .7); F.rect(xx, yy, 3, 1, c, 0); F.rect(xx + 1, yy - 1, 1, 3, c, 0); } } },
  onsen(x, y) { // three snow monkeys, towels on heads, fully relaxed
    const t = W0.t, m = CR.monkey[0]; [[-18, -8, 0], [0, -11, 1.3], [17, -7, 2.6]].forEach(([dx, dy, p], i) => { const b = fl(Math.sin(t * .7 + p) * .8 + .5), X = x + dx, Y = y + dy + b; F.blit(m, X, Y + 4, 1, { maxY: Y - 1 }); if (i !== 1) F.rect(X - 3, Y - 9, 6, 2, '#ffffff', 1); if (mod(t + p * 3, 9) < 6) { F.rect(X - 3, Y - 5, 2, 1, '#8a4a44', 1); F.rect(X + 1, Y - 5, 2, 1, '#8a4a44', 1); F.put(X - 3, Y - 5, 'K', 1); F.put(X - 2, Y - 5, 'K', 1); F.put(X + 1, Y - 5, 'K', 1); F.put(X + 2, Y - 5, 'K', 1); } }); this.steam(x, y);
  },
  wheel(o, x, y, on) { const R = o.wheel, cy = y - R - 8, a0 = W0.t * .09; const c = '#c9c4d8'; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; F.put(x + Math.cos(a) * R, cy + Math.sin(a) * R, c, 1); F.put(x + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4), '#8a86a0', 1); } for (let i = 0; i < 8; i++) { const a = a0 + i / 8 * TAU, X = x + Math.cos(a) * R, Y = cy + Math.sin(a) * R; for (let k = 3; k < R; k += 1) F.put(x + Math.cos(a) * k, cy + Math.sin(a) * k, '#8a86a0', 1); const q = ['#d64a4a', '#e8b03a', '#4fa860', '#4a7ad0'][i % 4]; F.rect(fl(X) - 2, fl(Y) + 1, 5, 3, q, 1); F.rect(fl(X) - 2, fl(Y) - 1, 5, 1, '#fff', 1); if (on) for (let k = 6; k < R; k += 5) F.put(x + Math.cos(a) * k, cy + Math.sin(a) * k, BULBS[(i + fl(k / 5) + fl(W0.t * 2)) % 5], 0); } if (on) for (let i = 0; i < 24; i++) { const a = a0 + i / 24 * TAU; if ((i + fl(W0.t * 3)) % 3) F.put(x + Math.cos(a) * R, cy + Math.sin(a) * R, '#ffe9a8', 0); } },

  lake(cam) { // a sheet of ice (or water) between the far shore and the road, with a mirrored, squashed reflection
    const { W, GY, col, lid } = F, P = W0.P, iA = C('#a9cfe8'), wA = C('#4f93b4'), wF = mixc(P.mid, packA([70 * P.a[0], 130 * P.a[1], 175 * P.a[2]]), .55), wH = mixc(wF, '#ffffff', .4), fl2 = fl(W0.t * 3);
    for (let x = 0; x < W; x += 1) {
      const wx = cam + x, l = W0.world.val(wx, 'lake', 260); if (l < .02) continue;
      const d = fl(smooth(0, 1, l) * 21 + (noise(wx / 17, 31) - .5) * 4 * Math.min(1, l * 3)); if (d < 2) continue; const top = GY - d, g = W0.world.val(wx, 'g', 260), wet = g > .1 && patchTile[(fl(wx / 2) & 255)] < g * 1.25 - .12;
      for (let y = top; y <= GY; y++) {
        const k = y * W + x, q = y - top; if (q < 2) { col[k] = wet ? (q ? GR[3] : GR[1]) : q ? SN[2] : SN[0]; lid[k] = 2; continue; }
        const wob = wet ? rnd(Math.sin(y * 1.7 + W0.t * 1.6) * .8) : 0, sy = top - 1 - fl(q * 2.6) + (fl(wx + y * 5) % 7 === 0 ? 1 : 0), sk = Math.max(0, sy) * W + clamp(x + wob, 0, W - 1), L = lid[sk], base = col[sk] | 0xff000000, open = L === 5 || L === 0;
        if (wet) { const r = iceTile.d[(q * 3 % 64) * 256 + mod(fl(wx * .8) + (q & 1 ? fl2 : -fl2), 256)]; let c = mixc(base, open ? wF : wA, .5 + (bay(wx, y) > .6 ? .1 : 0)); if (r) c = mixc(c, open ? wH : SN[1], r === 1 ? .22 : .5); col[k] = c; lid[k] = L; continue; }
        const r = iceTile.d[(q * 3 % 64) * 256 + mod(fl(wx * .8), 256)], f = open ? P.iceF : iA; let c = mixc(base, f, .42 + (bay(wx, y) > .6 ? .12 : 0)); if (r) c = mixc(c, open ? P.iceHi : SN[0], r === 1 ? .35 : .6); col[k] = c; lid[k] = L;
      }
    }
  },
  sea(cam) { // the lookout: nothing but water until the sky starts. the sun or the moon lays a path on it
    const { W, GY, col, lid } = F, w = W0.world; if (w.val(cam, 'sea', 300) + w.val(cam + W, 'sea', 300) + w.val(cam + W / 2, 'sea', 300) < .02) return;
    const P = W0.P, far = mixc(P.hor, packA([90 * P.a[0], 120 * P.a[1], 170 * P.a[2]]), .55), ht = W0.heat || 0, near = packA([lerp(46, 38, ht) * P.a[0], lerp(84, 128, ht) * P.a[1], lerp(140, 176, ht) * P.a[2]]), M = Sky.pos && ((Sky.pos.sun && Sky.pos.sun.k > .1 && Sky.pos.sun) || (P.night > .1 && Sky.pos.moon)), gl = M ? (M === Sky.pos.sun ? '#ffe2a0' : W0.st.moonC) : 0, D = 27, t = W0.t;
    for (let x = 0; x < W; x++) { const v = w.val(cam + x, 'sea', 300); if (v < .02) continue; const top = GY - fl(D * smooth(0, .8, v));
      for (let y = top; y <= GY; y++) { const q = (y - (GY - D)) / D, k = y * W + x; let c = mixc(far, near, clamp(q * 1.1 + (bay(x, y) - .5) * .16)); const wave = h01(fl((x + fl(t * (3 + q * 5)) + y * 37) / (3 + fl(q * 6))), y, fl(t * .7 + y * .37)); if (wave > .93) c = mixc(c, P.hor, .5); if (M && q > .02) { const dx = Math.abs(x - M.x) / (3 + q * 15), s = (1 - dx) * (.35 + .65 * h01(fl(x / (2 + fl(q * 3))), y, fl(t * 3 + y))); if (dx < 1 && s > .34) c = mixc(c, gl, Math.min(.85, s + .1) * (M === Sky.pos.sun ? M.k : .75 * P.night)); } if (y === top) c = mixc(c, P.hor, .6); col[k] = c; lid[k] = 5; } }
  },
  ground(cam) {
    const { W, H, GY, col, lid } = F, w = W0.world, D = H - GY, S = w.seed0 & 1023, SD = Shore.tones(), N = (W >> 2) + 2, A = this.ga && this.ga.n === N ? this.ga : this.ga = { n: N, ice: new Float32Array(N), path: new Float32Array(N), g: new Float32Array(N), pave: new Float32Array(N), bloom: new Float32Array(N), petals: new Float32Array(N), sugar: new Float32Array(N), sand: new Float32Array(N), dense: new Float32Array(N), heat: new Float32Array(N), pc: [], fc: [] };
    for (let i = 0; i < N; i++) { const x = cam + i * 4; A.ice[i] = w.val(x, 'ice', 220); A.path[i] = w.val(x, 'path', 200); A.g[i] = w.val(x, 'g', 260); A.pave[i] = w.val(x, 'pave', 90); A.bloom[i] = w.val(x, 'bloom', 200) * smooth(.12, .9, A.g[i]); A.petals[i] = w.val(x, 'petals', 240) * A.g[i]; A.fc[i] = FC[w.seg(x).st.bloomI]; A.sugar[i] = w.val(x, 'sprinkle', 200) * (1 - A.g[i]); A.pc[i] = w.val(x, 'lilac', 200) > .5 ? PETAL2 : PETAL; A.sand[i] = w.val(x, 'sand', 130) * smooth(.3, .7, A.g[i]); A.heat[i] = w.val(x, 'heat', 260); A.dense[i] = w.val(x, 'dense', 240); }
    for (let x = 0; x < W; x++) { const wx = cam + x, i = x >> 2, top = GY - rnd(noise(wx / 26, S) * 2.4 * (1 - A.ice[i] * .6) * (1 - A.pave[i])), gv = A.g[i], green = gv >= 1 || patchTile[wx & 255] < gv * 1.25 - .12, pv = A.pave[i] > .5; for (let y = top; y < GY; y++) { col[y * W + x] = pv && (green || patchTile[wx & 255] < .55) ? PV[y === top ? 0 : 1] : green ? (A.sand[i] > bay(wx, y) * .9 + .05 ? SD[y === top ? 0 : 1] : (A.heat[i] > bay(wx, y) ? GR2 : GR)[y === top ? 1 : 2]) : SN[y === top ? 0 : 1]; lid[y * W + x] = 1; } }
    for (let y = GY; y < H; y++) {
      const v = (y - GY) / D, near = Math.max(0, (y - GY - 15) / D) * .5, off = fl(W0.cam * (1 + near)), row = y - GY, sr = (row * 2 % 64) * 256, pr = (row + 7 & 63) * 256, x0 = W0.cam + W / 2, inv = 1 / (1 + near);
      for (let x = 0; x < W; x++) {
        const wx = off + x, i = y * W + x, b = bay(wx, y), a = x >> 2, tx = wx & 255, rx = (near ? fl(x0 + (x - W / 2) * inv) : wx) & 255; let n = v * 4.1 + (b - .5) * 1.05 + (row > 4 && row < 14 ? .45 : 0); n = n < 0 ? 0 : n > 4 ? 4 : rnd(n); let c;
        const gv = A.g[a], pt = patchTile[pr + rx], green = gv >= 1 || (gv > .04 && pt < gv * 1.25 - .12), pv = A.pave[a] > b * .9 + .05;
        if (pv && (green || pt < .62)) { // slabs, a kerb, then the street
          if (row < 17) { const j = (row % 6 === 5 || (wx + (fl(row / 6) & 1) * 8) % 16 === 0); c = PV[j ? 3 : (h01(fl((wx + (fl(row / 6) & 1) * 8) / 16), fl(row / 6)) < .3 ? 1 : 0) + (row > 10 ? 1 : 0)]; } else if (row === 17) c = PV[0]; else if (row === 18) c = PV[3];
          else { const e = snowTile.d[sr + tx]; c = TA[e === 1 ? 0 : e ? 2 : 1]; const mid = 19 + fl((D - 19) * .42); if ((row === mid || row === mid + 1) && mod(wx, 34) < 18) c = C('#cfcfd8'); }
        } else if (green && A.sand[a] > b * .9 + .05) { // a beach: ripples, a few pebbles, and a trodden bit where he walks
          const gs = grassTile[sr + tx]; c = SD[clamp((gs ? gs === 1 ? 0 : 2 : 1) + (row > 5 && row < 14 ? 1 : 0) + (n > 3 ? 1 : 0), 0, 4)]; if (row > 15 && !gs && iceTile.d[sr + mod(wx + 40, 256)] === 1) c = SD[2]; if (h01(wx, row, 12) < .004) c = h01(wx, row, 13) < .5 ? SD[4] : C('#ffffff');
        } else if (green) {
          const wob = patchTile[tx] * 3, road = row > 4 - wob * .5 && row < 13 + wob * .8, gs = grassTile[sr + tx];
          if (road) c = EA[Math.min(3, (gs === 1 ? 0 : gs === 2 ? 2 : 1) + (row > 11 ? 1 : 0))]; else { let m = n > 2 && row < 26 ? 2 : n; if (A.dense[a] > .05) { const q = patchTile[((row * 3 + 11) & 63) * 256 + ((rx * 2 + 40) & 255)]; m = Math.min(4, rnd(m + (q > .66 ? 0 : 2) * A.dense[a] + (b - .5) * .8)); m = m < 0 ? 0 : m; } c = (A.heat[a] > b ? GR2 : GR)[gs === 1 ? Math.max(0, m - 1) : gs === 2 ? Math.min(4, m + 1) : m]; }
          if (road && row >= 5 && A.path[a] > .1) { const q = cobTile.d[(row - 5) * 128 + mod(wx, 128)]; if (q && A.path[a] > b) c = PV[q]; }
          else if (!road && row > 0) { const f = flowerTile.rank[pr + rx]; if (f < A.bloom[a]) c = A.fc[a][flowerTile.col[pr + rx]]; }
          if (A.petals[a] && h01(wx, row, 5) < .11 * A.petals[a]) c = A.pc[a][(wx + row) & 1];
        } else {
          const iv = A.ice[a], isIce = iv * 1.05 > h01(fl(wx / 3), fl(y / 2)) * .8 + b * .25;
          if (isIce && row > 2) { const g = iceTile.d[sr + mod(wx, 256)]; c = ICE[g === 1 ? Math.max(0, n - 1) : g === 2 ? 0 : Math.min(4, n + 1)]; }
          else { const g = snowTile.d[sr + mod(wx, 256)]; c = SN[g === 1 ? Math.min(4, n + 1) : g === 2 ? Math.max(0, n - 1) : g === 3 ? 0 : n]; if (row >= 5 && row < 14 && A.path[a] > .1) { const q = cobTile.d[(row - 5) * 128 + mod(wx, 128)]; if (q && A.path[a] > b) c = COB[q - 1]; } if (A.sugar[a] && h01(wx, row, 6) < .05 * A.sugar[a]) c = SUGAR[(wx * 7 + row) % 5]; }
        }
        col[i] = c; lid[i] = 1;
      }
    }
  },
  prints(cam) { const G = F.GY; for (const p of W0.prints) { const x = fl(p.x) - cam, a = W0.t - p.t; if (x < -4 || x > F.W || a > p.life) continue; const f = 1 - a / p.life, w = p.w || 2; for (let i = 0; i < w; i++) { const xx = x + i, yy = G + p.y; if (xx < 0 || xx >= F.W || bay(xx, yy + i) > f * 1.6) continue; const k = yy * F.W + xx; F.col[k] = mixc(F.col[k] | 0xff000000, p.c || '#8296c8', .5 * Math.min(1, f * 2)); } } },

  // ---- snow: three depths of flakes; z0 falls behind the houses, z1/z2 in front of everything
  fl: [],
  flakeStep(dt, camV) {
    const { W, H } = F, want = fl(W0.snow * W * H / 118); while (this.fl.length < want) this.fl.push({ x: Math.random() * W, y: Math.random() * H * (this.fl.length < 40 ? 1 : 1.1) - H * .05, z: Math.random() < .42 ? 0 : Math.random() < .8 ? 1 : 2, p: Math.random() * 6, s: .7 + Math.random() * .6 }); if (this.fl.length > want + 4) this.fl.length = Math.max(want, this.fl.length - 3);
    const wind = W0.wind * 26 + W0.gust * 44;
    for (const f of this.fl) { const k = [.45, .85, 1.35][f.z]; f.y += dt * (9 + 11 * k + Math.abs(W0.gust) * 6) * f.s; f.x += dt * (wind * k * f.s - camV * [.3, 1, 1.35][f.z] + Math.sin(W0.t * .9 + f.p) * 5 * k); if (f.y > H + 3) { f.y = -4; f.x = Math.random() * W; } if (f.x < -4) f.x += W + 8; else if (f.x > W + 4) f.x -= W + 8; }
  },
  flakes(front) {
    const { W, H, out, GY } = F, P = W0.P, c0 = mixc(P.snowF, P.mid, .35), c1 = mixc('#ffffff', P.snowF, .3), c2 = '#ffffff', kind = W0.st.flake;
    const px = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) out[y * W + x] = C(c); };
    for (const f of this.fl) { const x = fl(f.x), y = fl(f.y); if (!front) { if (f.z === 0 && y < GY) F.put(x, y, c0, 0); continue; } if (f.z === 0) continue; if (f.z === 1) { px(x, y, c1); if (f.s > 1.15) px(x + 1, y, c1); } else { px(x, y, c2); px(x + 1, y, c2); px(x, y + 1, c2); px(x + 1, y + 1, c2); if (f.s > 1.05) { if (kind === 1) { px(x - 1, y, c1); px(x + 2, y + 1, c1); px(x, y - 1, c1); px(x + 1, y + 2, c1); } else if (kind === 2) { px(x - 2, y - 1, c1); px(x + 3, y + 2, c1); px(x - 2, y + 2, c1); px(x + 3, y - 1, c1); px(x - 1, y, c1); px(x + 2, y + 1, c1); px(x, y - 2, c1); px(x + 1, y + 3, c1); } } } }
  },
  glitch() { const { W, H, out } = F, r = new Rng(fl(W0.t * 14)); for (let k = 0; k < 9; k++) { const y0 = r.i(0, H - 12), h = r.i(2, 10), d = r.i(-26, 26); for (let y = y0; y < y0 + h; y++) { const row = out.slice(y * W, y * W + W); for (let x = 0; x < W; x++) out[y * W + x] = row[mod(x + d, W)]; } } },
};

// ---------------------------------------------------------------- speech bubbles, drawn after lighting so they stay readable
const Bubbles = {
  list: [],
  say(who, text, o = {}) { if (Cfg.study) return 1; this.list = this.list.filter(b => b.who !== who && b.t < b.dur * .7);   // an answer takes the place of what was just said, it isn't stacked on top
    const lines = text.split('\n').flatMap(l => wrapText(l, o.max || 104)), n = text.length; const b = { who, text, lines, n, t: 0, dur: o.dur || 1.5 + n * .062, c: o.c || (who === Clw ? 'B' : '#fbf6ea'), ink: o.ink || (who === Clw ? '#000000' : '#33211a'), shake: o.shake }; this.list.push(b); Snd.talk(who === Clw ? 1.25 : (who.pitch || .8), Math.min(8, n)); return b.dur; },
  step(dt) { for (const b of this.list) b.t += dt; this.list = this.list.filter(b => b.t < b.dur && !b.who.dead); },
  clear(who) { this.list = this.list.filter(b => b.who !== who); },
  draw() {
    const { W, H, out } = F, px = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) out[y * W + x] = c; };
    const used = [];
    for (const b of this.list) {
      const [hx, hy] = b.who.head(); if (hx < -30 || hx > W + 30) continue; if (b.H !== H) { b.H = H; b.y = undefined; b.win = []; b.lift = undefined; }
      const size = () => { w = Math.max(...b.lines.map(textW)) + 9; h = b.lines.length * 9 + 5; }; let w, h; size(); let x = fl(clamp(hx - 7, 3, W - w - 3)), y = fl(hy - h - 5); if (b.shake) x += fl(b.t * 20) % 2;
      if (b.who !== Clw && !Clw.hidden) { // small friends: beside him if there's room, over his hat if not. never on it. decided once, looking ahead to where they'll be when they're done talking
        const L = Clw.x - 12, R = Clw.x + 12, low = () => y + h > Clw.hd[1] - 3, side = q => q > Clw.x ? (Math.max(q - 7, R) + w + 3 <= W && q - 2 >= R ? Math.max(q - 7, R) : null) : (Math.min(q - 7, L - w) >= 3 && q + 5 <= L ? Math.min(q - 7, L - w) : null), rel = (b.who.vx || 0) - W0.speed;
        if (b.lift === undefined) { if (low() && side(hx) === null && hx > R && Math.abs(rel) < 1 && W - R - 3 >= 58) { const l = wrapText(b.text, W - R - 12); if (l.length < 4 && Math.max(...l.map(textW)) + 12 <= W - R) { b.lines = l; size(); y = fl(hy - h - 5); } } b.lift = low() && (side(hx) === null || side(hx + rel * (b.dur - b.t)) === null); }
        if (low() && !b.lift) { const q = side(hx); if (q === null) b.lift = true; else x = fl(q); } if (b.lift) y = Math.min(y, fl(Clw.hd[1] - h - 5));
      }
      if (y < 2) y = 2; const y0 = y; for (const u of used) if (x < u.x + u.w + 2 && x + w + 2 > u.x && y < u.y + u.h + 5 && y + h + 5 > u.y) y = u.y - h - 5; if (y < 2) y = y0;
      // he bobs with every step and small friends hop, the bubble doesn't: it keeps the highest spot of the last .7 seconds, and only sinks, slowly, once there's really room below
      b.win.push(y); if (b.win.length > 21) b.win.shift(); const top = Math.min(...b.win); if (b.y === undefined || top < b.y) b.y = top; else if (top > b.y + (b.sink ? 0 : 3)) { b.sink = 1; b.y++; } else b.sink = 0; y = b.y; used.push({ x, y, w, h });
      const c = C(b.c), ink = C(b.ink), pop = b.t < .07 ? 2 : 0;
      for (let j = pop; j < h - pop; j++) for (let i = pop; i < w - pop; i++) { if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue; px(x + i, y + j, c); }
      const tx = fl(clamp(hx - 2, x + 3, x + w - 7)); for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - j; i++) px(tx + i, y + h - pop + j, c);
      let left = fl(b.t * 34); b.lines.forEach((l, k) => { let xx = x + 5; for (const ch of l) { if (left-- <= 0) return; const g = FONT[ch] || FONT['?'], cc = ch === '♥' ? C('Z') : ink; g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') px(xx + i, y + 4 + k * 9 + j, cc); }); xx += glyphW(g) + 1; } });
    }
  },
};
