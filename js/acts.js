'use strict';
/* acts: Clawd's behaviours. Each act draws him into a small canvas from his local time t; `speed` moves the world. */
const GAIT = [[1, 0], [0, 0], [-1, 0], [0, 1]];
const fr = (t, ms) => fl(t * 1000 / ms);
const blinkNow = t => mod(t, 3.9) < .13 || mod(t, 11.3) < .12;
const seqAt = (t, seq) => { for (const [d, v] of seq) { if (t < d) return v; t -= d; } return seq[seq.length - 1][1]; };
const R0 = new Rng((Math.random() * 4294967296) >>> 0);

const Clw = {
  x: 90, home: 90, yo: 0, act: 'walk', t: 0, a: {}, cv: newCv(), hat: 'knit', snow: 0, annoy: 0, calm: 0, react: null, sulk: 0, walked: 0, mode: null, modeT: 0, appt: null, lost: null, hd: [90, 80], shadow: 1,
  get wx() { return W0.cam + this.x; },
  head() { return this.hd; },
  start(name, a = {}) { a = a || {}; if ((this.act === 'gone' || this.act === 'storm') && !['gone', 'back', 'walk'].includes(name)) return; this.hidden = 0;
    if (!this.hat && !this.lost && this.a.h) { this.lost = { hat: this.a.h, at: W0.t + R0.f(60, 160) }; if (this.a.o) this.a.o.dead = 1; } else if (!this.hat && !this.lost && this.a.hat) this.hat = this.a.hat;   // interrupted mid-hat: it's never gone for good
    if (this.act === 'inn' && this.a.door) this.a.door.busy = 0; if (this.act === 'nap' || this.act === 'inn') Snd.muffle(false); this.act = name; this.a = a; this.t = 0; this.yo = 0; this.shadow = 1; const A = ACTS[name]; this.dur = a.dur || (typeof A.dur === 'function' ? A.dur(a) : A.dur); A.enter && A.enter.call(this, a); },
  setMode(m, s) { this.mode = m; this.modeT = s; },
  busy() { return this.act !== 'walk' || !!this.appt; },
  // study mode: back to walking, whatever he was up to. off a bench or out of bed takes a few seconds, the rest is instant
  settle() { this.appt = null; Bow.his = 0; this.annoy = 0; this.react = null; this.a.nextArgs = null; if (['board', 'ride', 'alight'].includes(this.act)) { Train.quit(); return this.start('walk'); } if (this.act === 'inn' && this.t < 2.2) { this.a.door.open = 0; this.a.door.z = .6; return this.start('walk'); } if (['storm', 'gone', 'back'].includes(this.act)) { if (this.act === 'storm' && this.t < 1.8) this.start('walk'); else this.start('back', { quick: 1 }); return; } if (!['walk', 'sit', 'nap', 'camp', 'inn', 'zen', 'laptop', 'skate'].includes(this.act)) return this.start('walk'); Bubbles.clear(this); const a = this.a, A = this.act; if (A === 'inn') { a.night = 0; a.L = Math.min(a.L, Math.max(0, this.t - 2.2) + 1); } else if (['sit', 'nap', 'camp'].includes(A)) { a.night = 0; if (a.stay) { a.stay = 0; } this.dur = Math.min(this.dur, Math.max(this.t, a.t0) + (A === 'nap' ? WAKE : .3) + DOWN); } else if (A === 'zen') this.dur = Math.min(this.dur, this.t + 1.9); else if (['laptop', 'skate'].includes(A)) this.dur = Math.min(this.dur, this.t + .4); },
  step(dt) {
    const A = ACTS[this.act]; this.t += dt; this.modeT -= dt; if (this.modeT <= 0) this.mode = null;
    if (this.react && (this.react.t -= dt) <= 0) this.react = null;
    let sp = typeof A.speed === 'function' ? A.speed.call(this, this.t, this.a) : A.speed || 0; W0.speed = sp;
    if (this.act === 'walk' || sp > 2) this.snow = Math.max(0, this.snow - dt * .06); else this.snow = Math.min(1.5, this.snow + dt * .022 * W0.snow * (this.act === 'nap' ? 1.6 : 1));
    A.step && A.step.call(this, dt, this.t, this.a);
    if (sp > 0) { const p0 = fl(this.walked / 2); this.walked += sp * dt; if (fl(this.walked / 2) !== p0 && !A.quiet) this.stepped(sp); }
    if (this.appt && this.act === 'walk' && this.wx >= this.appt.x) { const p = this.appt; this.appt = null; W0.cam = p.x - this.x; p.go(); return; }
    if (this.t >= this.dur && this.act === ACTS_NAME(A)) { const e = A.end && A.end.call(this, this.a); if (this.act === ACTS_NAME(A) && this.t >= this.dur) this.start(e && !Cfg.study ? e : 'walk', e && !Cfg.study ? this.a.nextArgs : {}); }
  },
  stepped(sp) {
    const k = fl(this.walked / 2) % 4, ice = W0.world.val(this.wx, 'ice') > .5; if (k % 2) return;
    if (W0.world.val(this.wx, 'g') < .5 && W0.world.val(this.wx, 'pave') < .5) W0.prints.push({ x: this.wx - 6 + (k ? 9 : 0), y: k ? 9 : 8, t: W0.t, life: ice ? 5 : 24 }); if (W0.prints.length > 160) W0.prints.shift();
    UI.step();
  },
  draw() {
    if (this.hidden) return; const f = this.cv.clear(), A = ACTS[this.act], y = F.GY + 9 + rnd(this.yo), x = fl(this.x);
    const info = A.draw.call(this, f, this.t, this.a) || { x: 40, w: 16, top: 56, hx: 48, view: 'front' };
    // footsteps: a leg that was up and is now down has landed. listening to the drawn legs keeps the sound glued to the picture
    const L = info.legs, on = W0.speed > 2 || ['storm', 'back', 'inn'].includes(this.act); if (L && this.legs && on && L.some((v, i) => !v && this.legs[i] > 0)) this.land = 1; this.legs = L; if (!on) this.land = 0;
    if (this.land && this.yo > -.6) { this.land = 0; const w = W0.world, wx = this.wx; Puddle.step(wx); Snd.stepSound(W0.speed > 30 || this.act === 'storm', w.val(wx, 'ice') > .5, w.val(wx, 'pave') > .5 ? 'stone' : w.val(wx, 'g') > .5 ? 'grass' : 0); }
    const hat = Wear.hat(); if (!info.noHat) {
      if (Crush.blush > 0) blushOn(f, info, Crush.blush, BLUSH.him); Wear.dress(f, info, this.act);
      if (hat) drawHat(f, info, hat, 0, info.hatY || 0);
    }
    if (this.snow > .06 && !info.noSnow) pileSnow(f, this.snow, info.x, info.x + info.w);
    info.post && info.post(f, info);
    if (this.shadow) { const w = 18 - Math.min(8, Math.abs(this.yo) * .5); for (let i = -w >> 1; i < w >> 1; i++) for (let j = 0; j < 2; j++) { const xx = x + i, yy = F.GY + 9 + j; if (xx >= 0 && xx < F.W && (j === 0 || Math.abs(i) < w * .36)) { const q = yy * F.W + xx; F.col[q] = mixc(F.col[q] | 0xff000000, '#5f74ac', .5); } } }
    F.blit(f, x, y, 0); this.hd = [x + info.hx - 48, y - 71 + info.top - (hat && !info.noHat ? hatH(hat) : 1)];
  },
  // real seconds, also while paused or in another tab: 20 quiet seconds after the last poke he starts forgetting them, one every 15
  cool(sec) { if (this.annoy > 0 && (this.calm -= sec) <= 0) { const k = 1 + fl(-this.calm / 15); this.annoy = Math.max(0, this.annoy - k); this.calm += k * 15; } },
  // pokes 1 to 5: he keeps walking, only his face and his words change. 6: he stops. 7: he leaves
  poke() {
    if (this.hidden || ['storm', 'back', 'inn'].includes(this.act)) return; const now = W0.t; if (now - (this.lastPoke || -9) < .22) return; this.lastPoke = now; UI.count('pokes');
    if (Cfg.study) { Snd.pop(.8); this.setMode('happy', 2.5); return; }   // you're studying. he knows. he forgives you
    if (this.act === 'hello') this.start('walk');   // fine, no waving then
    this.annoy = Math.min(this.a.night ? 5 : 7, this.annoy + 1); this.calm = 20; const n = this.annoy; Snd.pop(.8 + n * .08);
    if (n >= 7) { this.appt = null; this.react = null; return this.start('storm'); }
    const nap = this.act === 'nap', L = nap ? ['5 more minutes...', 'mrrp. sleeping.', 'the build is still running. shh...', 'zzz... segfault... zzz...'] : n < 2 ? ['?', 'hm?', 'hi :3', 'boop received.'] : n < 3 ? ['hey!', 'that tickles!', 'ok. that was two boops.', 'yes? i am walking.'] : n < 4 ? ['stop thaaat...', 'i am in the zone...', 'poke count: too many.', 'do you need something?'] : n < 5 ? ['ok. enough.', 'sudo stop!', 'i will tell your mom.', 'ERR_TOO_MANY_POKES'] : n < 6 ? ['STOP IT!', 'i have a snowball and i WILL use it.', 'last warning...'] : ['I AM SO CLOSE TO LEAVING.', 'one more and i walk. FASTER.', 'i stopped walking for this.'];
    Bubbles.say(this, R0.pick(L), { shake: n >= 5, c: n >= 5 ? '#ff9a8a' : undefined });
    if (n >= 6 && ['walk', 'run', 'skip'].includes(this.act)) { this.react = null; this.start('poked', { n, dur: 2.6 }); } else this.react = { n, t: 1.5 + n * .2, d: 1.5 + n * .2 };
  },
};
const _an = new Map(); const ACTS_NAME = A => { if (!_an.size) for (const k in ACTS) _an.set(ACTS[k], k); return _an.get(A); };

