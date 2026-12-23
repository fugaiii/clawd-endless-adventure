'use strict';
/* train: a little line with a platform at each end. he gets on, the road rushes by, and he has the whole cabin to himself.
   the train never moves on its own: it stays with him (Clw.wx) while the camera does the travelling */
const LIVERY = [['#f0e4cc', '#2f6b5a', '#1f4a40'], ['#f0e4cc', '#b8423f', '#7e2a30'], ['#e4e8f0', '#3b5a9a', '#27407a'], ['#f3dfb8', '#7a4a8a', '#553064']];
const CAR = 104, SEAT_AT = 24;   // his window sits this far left of the door
KINDS.station = (r, st, g, name = 'HALT') => {
  const W = 132, s = new Spr(W, 74), L = [], roof = st.roofs[0], rd = mixc(roof, '#000000', .28), b = '#a8695a', d = '#85503f'; s.rect(0, 66, W, 8, '#9497ab'); s.rect(0, 66, W, 1, '#c3c8da'); s.rect(0, 68, W, 1, '#f3c13f');
  s.rect(34, 26, 64, 40, b); for (let y = 28; y < 66; y += 4) for (let x = 34 + (y % 8 ? 3 : 0); x < 96; x += 7) s.rect(x, y, 4, 1, d); s.rect(86, 26, 12, 40, mixc(b, '#000000', .14)); for (let y = 0; y < 13; y++) { const w = 26 + y * 1.2; s.rect(66 - w, 14 + y, w * 2, 1, y % 4 === 3 ? rd : roof); if (y < 5) s.rect(66 - w, 14 + y, w * 2, 1, SNOW[y > 3 ? 1 : 0]); }
  s.rect(60, 2, 12, 13, b); s.disc(66, 8.5, 4.6, '#4b4658'); s.disc(66, 8.5, 3.7, win('#fff0c0')); s.rect(58, 0, 16, 2, rd); s.rect(58, 0, 16, 1, SNOW[0]);
  for (const x of [40, 82]) { s.rect(x - 1, 41, 12, 14, d); s.rect(x, 42, 10, 12, win('#ffd873')); s.rect(x + 4, 42, 1, 12, d); L.push([x + 5 - W / 2, -26, 20, .5]); } s.rect(59, 42, 14, 24, '#5f4030'); s.rect(61, 44, 4, 9, win('#ffe9a8')); s.rect(67, 44, 4, 9, win('#ffe9a8'));
  for (const x of [6, 26, 104, 124]) { s.rect(x, 34, 2, 32, '#3a3642'); s.rect(x - 2, 34, 6, 1, '#3a3642'); } for (const [x, w] of [[0, 34], [98, 34]]) { s.rect(x, 30, w, 4, rd); s.rect(x, 30, w, 1, roof); s.rect(x, 28, w, 2, SNOW[0]); for (let i = 1; i < w; i += 4) s.put(x + i, 34, rd); }
  const tw = textW3(name), x0 = fl(66 - tw / 2) - 4; s.rect(x0, 16, tw + 8, 9, '#231f2c'); s.rect(x0 + 1, 17, tw + 6, 7, '#3b5a9a'); s.text3(name, x0 + 4, 18, '#ffffff'); L.push([-50, -34, 22, .5], [50, -34, 22, .5]); return { s, L, clock: [0, -65.5], thr: .1 };
};
function carSprite(c, engine, g) {
  const [lt, dk, dd] = c, s = new Spr(CAR, 48, 0); Spr.track = true;
  if (engine) { // a small, round, very proud steam engine
    s.rect(2, 12, 30, 28, dk); s.rect(0, 8, 34, 5, '#2a2735'); s.rect(0, 7, 34, 1, SNOW[0]); s.rect(7, 16, 10, 11, win('#ffd98a')); s.rect(21, 16, 7, 11, win('#ffd98a')); s.rrect(32, 17, 44, 18, dd); s.rect(33, 18, 42, 4, dk); for (const x of [42, 54, 66]) s.rect(x, 17, 2, 18, '#e8b84a'); s.disc(76, 26, 9, '#3a3642'); s.disc(76, 26, 6.6, '#5b5f78'); s.disc(76, 26, 2.4, win('#fff3c4')); s.rect(62, 4, 8, 13, '#2a2735'); s.rect(60, 2, 12, 4, '#3a3642'); s.disc(48, 16, 4, '#e8b84a'); s.rect(0, 36, 84, 4, '#2a2735'); s.rect(82, 34, 8, 8, '#b8423f'); s.rect(84, 32, 3, 3, '#ffd34e');
  } else {
    s.rrect(0, 6, CAR, 5, '#3a3642'); s.rect(3, 4, CAR - 6, 2, '#4b4658'); s.rect(4, 3, CAR - 8, 1, SNOW[0]); s.rect(2, 4, CAR - 4, 1, SNOW[1]); s.rect(1, 10, CAR - 2, 18, lt); s.rect(1, 28, CAR - 2, 10, dk); s.rect(1, 27, CAR - 2, 1, '#e8b84a'); s.rect(1, 36, CAR - 2, 2, dd); s.rect(1, 38, CAR - 2, 3, '#2a2735');
    for (const x of [6, 28, 72]) { s.rect(x - 1, 12, 20, 15, dd); s.rect(x, 13, 18, 13, win('#ffd98a')); s.rect(x, 13, 18, 1, win('#fff0c0')); s.rect(x + 1, 21, 7, 5, '#a8434a'); s.rect(x + 11, 21, 7, 5, '#a8434a'); s.rect(x + 1, 21, 7, 1, '#c2636a'); s.rect(x + 11, 21, 7, 1, '#c2636a'); } s.rect(52, 12, 15, 26, dd); s.rect(53, 13, 13, 24, dk); s.rect(59, 13, 1, 24, dd); s.rect(54, 16, 4, 9, win('#ffd98a')); s.rect(61, 16, 4, 9, win('#ffd98a')); s.rect(CAR - 9, 13, 5, 12, win('#ffd98a'));
  } Spr.track = false; melt(s, g > .5 ? 1 : 0); return s;
}
const Train = {
  line: null,   // { a, b, x: where the train stands when it isn't carrying him, on, door, v }
  set(a, b) { const c = LIVERY[W0.world.st.seed % LIVERY.length]; this.line = { a, b, x: a, on: 0, door: 1, smoke: 0, car: carSprite(c, 0, W0.g), eng: carSprite(c, 1, W0.g), c }; W0.actors.push({ x: 1e9, z: 4.2, by: 7, keep: 1, step(dt) { if (Train.line !== this.l) this.dead = 1; else Train.step(dt); }, draw() { Train.draw(); }, l: this.line }); },
  pos() { const L = this.line; return L.on ? Clw.wx : L.x; },
  step(dt) { const L = this.line; if (L.gone) { L.v = Math.min(120, L.v + dt * 40); L.x += L.v * dt; if (L.x - W0.cam > F.W + 320 || L.x > L.b + 400) this.line = null; } else if (!L.on && L.b - W0.cam < -260) this.line = null; if (this.line) L.speed = L.on ? W0.speed : L.gone ? L.v : 0; },
  rails(cam) { // sleepers and two rails, just behind his lane. a buffer at each end
    const L = this.line; if (!L) return; const { W, GY, col, lid } = F, a = L.a - 150, b = L.b + 230; for (let x = 0; x < W; x++) { const wx = cam + x; if (wx < a || wx > b) continue; const put = (r, c) => { const k = (GY + r) * W + x; col[k] = C(c); lid[k] = 1; }; if (mod(wx, 6) < 3) for (const r of [4, 5, 6, 7, 8]) put(r, r === 8 ? '#4a342a' : '#6b4a34'); put(5, '#c3c8da'); put(7, '#dfe4f0'); } for (const e of [a, b]) { const x = fl(e) - cam; F.rect(x - 2, GY - 4, 4, 13, '#4b4658', 1); F.rect(x - 4, GY - 4, 8, 5, '#d64a4a', 1); F.rect(x - 1, GY - 4, 2, 5, '#ffffff', 1); }
  },
  draw() {
    const L = this.line; if (!L) return; const x = fl(this.pos()) - fl(W0.cam), y = F.GY + 7, on = W0.P.lamp > .15 ? 1 : 0, bump = L.speed > 20 && fl(W0.t * 7) % 9 === 0 ? 1 : 0, x0 = x - 59;   // the door is 59 into the car
    const wheels = (X, list, R) => { for (const w of list) { const cx = X + w, cy = y - R + 1, a = this.pos() / R; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = i * i + j * j; if (d <= R * R) F.put(cx + i, cy + j, d > (R - 1.4) ** 2 ? '#8a8fa8' : '#3a3642', 1); } for (let k = 0; k < 2; k++) F.put(cx + Math.cos(a + k * Math.PI) * (R - 2), cy + Math.sin(a + k * Math.PI) * (R - 2), '#c3c8da', 1); } };
    const car = (X, s) => { if (X < F.W + 4 && X > -CAR - 4) F.blit(s, X, y - 1 - bump + 0, 1, { win: on }); };
    car(x0 - CAR - 3, L.car); car(x0, L.car); car(x0 + CAR + 3, L.eng); for (const X of [x0 - CAR - 3, x0]) wheels(X, [14, 26, 78, 90], 5); wheels(x0 + CAR + 3, [12, 38, 54, 70], 7); if (on) { for (const X of [x0 - CAR - 3, x0]) for (const w of [15, 37, 81]) F.light(X + w, y - 28, 20, .45); F.light(x0 + CAR + 3 + 84, y - 22, 46, .8); }
    { const X = x0 + 53, k = rnd(6 * (1 - L.door)); F.rect(X, y - 34 - bump, 13, 24, on ? '#e8b468' : '#6b4a3c', on ? 0 : 1); for (const d of [0, 1]) for (let i = 0; i < k + 1; i++) { const xx = d ? X + 12 - i : X + i; F.rect(xx, y - 34 - bump, 1, 24, L.c[1], 1); if (i > 0 && i < 5) F.rect(xx, y - 31 - bump, 1, 9, on ? '#ffd98a' : GLASS[0], on ? 0 : 1); } }
    for (let i = 0; i < 7; i++) { const p = mod(W0.t * (.35 + L.speed * .006) + i / 7, 1), k = 2 + p * 5; F.rect(fl(x0 + CAR + 3 + 64 - p * (8 + L.speed * .55)), fl(y - 48 - p * 26), k, k * .8, mixc(W0.P.smoke, W0.P.mid, p * .8), 5); }
    if (L.on) this.him(x0 + 28, y - 34 - bump, on);
  },
  him(X, Y, on) { // the window seat
    const t = Clw.t, cv = this.cv || (this.cv = newCv()), f = cv.clear(), nap = Clw.a.nap && mod(t, 46) > 22 && mod(t, 46) < 42, c = mod(t, 13), sip = !nap && c > 9 && c < 10.4, b = fl(W0.t * 3.1) % 7 === 0 ? 1 : 0, i = clawd(f, { view: nap ? 'front' : c < 5 ? 'qr' : c < 8 ? 'front' : 'sr', eyes: nap ? 'closed' : sip ? 'closed' : blinkNow(t) ? 'blink' : c > 6 && c < 8 ? 'happy' : 'normal', lookv: 0, ra: sip ? 'mid' : 'side', y: 56 + b }); const hat = Wear.hat(); if (hat) drawHat(f, i, hat); if (!nap && c > 8) item(f, isSpring() ? 'tea' : 'mug', i.rh[0] - 2, i.rh[1] - 3);
    for (let y = 0; y < 13; y++) for (let x = 0; x < 18; x++) { const p = f.px[(y + 49) * 96 + x + 39]; F.put(X + x, Y + y, p ? p : y > 8 ? (x < 1 || x > 16 ? '#7e2a30' : '#a8434a') : on ? '#f0c27a' : '#8a6a5a', p ? 0 : on ? 0 : 1); } for (let k = 0; k < 4; k++) { const q = mod(-W0.cam * .3 + k * 9, 30); if (q < 18) F.put(X + q, Y + 2 + k * 2, mixc('#ffffff', W0.P.mid, .4), on ? 0 : 1); }
    Clw.hd = [X + 9, Y - 2]; if (nap) Scene.zzz(X + 12, Y - 2, W0.t * .5);
  },
  quit() { const L = this.line; if (!L) return; L.x = this.pos(); L.on = 0; L.door = 0; L.gone = 1; L.v = Math.max(20, W0.speed); },   // study mode: he's out, the train goes on without him
};
EV.ride = function () {
  if (Train.line) return; const w = W0.world, here = BIOMES_AT(), city = here === 'city', to = city ? R0.pick(isSpring() ? ['meadow', 'sakura', 'lake', 'village'] : ['village', 'lake', 'market']) : 'city', a = spot(fl(W0.cam + F.W + 100), 74, 1); const o = w.make('station', R0, a, R0.pick(city ? ['CENTRAL', 'GRAND CENTRAL UNIT', 'CITY'] : ['SLEEPY HALT', 'PLATFORM 0', 'NOWHERE', 'LOCALHOST', 'STATION 404'])); o.by = 2; o.z = .6; clearSpot(a, 72, 1); W0.extras = W0.extras.filter(q => Math.abs(q.x - a) > 66 + q.s.w / 2); W0.extras.push(o);
  const x = w.bend(a + R0.i(1900, 2700), { b: to, len: R0.i(2300, 3000), via: here }), b = x.x0 + 520; x.mx = x.x0 + 1300; Train.set(a, b); Train.line.to = to; book(a, () => Clw.start('board'));
};
Object.assign(ACTS, {
  board: { dur: 3.4, enter() { this.appt = null; }, step(dt, t, a) { const L = Train.line; if (!L) return this.start('walk'); this.yo = -6 * smooth(.3, 1.1, t); L.door = t < 1.7 ? 1 : 1 - clamp((t - 1.7) / .5); if (t > 1.6 && !this.hidden) { this.hidden = 1; } if (t > 1.75 && !a.s) { a.s = 1; Snd.door(); } if (t > 2.4 && !a.w) { a.w = 1; Snd.train(); L.on = 1; } }, draw(f, t) { const w = fr(t, 150) % 2; return t < .25 ? clawd(f, { eyes: 'happy' }) : clawd(f, { view: 'back', la: 'short', ra: 'short', legs: t > .35 && t < 1.4 ? (w ? [1, 0, 1, 0] : [0, 1, 0, 1]) : [0, 0, 0, 0] }); }, end() { return 'ride'; } },
  ride: { dur: 1e9, quiet: 1, enter(a) { this.hidden = 1; Train.line.on = 1; Train.line.door = 0; a.nap = R0.ok(.5); a.say = R0.ok(.6) ? R0.pick(['window seat.', 'choo.', 'look at it go.', 'i have the whole cabin.', 'my legs are on holiday.', 'O(1) walking.']) : 0; },
    speed(t) { const L = Train.line; if (!L) return 0; const d = L.b - this.wx; return Math.max(d > .5 ? 3 : 0, Math.min(84, t * 13, Math.sqrt(Math.max(0, 2 * 13 * d)))); },
    step(dt, t, a) { const L = Train.line; if (!L) { this.hidden = 0; return this.start('walk'); } const d = L.b - this.wx, sp = W0.speed; if (a.say && t > 7 && !a.s) { a.s = 1; Bubbles.say(this, a.say); } a.c = (a.c || 0) + sp * dt; if (a.c > 52) { a.c = 0; Snd.clack(); later(.13, () => Snd.clack()); } if (sp > 4 && sp < 62 && (a.p = (a.p || 0) + dt) > .16 + 7 / (sp + 6)) { a.p = 0; Snd.chuff(sp); } if (d < 60 && d > 1 && !a.br) { a.br = 1; Snd.brake(); }
      if (!L.end && L.b - W0.cam < F.W + 330 && L.b - W0.cam > F.W + 80) { L.end = 1; const o = W0.world.make('station', R0, L.b, { city: 'CENTRAL', sakura: 'BLOSSOM HILL', lake: 'LAKESIDE', meadow: 'MEADOW END' }[L.to] || 'VILLAGE'); o.by = 2; o.z = .6; clearSpot(L.b, 72, 1); W0.extras.push(o); }
      if (d < .6) { W0.cam = L.b - this.x; this.start('alight'); } }, draw() { } },
  alight: { dur: 2.6, enter() { this.hidden = 1; const L = Train.line; if (L) { L.x = this.wx; L.on = 0; } }, step(dt, t, a) { const L = Train.line; if (L) L.door = t < 1.9 ? clamp((t - .3) / .4) : 1 - clamp((t - 2.1) / .4); if (t > .3 && !a.s) { a.s = 1; Snd.door(); } if (t > .7) this.hidden = 0; this.yo = -6 * (1 - smooth(.8, 1.6, t)); }, draw(f, t) { const w = fr(t, 150) % 2; return this.yo < -.5 ? clawd(f, { legs: w ? [1, 0, 1, 0] : [0, 1, 0, 1], la: 'short', ra: 'short', eyes: 'happy' }) : clawd(f, { eyes: 'happy', la: fr(t, 220) % 2 ? 'high' : 'side' }); }, end() { if (R0.ok(.5)) Bubbles.say(this, R0.pick(Train.line && Train.line.to === 'city' ? ['so many windows.', 'the big city.', 'it smells like bagels.', 'mind the gap. i minded it.'] : ['fresh air.', 'quiet. good.', 'we are here. wherever here is.'])); } },
});
Object.assign(CONTEXT, { board: ['Boarding', 'Boarded', 'ticket', () => 1], ride: ['Riding the train', 'Rode the train', 'fields', .9], alight: ['Arriving', 'Arrived', 'gap minded', () => 1] });
GAP.ride = 70;

