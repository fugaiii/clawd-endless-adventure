'use strict';
/* love: Clawdia, and what Clawd makes of her. that depends on the world: st.crush is cold, shy or love, st.crushN says how long until they meet again.
   she's pink, unbothered, and always busy with her own thing. this is the only place in the game where he may blush */
const PINK = { body: '#e88ba4', shade: '#c17a8f' };
const pinkCv = newCv();
// tints her with the hour, a bit less than the scenery, so she stays properly pink
function dim(f) { const A = W0.P.a, n = f.px; for (let k = 0; k < n.length; k++) if (n[k]) { const c = n[k]; n[k] = mixc(c, pack((c & 255) * A[0], (c >> 8 & 255) * A[1], (c >> 16 & 255) * A[2]), .4); } }
const bloom = (f, i) => { const x = fl(i.hx) + 2; f.art(['.r.r.', 'rrWrr', '.r.r.'], x, i.top - 3); };   // the little flower
const flowerOf = (f, x, y, c) => { f.rect(x, y - 4, 1, 5, '#568844'); f.put(x - 1, y - 5, c); f.put(x + 1, y - 5, c); f.put(x, y - 6, c); f.put(x, y - 4, c); f.put(x, y - 5, 'U'); };

const POSES = { // what she's up to. draws her into f and returns where her head is. lift = how high she sits
  read: { bench: 1, draw(f, t, bl, br) { const i = clawd(f, { ...PINK, lookv: 1, eyes: bl ? 'blink' : mod(t, 11) > 8 ? 'happy' : 'normal', y: 56 + br, h: 12 - br, legs: fl(t / .8) % 2 ? [1, 0, 1, 0] : [0, 1, 0, 1] }); f.rect(41, 62, 14, 7, 'P'); f.rect(42, 61, 6, 7, 'T'); f.rect(49, 61, 6, 7, 'T'); f.rect(48, 61, 1, 7, 'M'); f.rect(38, 63, 3, 3, PINK.body); f.rect(55, 63, 3, 3, PINK.body); return i; } },
  laptop: { draw(f, t, bl) { const s = fl(t / .17) % 2, i = clawd(f, { ...PINK, y: 53, lookv: 1, eyes: bl ? 'blink' : mod(t, 9) > 7 ? 'happy' : 'normal', la: s ? 'low' : 'mid', ra: s ? 'mid' : 'low' }); LAPTOP(f); f.rect(46, 63, 5, 5, 'G'); f.art(['.Z.Z.', 'ZZZZZ', '.ZZZ.', '..Z..'], 46, 63); return i; } },
  zen: { lift: -2, draw(f, t) { const i = zenPose(f, 40, 57, { O: PINK.body, o: PINK.shade }); for (let k = 0; k < 4; k++) { const p = mod(t * .2 + k / 4, 1); f.put(34 + (k * 9) % 29, 66 - p * 22, 'r'); } return i; } },
  nap: { bench: 1, draw(f, t, bl, br) { const i = clawd(f, { ...PINK, y: 57 + br, h: 11 - br, eyes: 'closed', la: 'low', ra: 'low' }); f.rect(37, 64, 22, 6, 'p'); f.rect(37, 64, 22, 1, 'W'); zs(f, i, t); return i; } },
  paint: { draw(f, t, bl, br) { // an easel. look closely at what's on it
    const s = mod(t, 5) < 3 ? fr(t, 260) % 2 : 0, i = clawd(f, { ...PINK, view: 'qr', eyes: bl ? 'blink' : mod(t, 9) > 7 ? 'focus' : 'normal', ra: s ? 'high' : 'mid', y: 56 + br, h: 12 - br }); f.line(63, 70, 66, 48, '#8a5a3c'); f.line(75, 70, 72, 48, '#8a5a3c'); f.rect(61, 49, 16, 13, '#8a5a3c'); f.rect(62, 50, 14, 11, '#fbf6ea'); f.rect(62, 58, 14, 3, W0.g > .5 ? '#9cc668' : '#dbe4f5'); f.rect(66, 53, 6, 5, 'O'); f.put(67, 54, 'K'); f.put(70, 54, 'K'); f.put(65, 55, 'O'); f.put(72, 55, 'O'); f.rect(i.rh[0], i.rh[1] - 1, 3, 1, '#8a5a3c'); f.put(i.rh[0] + 3, i.rh[1] - 1, 'Z'); return i; } },
  water: { spring: 1, draw(f, t, bl, br) { const p = mod(t, 6) < 4, i = clawd(f, { ...PINK, view: 'qr', lookv: 1, eyes: bl ? 'blink' : p ? 'happy' : 'normal', ra: 'mid', y: 56 + br, h: 12 - br }), [x, y] = i.rh; f.rect(x, y - 3, 6, 5, 'B'); f.rect(x + 1, y - 5, 4, 1, 'V'); f.line(x + 6, y, x + 9, y - 3, 'V'); if (p) for (let k = 0; k < 5; k++) { const q = mod(t * 1.6 + k / 5, 1); f.put(x + 9 + q * 5 + k % 2, y - 3 + q * q * 11, 'S'); } flowerOf(f, x + 12, 70, 'Z'); flowerOf(f, x + 16, 70, 'U'); flowerOf(f, x + 20, 70, 'W'); return i; } },
  snowclawd: { winter: 1, draw(f, t, bl, br) { const s = fr(t, 300) % 2, i = clawd(f, { ...PINK, view: 'qr', eyes: bl ? 'blink' : 'happy', ra: s ? 'mid' : 'side', y: 56 + br, h: 12 - br }); f.rect(63, 58, 16, 10, 'W'); f.rect(77, 58, 2, 10, 'w'); f.rect(60, 61, 3, 4, 'W'); f.rect(79, 61, 3, 4, 'w'); for (const x of [63, 67, 73, 77]) f.rect(x, 68, 2, 3, 'w'); f.rect(66, 60, 2, 2, 'K'); f.rect(74, 60, 2, 2, 'K'); return i; } },   // it has no carrot. it has two black eyes
  rain: { draw(f, t, bl, br) { const i = clawd(f, { ...PINK, eyes: bl ? 'blink' : 'normal', lookv: mod(t, 8) < 3 ? -1 : 0, ra: 'mid', y: 56 + br, h: 12 - br }), k = Wear.k; Wear.k = '#ffb0c4'; Wear.umbrella(f, i); Wear.k = k; return i; } },
};
const Crush = {
  who: null, blush: 0, hot: 0,
  kind() { return W0.world.seg(Clw.wx).st.crush; },
  // his eyes find her on their own. returns how he should walk while she's near, or null
  gaze(t) {
    const w = this.who; if (!w || w.dead || Cfg.study || this.kind() === 'cold' || Clw.lost) return null; const d = w.x - Clw.wx, far = this.kind() === 'love' ? 112 : 70, back = this.kind() === 'love' ? -40 : -24; if (d > far || d < back) return null;
    return d > 16 ? { view: 'qr', look: 1, eyes: blinkNow(t) ? 'blink' : d < 50 && this.kind() === 'love' ? 'big' : 'normal' } : d > -14 ? { view: 'front', eyes: 'big' } : { view: 'ql', look: -1, eyes: blinkNow(t) ? 'blink' : 'big' };   // (eyes stay level: any higher and the hat hides them)
  },
  step(dt) {
    this.blush = Math.max(0, this.blush - dt); const w = this.who; if (!w) return; if (w.dead || w.x - W0.cam < -60) { this.who = null; return; } if (Cfg.study || Clw.act !== 'walk' || w.scene) return; const d = w.x - Clw.wx, k = this.kind();
    if (k !== 'cold' && !w.done && d < (k === 'love' ? -40 : -24)) { w.done = 1; this.red(k === 'love' ? 5 : 3); W0.fx.push({ x: Clw.wx + 2, y: Clw.hd[1] - 4, vx: 3, vy: -9, g: 0, t: 0, life: 2.6, heart: 1 }); }
  },
  red(s) { this.blush = Math.max(this.blush, s); },
  cheeks(f, i) { if (this.blush <= 0 || i.view.startsWith('b')) return; const c = '#f2606e', y = i.top + 6, x = i.x + (i.view === 'qr' ? 1 : i.view === 'ql' ? -1 : 0); if (this.blush < .5 && fl(this.blush * 12) % 2) return; for (const X of [x + 1, x + i.w - 3]) { f.rect(X, y, 2, 1, c); if (this.kind() === 'love') f.rect(X, y + 1, 2, 1, mixc(c, 'O', .5)); } },
};
const herTime = (r = R0) => W0.st.crushN || 1;