// shared drawing helpers -------------------------------------------------------------
const up1 = (f, o = {}) => clawd(f, { ...o, y: 57, h: 11 });   // the reference "breath": head drops one pixel
// a book held up to read is seen from outside: two covers, a spine, and just the edge of the pages on top. every now and then he turns one
function openBook(g, t, [c, lo, hi], hand, heart) {
  g.rect(42, 60, 6, 2, 'T'); g.rect(49, 60, 6, 2, 'T'); const u = mod(t, 7.5) - 6.9; if (u > 0) g.rect(fl(lerp(53, 43, u / .6)), 58, 1, 3, 'T'); g.rect(41, 61, 15, 8, c); g.rect(41, 61, 15, 1, hi); g.rect(41, 68, 15, 1, lo); g.rect(47, 61, 3, 8, lo); g.rect(48, 61, 1, 8, c);
  if (heart) g.art(['Z.Z', 'ZZZ', '.Z.'], 51, 63); else { g.put(51, 63, 'T'); g.put(52, 64, 'T'); g.put(51, 65, 'T'); g.rect(53, 66, 2, 1, 'T'); } g.rect(38, 63, 3, 3, hand); g.rect(56, 63, 3, 3, hand);
}
function walkPose(f, walked, o = {}) { const p = fl(walked / 2) % 4, a = GAIT[p], b = GAIT[(p + 2) % 4], s = p % 2; return clawd(f, { view: 'qr', legs: [a[1], b[1], a[1], b[1]], dx: [a[0], b[0], a[0], b[0]], y: 56 + s, h: 12 - s, ...o }); }
function steam(f, x, y, t, c = 'L') { for (let i = 0; i < 2; i++) { const p = mod(t * .8 + i * .5, 1); f.put(x + i * 2 + Math.sin(p * 7 + i), y - p * 7, p > .7 ? 'g' : c); } }
function notes(f, info, t, n = 2) { for (let i = 0; i < n; i++) { const p = mod(t * .42 + i / n, 1); if (p < .06) continue; item(f, i % 2 ? 'note' : 'note2', info.hx + 9 + p * 9 + Math.sin(p * 8 + i) * 2, info.top - 6 - p * 17, { map: { B: i % 2 ? 'P' : 'B' } }); } }
function zs(f, info, t) { for (let i = 0; i < 3; i++) { const p = mod(t * .32 + i / 3, 1); if (p > .05 && p < .94) item(f, p < .45 ? 'z' : 'z2', info.hx + 7 + p * 12 + Math.sin(p * 8), info.top - 8 - p * 20); } }
function sparkles(f, t, pts) { pts.forEach(([x, y], i) => { const k = fl(t * 6 + i * 2) % 4; if (k === 0) f.put(x + 1, y + 1, 'W'); else if (k < 3) item(f, 'sparkle', x, y); }); }
function breath(f, info, t) { const p = mod(t, 4.6); if (p > 1.1) return; const x = info.x + info.w + 2 + p * 5, y = info.top + 6 - p * 3; if (p < .35) f.rect(x, y, 2, 1, 'w'); else if (p < .75) { f.rect(x, y, 3, 2, 'w'); f.put(x + 1, y - 1, 'w'); } else { f.put(x, y, 'L'); f.put(x + 3, y - 1, 'L'); } }
const pokeEyes = (n, t) => n < 2 ? (t < .4 ? 'big' : 'normal') : n < 3 ? 'happy' : n < 4 ? 'worried' : 'angry';
function fume(g, i, t) { for (let k = 0; k < 2; k++) { const p = mod(t * 1.6 + k * .5, 1); g.rect(37 - p * 3, i.top - p * 9, 2, 2, 'L'); g.rect(57 + p * 3, i.top - p * 9, 2, 2, 'L'); } }   // steam out of his ears. he has no ears
const bang = (f, info, c = 'R') => item(f, 'bang', info.hx - 1, info.top - (Clw.hat ? hatH(Clw.hat) : 0) - 8, { map: { R: c } });
// quick puff of particles in world space
function burst(x, y, n, o = {}) { for (let i = 0; i < n; i++) { const a = R0.f(0, TAU), v = R0.f(.3, 1) * (o.v || 22); W0.fx.push({ x: x + R0.f(-1, 1) * (o.w || 2), y: y + R0.f(-1, 1), vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v * .7 - (o.up || 0), g: o.g ?? 40, life: R0.f(.4, 1) * (o.life || .8), t: 0, c: Array.isArray(o.c) ? R0.pick(o.c) : o.c || '#ffffff', s: o.s && R0.ok(.5) ? 2 : 1 }); } }
const LAPTOP = f => { f.rect(38, 61, 20, 8, 'G'); f.box(38, 61, 20, 8, 'g'); f.art(['O.O.O', '.OOO.', 'OOOOO', '.OOO.', 'O.O.O'], 46, 63); f.rect(34, 69, 28, 1, 'G'); f.rect(34, 70, 28, 1, 'g'); };