// ---------------------------------------------------------------- the lookout: rare, and he has a talent for arriving at sunset
const Lookout = {
  t: 0, day: null, seen: null,
  sweet() { const s = W0.world.seg(Clw.wx); if (isSpring() || s.asked || !['village', 'market'].includes(s.b) || s.x1 < W0.cam + F.W + 300) return; s.asked = 1; if (h01(s.seed, s.x0, 88) < .16) W0.world.bend(s.x1, { b: 'ginger', len: 1400, via: s.b }); },   // some streets in winter turn into cake. the same ones every time
  step(dt) { // a while before the sun goes down, once in a few days, the road bends towards the sea
    this.t += dt; if (this.t < 2) return; this.t = 0; this.sweet(); if (BIOMES_AT() === 'horizon') return this.stop(); const rate = Cfg.real ? 1 / 3600 : DAYS[Cfg.day][1] ? 24 / (DAYS[Cfg.day][1] * 3600) : 0; if (!rate || Train.line) return; const lead = (F.W + 210) / 15 * rate, h = W0.hour + lead, s = Season.sunset(), d = fl(W0.t * rate / 24 + .5) + ':' + W0.world.name; if (h < s - .22 || h > s + .2 || this.day === d) return; this.day = d;
    if (!R0.ok(.36) || W0.rain > .2) return; this.go();
  },
  stop() { // he waits for the good part, if there is one coming
    const g = W0.world.seg(Clw.wx), d = W0.hour - Season.sunset(), p = (Clw.wx - g.x0) / (g.x1 - g.x0); if (this.seen === g || !free() || Clw.mode || Dir.chat || p < .1 || W0.rain > .3) return; if (d < -.05 && d > -.6 && p < .8) return; this.seen = g; if (R0.ok(.85)) Dir.run('sunset');
  },
  go() { const w = W0.world; w.bend(W0.cam + F.W + 180, { b: 'horizon', len: 2700, mark: R0.ok(.75) ? 'lonetree' : 'telescope', via: BIOMES_AT() === 'city' ? 'village' : BIOMES_AT() }); this.at = W0.t; },
};