function clawdia(o = {}) {
  const k = Crush.kind(), sp = isSpring(), free0 = Clw.act === 'walk' && !Clw.appt && !Cfg.study; UI.count('clawdia');
  const scene = o.scene || (free0 ? R0.w({ none: k === 'cold' ? 8 : 5, meet: 2, trip: k === 'love' ? 1.3 : k === 'shy' ? .4 : 0, share: k === 'love' ? .8 : 0, peck: k === 'love' ? .3 : k === 'shy' ? .05 : 0 }) : 'none');
  if (scene === 'meet' || scene === 'peck') return herWalk(scene, k); const fits = Object.keys(POSES).filter(p => p !== 'rain' && !(POSES[p].spring && !sp) && !(POSES[p].winter && sp)), act = scene === 'share' ? 'read' : o.act || (W0.rain > .2 ? 'rain' : R0.pick(fits)), P = POSES[act];
  const x = spot(fl(W0.cam + F.W + 46), 26), bench = P.bench ? W0.world.make('bench', R0, x) : null, lamp = W0.world.make('lamp', R0, x + 28); lamp.by = 3; lamp.z = 2.1; clearSpot(x, 26); W0.extras = W0.extras.filter(q => Math.abs(q.x - x) > 60); if (!'city village market'.includes(BIOMES_AT())) W0.extras.push(lamp); if (bench) { bench.by = 3; bench.z = 2.2; W0.extras.push(bench); }
  const a = { x: scene === 'share' ? x + 9 : x, by: 3, z: 2.4, t: 0, pitch: 1.4, clawdia: 1, eyes: null, step(dt) { this.t += dt; }, head() { return [this.x - W0.cam, F.GY - 14 - (bench ? 8 : 0)]; },
    draw(q, sx, sy) { const f = pinkCv.clear(), t = this.t, br = fl(t / .9) % 2; let i; if (this.eyes) { i = clawd(f, { ...PINK, eyes: this.eyes, look: Clw.wx < this.x - 6 ? -1 : Clw.wx > this.x + 6 ? 1 : 0, lookv: 1, y: 56 + br, h: 12 - br }); } else i = P.draw(f, t, blinkNow(t + 1.7), br); bloom(f, i); dim(f); if (!bench) groundShadow(sx, sy, 17); F.blit(f, sx, sy + (bench ? -8 : P.lift ? P.lift - br : 0), 0); } };
  W0.actors.push(a); Crush.who = a;
  if (scene === 'trip') { a.scene = 1; book(x - 26, () => { Clw.start('trip', { who: a }); }); }   // he looked at her instead of the road
  if (scene === 'share') { a.scene = 1; const seat = 9 - (bench.by - 7); book(x - 26, () => { bench.z = 4.4; bench.by = 7; a.by = 7; a.z = 4.45; Clw.start('sit', { seat: seatOf(bench), sx: x - 9, up: 'jump', with: 'none', dur: R0.f(20, 28), pair: 1 }); Crush.red(26); later(.3, () => Bubbles.say(Clw, 'is this seat taken?')); later(2.6, () => { a.eyes = 'normal'; Bubbles.say(a, R0.pick(['by you, i think.', 'it is now.', 'depends. do you talk a lot?'])); }); later(6, () => { a.eyes = null; }); later(14, () => { a.eyes = 'happy'; W0.fx.push({ x: x, y: F.GY - 24, vx: 0, vy: -8, g: 0, t: 0, life: 3, heart: 1 }); }); }); }
}
const HERLINES = {
  love: [['hi.', '>h-hi.', 'nice hat.', '>nice... face.', '!run'], ['you walk here often?', '>only every day. always.', 'cool.', '>...cool.'], ['>i like your flower.', 'thanks. i grew it.', '>on your HEAD?', 'where else?'], ['your shoelace is open.', '>i have no shoes.', 'made you look.'], ['>do you come here with a... context window?', 'was that a line?', '>it was a bug.']],
  shy: [['hey.', '>hey.', '...', '>...', 'see you around.'], ['still walking?', '>still walking.', 'respect.'], ['>oh. hi.', 'you dropped this.', '>what?', 'your composure.']],
  cold: [['hi!', '>hm? oh. hi.', '...ok.'], ['nice day.', '>i am on a schedule.', 'you are on a road.'], ['do i know you?', '>i do not think so.', 'good talk.']],
};
function herWalk(scene, k) { // she comes the other way, right behind his lane
  const a = { x: W0.cam + F.W + 24, by: 5, z: 4.4, t: 0, vx: 0, w: 0, pitch: 1.4, clawdia: 1, scene: 1, st: 0, q: 0, step(dt) { this.t += dt; this.x += this.vx * dt; this.w += Math.abs(this.vx) * dt; if (this.think) this.think(dt); else this.vx = -10; if (this.x - W0.cam < -60) this.dead = 1; }, head() { return [this.x - W0.cam, F.GY - 10]; },
    draw(q, sx, sy) { const f = pinkCv.clear(), t = this.t, bl = blinkNow(t + 1.7); let i; if (Math.abs(this.vx) > 1) i = walkPose(f, this.w, { ...PINK, view: this.vx < 0 ? 'ql' : 'qr', eyes: bl ? 'blink' : this.eyes || 'normal' }); else i = clawd(f, { ...PINK, view: this.view || 'ql', eyes: this.eyes || (bl ? 'blink' : 'normal'), y: 56 + fl(t / .7) % 2, h: 12 - fl(t / .7) % 2 }); bloom(f, i); dim(f); groundShadow(sx, sy, 17); F.blit(f, sx, sy, 0); } };
  if (scene === 'meet') { const L = R0.pick(HERLINES[k]); let i = 0, wait = .3; a.talking = 1; Dir.chat = a; a.think = dt => { const d = a.x - Clw.wx; if (!a.st) { if (d < 100) { a.st = 1; a.vx = 9; } return; } if (a.st === 2) { a.vx = -10; return; } a.vx = clamp((32 - d) * 1.2 + W0.speed, -12, 30); wait -= dt; if (wait > 0 || d > 90) return; if (i >= L.length) { a.st = 2; Dir.chat = null; if (k !== 'cold') Crush.red(4); return; } const l = L[i++]; if (l[0] === '!') { if (Clw.act === 'walk' && !Cfg.study) { Clw.start(l.slice(1), { scared: 1, dur: 5 }); Crush.red(7); } wait = .3; return; } if (l[0] === '>') { if (k !== 'cold') Crush.red(3); wait = Bubbles.say(Clw, l.slice(1)) * .85; } else wait = Bubbles.say(a, l) * .85; }; }
  else { a.think = dt => { const d = a.x - Clw.wx; a.q += dt; if (a.st === 0) { if (d < 74 && Clw.act === 'walk' && !Cfg.study) { a.st = 1; Clw.appt = null; Clw.start('smitten'); a.vx = -14; } } else if (Clw.act !== 'smitten' && a.st < 4) { a.st = 4; a.vx = -12; } else if (a.st === 1) { if (d < 17.5) { a.st = 2; a.q = 0; a.vx = 0; } } else if (a.st === 2 && a.q > 1.3) { a.st = 3; a.q = 0; a.x -= 3; a.eyes = 'closed'; Clw.a.kiss = Clw.t; Crush.red(16); Snd.chime(1.3); for (let n = 0; n < 5; n++) W0.fx.push({ x: Clw.wx + R0.f(-6, 12), y: F.GY - 14 - n * 3, vx: R0.f(-6, 6), vy: -R0.f(7, 14), g: 0, t: 0, life: R0.f(1.6, 3), heart: 1 }); } else if (a.st === 3 && a.q > .9) { a.x += dt * 4; a.eyes = 'happy'; if (a.q > 2) { a.st = 4; a.eyes = null; a.vx = -12; } } }; }
  W0.actors.push(a); Crush.who = a;
}
Object.assign(ACTS, {
  trip: { // looking at her, not at the road
    dur: 5, speed(t) { return t < .7 ? 26 : 0; }, quiet: 1, step(dt, t, a) { this.yo = t > .4 && t < .8 ? -Math.sin(Math.PI * (t - .4) / .4) * 7 : 0; if (t > .8 && !a.b) { a.b = 1; Snd.thud(.6); W0.shake = .25; burst(this.wx, F.GY + 7, 16, { v: 26, up: 10, c: isSpring() ? ['#9cc668', '#c9ab7e'] : '#ffffff' }); a.who.eyes = 'big'; Crush.red(14); } if (t > 2.2 && !a.s) { a.s = 1; Bubbles.say(a.who, R0.pick(['you ok?', '...cute.', 'graceful.', 'need a hand?'])); } if (t > 3.6 && !a.h) { a.h = 1; a.who.eyes = 'happy'; } },
    draw(f, t) { if (t < .4) return walkPose(f, this.walked, { view: 'front', eyes: 'big' }); if (t < .8) return clawd(f, { view: 'qr', eyes: 'big', la: 'high', ra: 'high', dx: fr(t, 60) % 2 ? [-1, 1, -1, 1] : [1, -1, 1, -1] }); if (t < 3.6) return flat(f, t, g => { for (let k = 0; k < 3; k++) { const q = t * 4 + k * 2.1; item(g, 'heartS', 46 + Math.cos(q) * 10, 45 + Math.sin(q) * 2.6); } }, t < 2.4 ? 'x' : 'blink'); return clawd(f, { eyes: 'big', y: 57, h: 11, la: 'front', ra: 'front' }); },
    end(a) { a.who.scene = 0; a.who.done = 1; later(.8, () => Clw.act === 'run' && Bubbles.say(Clw, R0.pick(['i meant to do that!!', 'gravity!! haha!!', 'bye!!', 'unrelated: i have to go!']))); a.nextArgs = { scared: 1, dur: 5.5 }; return 'run'; },
  },
  smitten: { dur: 12, draw(f, t, a) { const k = a.kiss ? t - a.kiss : -1, b = fr(t, 320) % 2; if (k > 5) this.dur = this.t; if (k < 0) return clawd(f, { view: 'qr', eyes: t < .4 ? 'big' : blinkNow(t) ? 'blink' : 'normal', la: 'low', ra: 'low', y: 56 + (t > .4 ? 0 : 1), h: 12 - (t > .4 ? 0 : 1) }); if (k < 1) return clawd(f, { view: 'qr', eyes: 'big', y: 55, h: 13, la: 'side', ra: 'side' }); this.yo = k > 2.4 && b ? -2 : 0; const i = clawd(f, { eyes: k < 2.4 ? 'closed' : 'happy', la: k < 2.4 ? 'low' : 'high', ra: k < 2.4 ? 'low' : 'high', y: 56 + (k < 2.4 ? b : 0), h: 12 - (k < 2.4 ? b : 0) }); return i; }, end(a) { if (!a.kiss) return null; a.nextArgs = { dur: 7 }; return 'skip'; } },
});
Object.assign(CONTEXT, { trip: ['Falling for someone', 'Fell for someone', 'witness', () => 1], smitten: ['Buffering', 'Buffered', 'heartbeats', 3.4], skip: ['Skipping', 'Skipped', 'skips', 2.1] });