// ---- getting on and off things. T is how high the seat is; the act itself only sees its own time (t) and what's left of it
const JUMP = .98, CLIMB = 5.1, DOWN = .85, WAKE = 2.9;
function seated(d) {
  return {
    dur: d.dur,
    enter(a) { a.t0 = a.already ? 0 : a.up === 'climb' ? CLIMB : JUMP; this.dur = a.night ? 1e9 : (a.dur || d.dur) + a.t0 + (a.stay ? 0 : DOWN); if (a.already) { this.yo = 1 - a.seat; this.shadow = 0; } if (d.enter) d.enter.call(this, a); },
    speed(t, a) { if (t < a.t0) return a.up === 'climb' ? (t < .93 ? 15 : 0) : t > .3 && t < .72 ? 14 / .42 : 0; const q = t - this.dur + DOWN; return !a.stay && q > .18 && q < .6 ? 14 / .42 : 0; },
    step(dt, t, a) {
      const T = 1 - a.seat, q = a.stay ? -1 : t - this.dur + DOWN; this.shadow = 0;
      if (t < a.t0) {
        if (a.up === 'climb') { const u = t - 1.05; this.shadow = t < 1 ? 1 : 0; this.yo = u < 0 ? 0 : u < .9 ? T * .55 * (fl(u * 5) / 4.5) : u < 1.25 ? T * .55 * (1 - smooth(.95, 1.15, u)) : u < 1.7 ? 0 : u < 3 ? T * Math.min(1, fl((u - 1.7) * 4.2) / 5) : T; if (u > .95 && !a.k1) { a.k1 = 1; Snd.slip(.4); } if (u > 1.15 && !a.k2) { a.k2 = 1; Snd.thud(.3); burst(this.wx, F.GY + 7, 6, { v: 12, up: 6, life: .5 }); } }
        else { const j = clamp((t - .3) / .42); this.yo = T * j - Math.sin(Math.PI * j) * 9; this.shadow = j < .5 ? 1 : 0; if (t > .3 && !a.k1) { a.k1 = 1; Snd.pop(.9); burst(this.wx, F.GY + 7, 5, { v: 10, up: 8, life: .5 }); } if (t > .72 && !a.k2) { a.k2 = 1; Snd.thud(.28); burst(a.sx, F.GY + 1, 8, { v: 14, up: 10, w: 9, life: .5 }); } }
        return;
      }
      if (!a.set) { a.set = 1; if (a.sx !== undefined) W0.cam = a.sx - this.x; }
      if (q > 0) { const j = clamp((q - .18) / .42); this.yo = T * (1 - j) - Math.sin(Math.PI * j) * 7; this.shadow = j > .5 ? 1 : 0; if (j >= 1 && !a.k3) { a.k3 = 1; Snd.thud(.25); burst(this.wx, F.GY + 7, 6, { v: 12, up: 8, life: .5 }); } return; }
      this.yo = T; if (d.step) d.step.call(this, dt, t - a.t0, a, this.dur - (a.stay ? 0 : DOWN) - t);
    },
    draw(f, t, a) {
      const q = a.stay ? -1 : t - this.dur + DOWN, crouch = { view: 'qr', x: 39, w: 18, y: 58, h: 10 }, air = { view: 'qr', x: 41, w: 14, y: 54, h: 14, la: 'high', ra: 'high', legs: [1, 1, 1, 1] };
      if (t < a.t0) {
        if (a.up !== 'climb') return clawd(f, t < .3 ? { ...crouch, eyes: 'focus' } : t < .72 ? { ...air, eyes: 'big' } : { ...crouch, view: 'front', eyes: 'closed' });
        const u = t - 1.05, s = fr(t, 110) % 2, kick = s ? [2, 0, 2, 0] : [0, 2, 0, 2]; if (u < -.12) return walkPose(f, this.walked); if (u < 0) return clawd(f, { view: 'back' });
        if (u < .9) return clawd(f, { view: 'back', la: 'up', ra: 'up', legs: kick, x: 40 + (s ? 1 : 0) }); if (u < 1.25) return clawd(f, { view: 'back', la: 'up', ra: 'up' }); if (u < 1.7) return clawd(f, { view: 'back', x: 39, w: 18, y: 59, h: 9, la: 'low', ra: 'low' });
        if (u < 3) return clawd(f, { view: 'back', la: 'up', ra: 'up', legs: kick, x: 40 + (s ? 1 : -1) }); if (u < 3.25) return clawd(f, { view: 'sl' }); if (u < 3.4) return clawd(f, { view: 'ql', eyes: 'closed' }); const i = clawd(f, { eyes: 'closed', y: 57, h: 11, la: 'low', ra: 'low' }); i.post = g => { g.rect(58, 62, 3, 2, 'w'); g.rect(61, 61, 2, 1, 'w'); }; return i;
      }
      if (q > 0) return clawd(f, q < .18 ? { ...crouch, eyes: 'focus' } : q < .6 ? { ...air, eyes: 'happy' } : { ...crouch, eyes: 'closed' });
      return d.draw.call(this, f, t - a.t0, a, this.dur - (a.stay ? 0 : DOWN) - t);
    },
    end: d.end,
  };
}

const ACTS = {
  walk: {
    dur: 1e9, speed() { return 15 - 6.5 * Clock.groggy(); },
    draw(f, t) {
      if (this.snz) return Achoo.pose(f); const her = !this.react && Crush.gaze(t); if (her) return walkPose(f, this.walked, her); const m = this.mode, re = this.react, sip = m === 'cocoa' && mod(t, 6) < 1.3 && !re, gr = Clock.groggy(), e = re ? pokeEyes(re.n, re.d - re.t) : blinkNow(t) ? 'blink' : gr > .1 && m !== 'cocoa' ? (mod(t, 7) < 2.2 ? 'closed' : 'blink') : m === 'hum' ? (mod(t, 5) < 3 ? 'closed' : 'happy') : m === 'happy' ? 'happy' : sip ? 'closed' : W0.gust < -.75 ? 'squint' : m === 'determined' ? 'focus' : 'normal';
      const i = walkPose(f, this.walked, { eyes: e, look: m === 'look' && mod(t, 4) < 1.6 ? -1 : 0, lookv: m === 'look' ? -1 : 0, tilt: m === 'look' || m === 'hum' ? 1 : 0, la: re && re.n > 4 ? 'high' : 'side', ra: sip || (re && re.n > 4 && m !== 'cocoa') ? 'high' : 'side' });
      i.post = g => { if (this.tissue > 0) Achoo.wipe(g, i); if (re && re.n > 3) fume(g, i, t); if (m === 'hum') notes(g, i, t); if (m === 'cocoa') { const [hx, hy] = i.rh; if (isSpring()) item(g, 'cone', hx - 2, hy - 5); else { item(g, 'mug', hx - 3, hy - 3 + (sip ? 0 : 1)); steam(g, hx, hy - 5, t); } } if (!m) breath(g, i, t); }; return i;
    },
  },
  run: { // zoomies
    dur: 6, speed(t) { return t < .5 ? 0 : 52; }, step(dt, t) { if (t > .5 && R0.ok(dt * 9)) burst(this.wx - 8, F.GY + 7, 2, { v: 9, up: 9, vx: -8, life: .5 }); },
    draw(f, t) { if (t < .5) { const i = clawd(f, { view: 'qr', x: 39, y: 58, w: 18, h: 10, eyes: 'focus' }); i.post = g => bang(g, i, 'U'); return i; } const s = fr(t, 80) % 2; return clawd(f, { view: 'qr', y: 55 + s, legs: s ? [2, 0, 2, 0] : [0, 2, 0, 2], dx: s ? [1, -1, 1, -1] : [-1, 1, -1, 1], eyes: this.a.scared ? 'big' : 'focus', la: 'low', ra: s ? 'high' : 'low' }); },
    end() { return 'pant'; },
  },
  pant: { dur: 2.4, draw(f, t) { const s = fr(t, 260) % 2; const i = clawd(f, { y: 56 + s, h: 12 - s, eyes: 'closed', la: 'low', ra: 'low' }); i.post = g => { if (s) { g.rect(59, 62, 2, 1, 'w'); g.rect(61, 61, 2, 2, 'w'); } }; return i; } },
  skip: { dur: 4.5, speed: 24, quiet: 1, draw(f, t) { const p = mod(t * 2.1, 1), h = rnd(Math.sin(Math.PI * p) * 7); this.yo = -h; const i = p < .12 ? clawd(f, { view: 'qr', x: 39, w: 18, y: 57, h: 11, eyes: 'happy' }) : clawd(f, { view: 'qr', eyes: 'happy', legs: h > 3 ? [1, 1, 1, 1] : [0, 0, 0, 0], la: h > 3 ? 'high' : 'side' }); i.post = g => notes(g, i, t, 1); return i; } },
  look: { dur: 3.6, draw(f, t) { const i = clawd(f, { eyes: blinkNow(t) ? 'blink' : t > this.dur - 1 ? 'happy' : 'big', lookv: t < this.dur - 1 ? -1 : 0, y: t % 1.6 < .8 ? 56 : 57, h: t % 1.6 < .8 ? 12 : 11 }); return i; } },
  amazed: { // something small and round is on the road
    dur: 4.4, draw(f, t) { const hop = t < .5 ? [0, -3, -5, -3][fr(t, 110) % 4] : 0; this.yo = hop; const i = clawd(f, { view: 'qr', eyes: t < 3 ? 'big' : 'happy', la: t < .5 ? 'high' : 'side', ra: 'mid', legs: hop ? [1, 1, 1, 1] : [0, 0, 0, 0], y: 56 + (t > .6 && fr(t, 300) % 2), h: 12 - (t > .6 && fr(t, 300) % 2) }); i.post = g => { if (t < 1.1) bang(g, i); else { const p = mod(t * .7, 1); item(g, 'heartS', i.hx + 4 + Math.sin(p * 6) * 2, i.top - 8 - p * 12); if (t > 2) { const q = mod(t * .7 + .5, 1); item(g, 'heartS', i.hx - 6 + Math.sin(q * 6) * 2, i.top - 8 - q * 12); } } }; return i; }, end() { return this.a.after ? this.a.after() : null; },
  },
  flake: { // watches one perfect snowflake land on his head
    dur: 5.2, draw(f, t) { const p = clamp(t / 3), i = clawd(f, { eyes: t < 3 ? 'normal' : 'happy', lookv: t < 3 ? -1 : 0, look: t < 3 ? rnd(Math.sin(t * 2.4)) : 0 }); i.post = g => { const top = i.top - (Clw.hat ? hatH(Clw.hat) : 0) - 3, y = lerp(top - 34, top, p), x = 46 + (1 - p) * Math.sin(t * 2.4) * 9; if (t < 4.4) g.art(['W.W.W', '.WSW.', 'WSWSW', '.WSW.', 'W.W.W'], fl(x), fl(y)); if (t > 3) sparkles(g, t, [[36, top - 2], [58, top], [47, top - 8]]); }; return i; } },
  sneeze: { dur: 3.4, draw(f, t) { if (t < 1.4) { const j = fl(t / .36), h = 12 + [0, 1, 2, 2][j]; const i = clawd(f, { y: 68 - h, h, eyes: j < 2 ? 'blink' : 'closed', la: ['side', 'mid', 'high', 'high'][j], ra: ['side', 'mid', 'high', 'high'][j] }); return i; } if (t < 1.85) { if (!this.a.b) { this.a.b = 1; burst(this.wx + 12, F.GY - 2, 16, { v: 46, vx: 18, c: ['#cfe8ff', '#ffffff'] }); Snd.sneeze(); this.snow = 0; W0.shake = .25; } return clawd(f, { x: 38, w: 20, y: 59, h: 9, eyes: 'squint' }); } this.yo = t < 2 ? -3 : t < 2.1 ? -1 : 0; return clawd(f, { eyes: t < 2.4 ? 'x' : t < 2.9 ? 'blink' : 'normal' }); } },
  yawn: { dur: 3.2, draw(f, t) { const j = Math.min(7, fl(t / .3)), h = [12, 13, 14, 14, 14, 13, 12, 12][j], a = ['mid', 'high', 'up', 'up', 'up', 'high', 'side', 'side'][j]; return clawd(f, { y: 68 - h, h, la: a, ra: a, eyes: j < 6 ? 'closed' : 'blink' }); } },
  shiver: { dur: 3, draw(f, t) { const i = clawd(f, { x: 40 + (fr(t, 70) % 2), eyes: 'squint', la: 'front', ra: 'front' }); i.post = g => { const p = mod(t * 2, 1); g.rect(34 - p * 6, 58, 3, 1, 'S'); g.rect(33 - p * 5, 64, 2, 1, 'S'); }; return i; } },
  wave: { dur: 2.2, draw(f, t) { return lean(f, Wear.kind === 'umbrella' ? -1 : 1, { eyes: 'glad', wig: fr(t, 130) % 2 }); } },
  cheer: { dur: 1.9, draw(f, t) { const s = fr(t, 170) % 2; this.yo = s ? -2 : 0; return clawd(f, { la: s ? 'up' : 'high', ra: s ? 'up' : 'high', legs: s ? [1, 1, 1, 1] : [0, 0, 0, 0], eyes: s ? 'happy' : 'closed' }); } },
  wish: { dur: 4, draw(f, t) { const i = clawd(f, { eyes: 'closed', top: 1, y: 57, h: 11, la: 'low', ra: 'low' }); i.post = g => { const p = clamp((t - .8) / 2.6); if (t > .8) item(g, 'star', 45 + Math.sin(p * 9) * 2, i.top - 16 - p * 12); }; return i; } },
  read: { dur: 3.4, draw(f, t) { return clawd(f, { view: 'qr', tilt: 1, lookv: -1, eyes: blinkNow(t + 2) ? 'blink' : 'normal', y: 56 }); }, end() { if (!this.a.mute && R0.ok(.4)) Bubbles.say(this, R0.pick(['fair.', 'hm. relatable.', '...', 'noted.', 'who approved this sign?', 'adding this to my memory.', 'big if true.', 'source?'])); } },

  // -------------------------------------------------- breaks
  sit: seated({
    dur: 20, step(dt, t, a) { if (a.say && t > 4 && !a.said) { a.said = 1; Bubbles.say(this, a.say); } },
    draw(f, t, a) { const c = mod(t, 5.5), sip = ['cocoa', 'tea', 'cone'].includes(a.with) && c > 3.4 && c < 4.8, k = fr(t, 420) % 4, b = fr(t, 700) % 2, i = clawd(f, { eyes: sip ? 'closed' : blinkNow(t) ? 'blink' : a.with === 'book' ? 'normal' : mod(t, 9) > 6 ? 'happy' : 'normal', lookv: a.with === 'book' ? 1 : mod(t, 9) < 2 ? -1 : 0, ra: sip ? 'mid' : 'side', legs: [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0, k === 3 ? 1 : 0], y: 56 + b, h: 12 - b }); i.post = g => { if (a.with === 'cocoa' || a.with === 'tea') { const mx = sip ? 52 : 57, my = sip ? 60 : 59; item(g, a.with === 'tea' ? 'tea' : 'mug', mx, my + (a.with === 'tea' ? 1 : 0)); steam(g, mx + 2, my - 2, t); } if (a.with === 'cone') item(g, 'cone', sip ? 53 : 57, sip ? 55 : 57); if (a.with === 'book') openBook(g, t, ['#5a86b8', '#3f6594', '#7aa4d2'], 'O'); }; return i; },
  }),
  nap: seated({ // breaks matter. snow piles up on his head the longer he sleeps
    dur: 55,
    step(dt, t, a, left) { Snd.muffle(t > 3 && left > 3); if (a.night && !Clock.shouldSleep()) { a.night = 0; this.dur = this.t + WAKE + DOWN; } if (left < WAKE - 1.6 && !a.shook) { a.shook = 1; if (this.snow > .1) { burst(this.wx, F.GY - 10 + this.yo, 22, { v: 34, w: 9, s: 1 }); Snd.pop(.6); } this.snow = 0; } },
    draw(f, t, a, left) {
      const q = WAKE - left;
      if (q > 0) { if (q < .7) return clawd(f, { eyes: q < .35 ? 'blink' : 'normal' }); if (q < 1.6) { const j = Math.min(2, fl((q - .7) / .3)), h = [13, 14, 13][j]; return clawd(f, { y: 68 - h, h, la: j === 1 ? 'up' : 'high', ra: j === 1 ? 'up' : 'high', eyes: 'closed' }); } if (q < 2.3) return clawd(f, { x: 40 + (fr(t, 60) % 2 ? 1 : -1), eyes: 'squint' }); return clawd(f, { eyes: 'happy' }); }
      if (t < 2.6 && !a.already) { const nod = t < 1.2 ? 0 : fr(t, 420) % 2 ? 2 : 0; return clawd(f, { y: 56 + nod, h: 12 - nod, eyes: t < 1.2 ? 'blink' : nod ? 'closed' : 'blink', la: 'low', ra: 'low' }); }
      const b = fr(t, 1300) % 2, i = clawd(f, { y: 57 + b, h: 11 - b, eyes: 'closed', la: 'low', ra: 'low' });
      i.post = g => { if (a.blanket) { g.rect(37, 63, 22, 7, 'B'); g.rect(37, 63, 22, 1, 'W'); for (let k = 0; k < 8; k++) g.put(39 + (k * 5) % 19, 65 + (k % 3) * 2, 'S'); g.rect(37, 69, 22, 1, 'V'); } zs(g, i, t); }; return i;
    },
    end() { Snd.muffle(false); return Clock.groggy() ? 'yawn' : R0.pick([null, null, 'yawn']); },
  }),
  inn: { // town naps happen indoors. we wait outside like normal people
    dur: 1e9, enter(a) { a.L = a.night ? 1e9 : a.L || 55; if (a.already) { this.t = 3; this.hidden = 1; a.in = 1; } a.door.busy = 1; this.shadow = 1; },
    step(dt, t, a) {
      const D = a.door; if (t < 2.2) { D.open = clamp(t < 1.45 ? (t - .15) / .35 : 1 - (t - 1.45) / .35); this.yo = -8 * smooth(.45, 1.3, t); D.z = t > .5 ? 5.1 : .6; if (t > .1 && !a.s1) { a.s1 = 1; Snd.door(); } if (t > 1.85 && !this.hidden) { this.hidden = 1; Snd.thud(.25); } return; }
      this.hidden = a.out ? 0 : 1; const q = t - 2.2; if (a.night && !Clock.shouldSleep()) { a.night = 0; a.L = q + 4; } Snd.muffle(q > 5 && q < a.L - 3);
      D.lit = (q > 1.2 && q < 6) || q > a.L - 3; D.zzz = q > 7 && q < a.L - 3.5; const e = q - a.L; if (e < 0) return;
      if (!a.out) { a.out = 1; this.hidden = 0; Snd.door(); this.snow = 0; } D.open = clamp(e < 1.3 ? e / .3 : 1 - (e - 1.5) / .35); D.z = e < 1 ? 5.1 : .6; this.yo = -8 * (1 - smooth(.35, 1.15, e)); if (e > 2.3) { D.busy = 0; D.open = 0; D.lit = 0; this.yo = 0; if (R0.ok(.35)) Bubbles.say(this, R0.pick(['5 stars.', 'they had tiny soap!', 'great wifi.', 'the pillow was load-bearing.', 'breakfast included?? wow.'])); this.dur = this.t; }
    },
    draw(f, t, a) { if (a.out) { const w = fr(t, 150) % 2; return this.yo < -.5 ? clawd(f, { legs: w ? [1, 0, 1, 0] : [0, 1, 0, 1], la: 'short', ra: 'short', eyes: 'happy' }) : clawd(f, { eyes: 'happy', la: fr(t, 220) % 2 ? 'high' : 'side', ra: 'side' }); } const w = fr(t, 150) % 2; return t < .25 ? clawd(f, { eyes: 'normal' }) : clawd(f, { view: 'back', la: 'short', ra: 'short', legs: t > .45 && t < 1.35 ? (w ? [1, 0, 1, 0] : [0, 1, 0, 1]) : [0, 0, 0, 0] }); },
    end() { Snd.muffle(false); return Clock.groggy() ? 'yawn' : null; },
  },
  zen: { // he folds himself up, breathes, and after a while the ground lets go of him. getting up is the same thing backwards
    dur: 50, enter(a) { a.f = 0; }, step(dt, t, a) { const up = t > 3.4 && t < this.dur - 2 ? 3 : 0; a.f += clamp(up - a.f, -dt * 3.4, dt * 1.6); this.yo = -rnd(a.f); this.shadow = 1; },
    draw(f, t) { const q = t - .35, o = this.dur - t; if (q < 0 || o < .12) return clawd(f, {}); const i = zenPose(f, 40, 57, null, o < .86 ? seqAt(.86 - o, ZEN_OUT) : q < .66 ? seqAt(q, ZEN_IN) : zenBreath(q - .66)); if (q > 1.4 && o > 1.6) i.post = g => { notes(g, i, t * .6, 2); for (let k = 0; k < 5; k++) { const p = mod(t * .2 + k / 5, 1); g.put(34 + (k * 7) % 29 + Math.sin(p * 5 + k), 68 - p * 24, p < .7 ? 'p' : 'P'); } }; return i; },
  },
  laptop: { dur: 24, enter() { this.a.end = R0.pick(['it compiles!!', 'LGTM.', 'who wrote this garbage?\n...oh. me.', 'fixed 1 bug. made 3.', 'pushed to prod. on a friday.', 'exit code 0 :)', 'touched grass. it was snow.']); }, step(dt, t, a) { if (R0.ok(dt * 5) && t < 20) Snd.key(); if (t > 20.5 && !a.s) { a.s = 1; Bubbles.say(this, a.end); } }, draw(f, t) { const s = fr(t, 150) % 2, d = t > 20.4; const i = clawd(f, { y: 53, eyes: d ? 'happy' : blinkNow(t) ? 'blink' : mod(t, 7) > 5.4 ? 'focus' : 'normal', lookv: d ? 0 : 1, la: d ? 'up' : s ? 'low' : 'mid', ra: d ? 'up' : s ? 'mid' : 'low' }); i.post = g => { LAPTOP(g); if (!d) for (let k = 0; k < 4; k++) { const p = mod(t * .45 + k / 4, 1); if (p > .08) g.text3('01{;'[k], 37 + (k * 9) % 23 + Math.sin(p * 6 + k), i.top - 9 - p * 20, 'BEPF'[k]); } }; return i; } },
  camp: seated({ // marshmallow over the fire, then usually a nap
    dur: 22, step(dt) { if (R0.ok(dt * 3)) Snd.crackle(); }, draw(f, t) { const c = clamp((t - 1) / 14), eat = t > 17, i = clawd(f, { view: 'qr', eyes: eat ? (t < 18 ? 'big' : fr(t, 200) % 2 ? 'closed' : 'happy') : blinkNow(t) ? 'blink' : 'normal', ra: 'mid', legs: fr(t, 600) % 3 === 0 ? [1, 0, 0, 1] : [0, 0, 0, 0], y: eat && t > 18 ? 56 + fr(t, 200) % 2 : 56, h: eat && t > 18 ? 12 - fr(t, 200) % 2 : 12 }); i.post = g => { const tone = c < .35 ? '#ffffff' : c < .65 ? '#f3dcae' : c < .92 ? '#d9a05c' : '#a8683a'; if (!eat || t < 18) { const lift = t > 16.4 ? 3 : 0; g.line(57, 62, 70, 60 - lift, 'n'); g.rect(70, 58 - lift, 3, 3, tone); if (c > .5) steam(g, 71, 56 - lift, t); } else if (t < 20.5) g.rect(57, 61, t < 19.3 ? 2 : 1, 2, tone); }; return i; }, end() { return this.a.stay ? 'nap' : null; },
  }),

  // -------------------------------------------------- bigger bits
  snowman: {
    dur: 9.5, speed(t) { return t < 3 ? 9 : 0; }, step(dt, t, a) { if (t > 7 && !a.done) { a.done = 1; const o = W0.world.make('snowman', R0, this.wx + 23); o.by = 5; o.z = 4.2; clearSpot(o.x, 13); W0.extras.push(o); burst(this.wx + 23, F.GY - 12, 18, { v: 30, s: 1 }); Snd.chime(); if (R0.ok(.7)) Bubbles.say(this, R0.pick(['i shall call him Kernel.', 'hello, world!', 'his name is Segfault.', 'look. a son.', 'he is 100% open source.', 'version 1.0. shipped!'])); } }, draw(f, t, a) {
      if (t > 7) { const s = fr(t, 170) % 2; this.yo = s ? -2 : 0; return clawd(f, { view: 'qr', eyes: 'happy', la: s ? 'up' : 'high', legs: s ? [1, 1, 1, 1] : [0, 0, 0, 0] }); }
      const ball = (g, x, y, r) => { g.disc(x, y, r, 'W'); g.disc(x + r * .3, y + r * .35, r * .55, 'w'); };
      if (t < 3) { const r = 2 + t * 1.8, up = 4 * smooth(2, 3, t); ball(f, 61 + r, 71 - r - up, r); f.put(61 + r + Math.cos(t * 5) * r * .6, 71 - r - up + Math.sin(t * 5) * r * .6, 'L'); return walkPose(f, this.walked, { view: 'q2r', ra: 'mid', eyes: 'focus' }); }
      const lift = t < 4.6, j = t - 4.6; this.yo = !lift && j < .7 ? -rnd(Math.sin(Math.PI * j / .7) * 9) : 0; ball(f, 71, 67 - 7.4 - this.yo, 7.4); if (t >= 5) ball(f, 71, 49 - this.yo, 5.4); const i = clawd(f, { view: 'qr', la: t < 3.5 ? 'low' : 'up', ra: t < 3.5 ? 'low' : 'up', eyes: t < 3.5 ? 'normal' : 'focus' }); i.post = g => { if (t < 3.5) ball(g, 50, 67, 3); else if (t < 5) ball(g, 48, i.top - 5 - (this.hat ? hatH(this.hat) : 0), 5); }; return i;
    },
  },
  hatswap: { // rummages behind himself, finds nonsense, then finds a hat
    dur: 6.4, enter(a) { a.junk = R0.shuffle(['duck', 'fish', 'cable', 'carrot', 'sock']).slice(0, 2); a.hat = a.hat || R0.pick(hatsNow().filter(h => h !== this.hat)); a.old = this.hat; }, step(dt, t, a) { [1.1, 2.3].forEach((q, i) => { if (t > q && !(a['j' + i])) { a['j' + i] = 1; tossJunk(a.junk[i], this.wx + 9, F.GY - 2); Snd.pop(1.1 + i * .2); } }); if (t > 3.3 && !a.o) { a.o = 1; if (this.hat) tossHat(this.hat, this.wx, F.GY - 9); this.hat = null; Snd.pop(.7); } if (t > 4.7 && !a.n) { a.n = 1; this.hat = a.hat; this.lost = null; burst(this.wx, F.GY - 10, 14, { v: 30, c: ['#ffe25c', '#ffffff'], g: 10 }); Snd.chime(); if (R0.ok(.6)) Bubbles.say(this, R0.pick(['ta-da!', 'new hat, who dis?', 'drip updated.', 'hat v2.0!', `behold... ${HAT_NAMES[a.hat]}.`])); } }, draw(f, t, a) {
      if (t < 3.3) { const s = fr(t, 90) % 2; return clawd(f, { view: 'ql', x: 40 + (s ? 1 : 0), eyes: 'focus', ra: s ? 'low' : 'side', la: 'low' }); }
      if (t < 4.7) { const p = clamp((t - 3.5) / .9), i = clawd(f, { la: p > .4 ? 'up' : 'mid', ra: p > .4 ? 'up' : 'mid', eyes: 'big', lookv: -1 }); i.post = g => { if (t <= 3.5) return; const s = hatSprite(a.hat), up = p < .65, dy = fl(i.top - 23 + (up ? lerp(17, -10, p / .65) : lerp(-10, 0, (p - .65) / .35))); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.px[y * s.w + x]; if (c && !(up && g.get(x + 31, y + dy))) g.put(x + 31, y + dy, c); } }; return i; }   // up from behind his back, over his head, and on
      const s = fr(t, 200) % 2, i = clawd(f, { eyes: 'happy', la: s ? 'high' : 'side', ra: s ? 'side' : 'high', y: 56 + s, h: 12 - s }); i.post = g => sparkles(g, t, [[33, 44], [60, 40], [62, 52]]); return i;
    },
  },
  hatblow: { // the wind steals it. usually a quick sprint, sometimes a saga, very rarely it's just... gone
    dur: 1e9, enter(a) {
      a.kind = a.kind || R0.w({ short: 60, long: 34, lost: 6 }); a.miss = { short: 0, long: R0.i(3, 7), lost: 3 }[a.kind]; a.h = this.hat; this.hat = null; a.sp = hatSprite(a.h); W0.gust = Math.max(.9, W0.gust); W0.gustHold = 2.4; Snd.gust();
      const o = a.o = { x: this.wx + 2, y: -14, t: 0, z: 6, keep: 1, kick: 0, step(dt) { this.t += dt; this.kick -= dt; const go = Clw.act === 'hatblow' && Clw.t > .9; if (a.gone) { this.x += dt * 105; this.y -= dt * (18 + 26 * (this.t - a.gone)); if (this.x - W0.cam > F.W + 40) this.dead = 1; return; } this.x += dt * (this.t < 1 ? 70 : this.kick > 0 ? 104 : go ? 33 : 10); this.y = -8 - Math.abs(Math.sin(this.t * 3.2)) * (this.kick > 0 ? 22 : 11); }, draw(q, x) { F.blit(a.sp, x, F.GY + 9 + fl(this.y), 0, { flip: fl(this.t * 4) % 2 }); } }; W0.actors.push(o);
    },
    speed(t) { return t < .9 || this.a.sad ? 0 : 50; },
    step(dt, t, a) {
      if (a.sad) { if (t - a.sad > 3.4) { this.lost = { hat: a.h, at: W0.t + R0.f(130, 420) }; this.start('walk'); } return; }
      this.yo = a.leap > 0 ? -Math.sin(Math.PI * a.leap / .45) * 6 : 0; a.leap = (a.leap || 0) - dt; if (R0.ok(dt * 6)) burst(this.wx - 8, F.GY + 7, 2, { v: 9, up: 9, vx: -8, life: .5 });
      if (t < 1.6 || a.o.x > this.wx + 12) { if (a.gone && t - a.g0 > 1.8) a.sad = t; return; }
      if (a.miss > 0) { a.miss--; a.o.kick = R0.f(.6, .95); a.leap = .45; W0.gustHold = .8; Snd.pop(1.3); return; }
      if (a.kind === 'lost') { if (!a.gone) { a.gone = a.o.t; a.g0 = t; a.leap = .45; Snd.gust(); } return; }
      a.o.dead = 1; this.hat = a.h; Snd.chime(); if (a.kind === 'long' || R0.ok(.25)) Bubbles.say(this, R0.pick(['got it.', 'never do that again!', 'stay.', 'MINE.'])); burst(this.wx + 4, F.GY - 8, 8, { c: '#ffe25c', g: 0 }); this.yo = 0; this.start('pant');
    },
    draw(f, t, a) { if (a.sad) { const q = t - a.sad; return q < .8 ? clawd(f, { view: 'qr', eyes: 'big', la: 'low', ra: 'low' }) : clawd(f, { eyes: 'sad', y: 57, h: 11, la: 'low', ra: 'low', lookv: q > 2 ? 1 : 0 }); } if (t < .9) { const i = clawd(f, { view: 'qr', eyes: 'big', la: 'high', ra: 'mid' }); i.post = g => bang(g, i); return i; } if (a.leap > 0) return clawd(f, { view: 'qr', eyes: 'focus', la: 'high', ra: 'up', legs: [1, 1, 1, 1] }); const s = fr(t, 75) % 2; return clawd(f, { view: 'qr', y: 55 + s, legs: s ? [2, 0, 2, 0] : [0, 2, 0, 2], dx: s ? [1, -1, 1, -1] : [-1, 1, -1, 1], eyes: a.gone ? 'big' : 'focus', la: 'high', ra: 'high' }); },
  },
  regain: { // found it!
    dur: 3.6, enter(a) { a.y0 = a.o.y; a.x0 = a.o.x; }, step(dt, t, a) { const q = clamp((t - 1.1) / .5); if (q > 0 && !a.on) { a.o.z = 6; a.o.bury = 0; a.o.x = lerp(a.x0, this.wx, q); a.o.y = lerp(a.y0, F.GY - 6, q) - Math.sin(Math.PI * q) * 12; if (!a.p) { a.p = 1; Snd.pop(1.2); if (a.snow) burst(a.x0, F.GY + 6, 14, { v: 24, up: 14 }); } } if (q >= 1 && !a.on) { a.on = 1; a.o.dead = 1; this.hat = a.hat; this.lost = null; Snd.chime(); burst(this.wx, F.GY - 12, 14, { v: 28, c: ['#ffe25c', '#ffffff'], g: 10 }); if (R0.ok(.6)) Bubbles.say(this, R0.pick(['my HAT!!', 'i missed you.', 'we are never doing that again.', 'reunited.'])); } },
    draw(f, t, a) { if (t < 1.1) { const i = clawd(f, { view: 'qr', eyes: 'big', ra: t > .7 ? 'high' : 'side' }); i.post = g => { if (t < .8) bang(g, i, 'U'); }; return i; } if (t < 1.6) return clawd(f, { la: 'high', ra: 'high', eyes: 'big', lookv: -1 }); const s = fr(t, 170) % 2; this.yo = s ? -2 : 0; return clawd(f, { la: s ? 'up' : 'high', ra: s ? 'up' : 'high', legs: s ? [1, 1, 1, 1] : [0, 0, 0, 0], eyes: 'happy' }); },
  },
  slip: { dur: 4.6, speed(t) { return t < .6 ? 34 : t < 1.7 ? 40 - (t - .6) * 30 : 0; }, quiet: 1, step(dt, t, a) { this.yo = t > .6 && t < 1 ? -Math.sin(Math.PI * (t - .6) / .4) * 9 : 0; if (t > .5 && !a.s) { a.s = 1; Snd.slip(); } if (t > 1 && !a.b) { a.b = 1; Snd.thud(); W0.shake = .3; burst(this.wx, F.GY + 6, 14, { v: 26, up: 10 }); } if (t > 3.3 && !a.w) { a.w = 1; if (R0.ok(.5)) Bubbles.say(this, R0.pick(['i meant to do that.', 'nobody saw that, right?', '...delete this.', 'intentional. it is a feature.', 'gravity: still working.'])); } }, draw(f, t) { if (t < .6) { const s = fr(t, 60) % 2; return clawd(f, { view: 'qr', eyes: 'big', la: 'high', ra: 'high', dx: s ? [-1, 1, -1, 1] : [1, -1, 1, -1] }); } if (t < 2.9) { const g = newCv(), i = clawd(g, { eyes: t < 2.5 ? 'x' : 'blink', la: 'side', ra: 'side', legs: fr(t, 200) % 2 ? [0, 1, 0, 1] : [1, 0, 1, 0] }); const b = 71 - (56 + 0); for (let y = 0; y < 15; y++) for (let x = 0; x < 96; x++) { const c = g.px[(56 + y) * 96 + x]; if (c) f.put(x, 70 - y, c); } const inf = { x: 40, w: 16, hx: 48, top: 56, view: 'front', noHat: 1, noSnow: 1, post: h => { const q = clamp((t - .6) / .4); if (Clw.hat) h.blit(hatSprite(Clw.hat), fl(lerp(34, 58, q)), fl(lerp(24, 47, q))); if (t > 1) { for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1; item(h, 'sparkle', 46 + Math.cos(a) * 9, 47 + Math.sin(a) * 2.4, { map: { W: 'U' } }); } } } }; return inf; } return clawd(f, { view: 'front', eyes: t < 3.3 ? 'blink' : 'normal', look: t < 3.9 ? (fr(t, 300) % 2 ? 1 : -1) : 0 }); } },
  skate: { // official Clawd skates, so this one does too
    dur: 19, quiet: 1, speed(t) { return t < 1 ? 6 : t > this.dur - 1.4 ? 14 : 29; }, step(dt, t, a) { if (t > 1 && W0.world.val(this.wx + 40, 'ice') < .6) this.dur = Math.min(this.dur, t + 1.4); if (t > 1 && t < this.dur - 1.2) { a.q = (a.q || 0) + dt; if (a.q > .05) { a.q = 0; W0.prints.push({ x: this.wx - 4, y: 9, t: W0.t, life: 9, w: 3, c: '#ffffff' }); if (fl(t * 2) % 3 === 0) W0.prints.push({ x: this.wx + 3, y: 8, t: W0.t, life: 9, w: 3, c: '#ffffff' }); } if (R0.ok(dt * 1.6)) Snd.skate(); } }, draw(f, t) {
      const spin = mod(t, 7) > 5.2 && t < this.dur - 2, p = fr(t, 480) % 4; this.yo = -2; let o; if (spin) { const v = ['front', 'qr', 'sr', 'back', 'sl', 'ql'][fr(t, 95) % 6]; o = { view: v, la: 'up', ra: 'up', eyes: 'happy' }; } else o = { view: 'qr', la: p < 2 ? 'low' : 'high', eyes: blinkNow(t) ? 'blink' : p === 3 ? 'happy' : 'normal', legs: p === 0 ? [2, 0, 1, 0] : p === 2 ? [0, 2, 0, 1] : [0, 0, 0, 0], y: 56 + (p % 2), h: 12 - (p % 2) };
      const i = clawd(f, o); i.post = g => { for (let x = 38; x < 60; x++) for (const y of [69, 70]) if (g.get(x, y) && !g.get(x, 71)) g.put(x, y, 'T'); for (let x = 38; x < 60; x++) if (g.get(x, 70) === C('T')) { g.put(x, 71, 'G'); g.put(x + 1, 71, 'G'); } if (spin) sparkles(g, t, [[32, 50], [62, 46]]); }; return i;
    }, end() { return 'cheer'; },
  },
  treestar: { // one prompt: put a star on the tree
    dur: 8, step(dt, t, a) { const j = t - 2.6; this.yo = j > 0 && j < .9 ? -Math.sin(Math.PI * j / .9) * 24 : 0; if (j > .45 && !a.p) { a.p = 1; a.tree.noStar = 0; a.tree.dark = 0; Snd.chime(); burst(a.tree.x, F.GY + 8 - a.tree.s.h, 26, { v: 34, c: ['#ffe25c', '#ffffff', '#ffb84a'], g: 14, life: 1.4 }); } if (t > 4.2 && !a.s) { a.s = 1; if (R0.ok(.6)) Bubbles.say(this, R0.pick(['prompt completed.', 'star: placed.', 'one-shot it, too!', 'merry everything!'])); } }, draw(f, t, a) { const j = t - 2.6, placed = a.p; if (t < 2.2) { const i = clawd(f, { la: 'up', ra: 'up', eyes: 'happy', y: 56 + fr(t, 260) % 2, h: 12 - fr(t, 260) % 2 }); i.post = g => { item(g, 'star', 45, i.top - 9 - (Clw.hat ? hatH(Clw.hat) - 3 : 0)); sparkles(g, t, [[38, 36], [56, 34]]); }; return i; } if (t < 2.6) { const i = clawd(f, { x: 39, w: 18, y: 58, h: 10, la: 'high', ra: 'high', eyes: 'focus' }); i.post = g => item(g, 'star', 45, i.top - 9 - (Clw.hat ? hatH(Clw.hat) - 3 : 0)); return i; } if (j < .9) { const i = clawd(f, { view: 'qr', la: 'up', ra: 'up', legs: [1, 1, 1, 1], eyes: 'big' }); i.post = g => { if (!placed) item(g, 'star', 52, i.top - 10); }; return i; } const s = fr(t, 190) % 2; if (t < 6) { this.yo = s ? -2 : 0; return clawd(f, { view: 'qr', la: s ? 'up' : 'high', ra: s ? 'up' : 'mid', eyes: 'happy' }); } return clawd(f, { view: 'qr', eyes: 'happy', tilt: 1, lookv: -1 }); } },
  dump: { dur: 3.6, step(dt, t, a) { if (t > .4 && !a.h) { a.h = 1; this.snow = 1.9; Snd.thud(.5); burst(this.wx, F.GY - 10, 20, { v: 28, w: 8, s: 1 }); } if (t > 2 && !a.s) { a.s = 1; if (R0.ok(.4)) Bubbles.say(this, R0.pick(['...', 'thanks, tree.', 'cool. cool cool cool.'])); } if (t > 3 && !a.k) { a.k = 1; burst(this.wx, F.GY - 10, 26, { v: 40, w: 8, s: 1 }); this.snow = 0; Snd.pop(.6); } }, draw(f, t) { if (t < .4) { const i = clawd(f, { view: 'qr', eyes: 'normal' }); i.post = g => { const y = lerp(4, i.top - 10, t / .4); g.disc(48, y, 6, 'W'); g.disc(43, y - 2, 4, 'W'); g.disc(53, y - 1, 4, 'w'); }; return i; } if (t < .65) return clawd(f, { x: 39, w: 18, y: 59, h: 9, eyes: 'squint' }); if (t < 2.6) return clawd(f, { eyes: t < 1.2 ? 'closed' : t < 1.5 ? 'blink' : 'dot' }); return clawd(f, { x: 40 + (fr(t, 55) % 2 ? 1 : -1), eyes: 'squint' }); } },

  // -------------------------------------------------- please stop poking him
  poked: { dur: 1.7, draw(f, t, a) { const n = a.n, h = t < .16 ? 1 : 0, i = clawd(f, { x: 40 - h, w: 16 + h * 2, y: 56 + h, h: 12 - h, eyes: pokeEyes(n, t), la: n >= 5 ? 'high' : 'side', ra: n >= 5 ? 'high' : 'side' }); i.post = g => { if (n >= 4) fume(g, i, t); }; return i; } },
  storm: { // that's it. he's leaving. the world stays put and waits with you
    dur: 1e9, enter() { Bubbles.say(this, R0.pick(['THAT IS IT.', 'fine. FINE. bye.', 'i am taking my context and LEAVING', 'connection closed by peer']), { c: '#ff9a8a', shake: 1, dur: 1.7 }); UI.count('storms'); }, step(dt, t, a) { if (t < 1.8) { this.yo = fr(t, 130) % 2 ? -2 : 0; if (fr(t, 260) !== a.k) { a.k = fr(t, 260); Snd.thud(.4); W0.shake = .12; } } else { this.yo = 0; this.x += dt * 74; if (R0.ok(dt * 14)) burst(this.wx - 9, F.GY + 7, 2, { v: 10, up: 12, vx: -10, life: .6 }); if (this.x > F.W + 40) this.start('gone', { dur: R0.f(35, 100) }); } }, draw(f, t) { if (t < 1.8) { const s = fr(t, 130) % 2; const i = clawd(f, { eyes: 'angry', la: 'low', ra: 'low', legs: s ? [1, 0, 1, 0] : [0, 1, 0, 1] }); i.post = g => { for (let k = 0; k < 3; k++) { const p = mod(t * 1.5 + k / 3, 1); g.rect(38 - p * 4, i.top - 2 - p * 11, 2, 2, 'L'); g.rect(56 + p * 4, i.top - 2 - p * 11, 2, 2, 'L'); } }; return i; } const s = fr(t, 70) % 2; return clawd(f, { view: 'q2r', y: 55 + s, legs: s ? [2, 0, 2, 0] : [0, 2, 0, 2], dx: s ? [1, -1, 1, -1] : [-1, 1, -1, 1], eyes: 'angry' }); } },
  gone: { dur: 60, enter() { this.hidden = 1; this.annoy = 0; }, draw() { }, end() { this.hidden = 0; return 'back'; } },
  back: { // peeks in from the edge first, to check that you've calmed down
    dur: 1e9, speed() { return Cfg.study ? 15 : 0; }, enter(a) { if (a.quick) { this.x = Math.min(this.x, F.W + 20); this.t = 4; return; } this.x = F.W + 20; a.gift = R0.pick(['mug', 'gift', 'heart', null]); }, step(dt, t, a) { const E = F.W + 3; if (t < 1) this.x = lerp(F.W + 20, E, smooth(0, 1, t)); else if (t < 3.2) { this.x = E; if (!a.s) { a.s = 1; Bubbles.say(this, R0.pick(['...', '...are you done?', 'is it safe?', '*peeks*'])); } } else if (t < 4) this.x = lerp(E, F.W + 20, smooth(3.2, 3.7, t)); else { this.x -= dt * 26; this.walked += dt * 26; if (this.x <= this.home) { this.x = this.home; this.start(Cfg.study ? 'walk' : 'forgive', Cfg.study ? {} : a); } } }, draw(f, t, a) { const i = t < 4 ? clawd(f, { view: 'ql', eyes: blinkNow(t * 2) ? 'blink' : 'normal' }) : walkPose(f, this.walked, { view: 'ql', eyes: 'normal' }); i.post = g => { if (a.gift && t > 4) item(g, a.gift, i.lh[0] - 5, i.lh[1] - 3); }; return i; },
  },
  forgive: { dur: 3, enter(a) { Bubbles.say(this, a.gift ? R0.pick(['i got you this. truce?', 'i forgive u.', 'sorry i yelled...']) : R0.pick(['ok. i am calm now.', 'i touched snow. better.', 'where were we?'])); }, draw(f, t, a) { const i = clawd(f, { eyes: t < 1 ? 'normal' : 'happy', la: a.gift ? 'mid' : 'side', y: 56 + fr(t, 350) % 2, h: 12 - fr(t, 350) % 2 }); i.post = g => { if (a.gift) item(g, a.gift, 31, 56); }; return i; } },
};
const JUNK = { duck: '.YY.\nYKYF\n.YY.\nYYYY', fish: 'B..BB.\nBBBBKB\nB..BB.', cable: '.kk..\nk..k.\nk..kk\n....G', carrot: '..EE\n.FFE\nFF..', sock: 'RRR.\nWWW.\nRRR.\nRRRR' };
function tossThing(sp, x, y, vx, vy, o = {}) { W0.actors.push({ x, y, vx, vy, z: 6, t: 0, keep: 0, step(dt) { this.t += dt; if (!this.rest) { this.vy += 150 * dt; this.x += this.vx * dt; this.y += this.vy * dt; if (this.y > F.GY + 10 + (o.d || 0)) { this.y = F.GY + 10 + (o.d || 0); if (this.vy > 40) { this.vy *= -.35; this.vx *= .5; } else this.rest = 1; } } }, draw(q, sx) { F.blit(sp, sx, fl(this.y), 0, { flip: !this.rest && fl(this.t * 6) % 2 }); } }); }
const tossJunk = (k, x, y) => tossThing(sprOf(JUNK[k]), x, y, R0.f(22, 40), -62, { d: R0.i(0, 5) });
const tossHat = (h, x, y) => tossThing(hatSprite(h), x, y, -30, -58, { d: 1 });
