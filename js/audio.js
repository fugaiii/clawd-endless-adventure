'use strict';
/* audio: real lo-fi (HoliznaCC0, public domain) + small synthesised snow sounds. Nothing starts before a click. */
const TRACKS = [['First Snow', 'first-snow'], ['Snow Drift', 'snow-drift'], ['Glad To Be Stuck Inside', 'glad-to-be-stuck-inside'], ['2 Hour Delay', '2-hour-delay'], ['Morning Coffee', 'morning-coffee'], ['Creature Comforts', 'creature-comforts'], ['Clouds', 'clouds'], ['Foggy Headed', 'foggy-headed'], ['Vintage', 'vintage'], ['Everything You Ever Dreamed', 'everything-you-ever-dreamed'], ['A Little Shade', 'a-little-shade'], ['Blue Skies', 'blue-skies'], ['Letting Go Of The Past', 'letting-go-of-the-past'], ['Waves', 'waves'], ['Keeping Cool', 'keeping-cool'], ['Windows Down', 'windows-down'], ['Laundry On The Wire', 'laundry-on-the-wire'], ['Come Again', 'come-again'], ['Something In the Air', 'something-in-the-air'], ['So Broke', 'so-broke'], ['Pretty Little Lies', 'pretty-little-lies'], ['Ghosts', 'ghosts'], ['Whatever', 'whatever'], ['Ramen', 'ramen'], ['Poor, But Happy', 'poor-but-happy'], ['Puppy Love', 'puppy-love'], ['New Shoes', 'new-shoes'], ['Happy, but a little off', 'happy-but-a-little-off']];
const Snd = {
  ctx: null, music: 6, sfx: 6, order: [], at: -1, el: null, eg: null, en: null, ab: null, loading: false, held: false, muff: false, title: '', fails: 0,
  setOrder(seed) { const r = new Rng(seed ^ 0x77), rest = r.shuffle(TRACKS.slice(1)); this.order = r.ok(.5) ? [TRACKS[0], ...rest] : [rest[0], TRACKS[0], ...rest.slice(1)];
    if (isSpring()) { const cold = q => /snow|inside|delay/i.test(q[0]), sunny = q => isSummer() && /waves|windows down|blue skies|keeping cool|shade/i.test(q[0]), L = this.order.filter(q => !cold(q)), k = L.findIndex(sunny); if (k > 0) L.unshift(...L.splice(k, 1)); this.order = [...L, ...this.order.filter(cold)]; } },   // no song about snow while it's warm, and a summery one first
  unlock() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const c = this.ctx = new AC();
    this.mg = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.mg.connect(this.lp).connect(c.destination); this.sg = c.createGain(); this.sg.connect(c.destination);
    const n = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const w = c.createBufferSource(); w.buffer = n; w.loop = true; this.wf = c.createBiquadFilter(); this.wf.type = 'bandpass'; this.wf.frequency.value = 320; this.wf.Q.value = .8; this.wg = c.createGain(); this.wg.gain.value = 0; w.connect(this.wf).connect(this.wg).connect(this.sg); w.start();
    fetch('sfx/steps.wav').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => c.decodeAudioData(b)).then(b => { this.steps = b; }).catch(() => { });
    this.levels();
  },
  levels() {
    if (!this.ctx) return; const t = this.ctx.currentTime; this.mg.gain.setTargetAtTime((this.music / 10) ** 1.6 * .9, t, .15); this.sg.gain.setTargetAtTime((this.sfx / 10) ** 1.6 * 1.1, t, .1);
    if (this.el) { if (!this.eg) this.el.volume = (this.music / 10) ** 1.6 * .9; if (!this.music) this.el.pause(); else if (this.el.paused && !UI.paused) this.el.play().catch(() => { }); } else if (this.music && !this.loading) this.next(this.held ? 0 : 1);
  },
  // songs are fetched whole and played from memory. one at a time: skipping again cancels the last download, and every finished song is thrown away
  async next(dir = 1) {
    if (!this.ctx || !this.order.length) return; const job = this.job = (this.job || 0) + 1; this.at = mod(this.at + dir, this.order.length); const [title, file] = this.order[this.at]; this.title = title; UI.track();
    clearTimeout(this.again); if (this.ab) this.ab.abort(); this.ab = null; this.loading = false; this.held = !this.music; if (this.held) { this.drop(); return; }   // music is off: remember the song, download nothing
    const ab = this.ab = new AbortController(); this.loading = true; await new Promise(r => setTimeout(r, 250)); if (job !== this.job) return; const slow = setTimeout(() => ab.abort(), 90000);
    let src = 'music/' + file + '.mp3', viaBlob = false; try { const r = await fetch(src, { signal: ab.signal }); if (!r.ok) throw 0; const b = await r.blob(); if (job === this.job) { src = URL.createObjectURL(b); viaBlob = true; } } catch (e) { } clearTimeout(slow); if (job !== this.job) return; this.loading = false; this.drop();
    const el = this.el = new Audio(); el.src = src; if (viaBlob) { const g = this.eg = this.ctx.createGain(), n = this.en = this.ctx.createMediaElementSource(el); g.gain.value = 0; g.gain.setTargetAtTime(1, this.ctx.currentTime, .8); n.connect(g).connect(this.mg); } else el.volume = (this.music / 10) ** 1.6 * .9;
    el.onplaying = () => { this.fails = 0; }; el.onended = () => { if (el === this.el) this.next(); };
    el.onerror = () => { if (el !== this.el) return; const s = [2, 10, 30, 120][Math.min(3, this.fails)]; this.fails++; this.again = setTimeout(() => { if (el === this.el) this.next(); }, s * 1000); };   // the wifi hiccuped: keep trying, but calmly
    if (this.music && !UI.paused) el.play().catch(() => { });
  },
  drop() { const o = this.el, g = this.eg, n = this.en; this.el = this.eg = this.en = null; if (!o) return; o.onended = o.onerror = null; if (g) g.gain.setTargetAtTime(0, this.ctx.currentTime, .5); setTimeout(() => { o.pause(); if (n) n.disconnect(); if (g) g.disconnect(); if (o.src.startsWith('blob:')) URL.revokeObjectURL(o.src); o.removeAttribute('src'); o.load(); }, 2000); },
  hold(on) { if (!this.ctx) return; if (on) { this.ctx.suspend(); if (this.el) this.el.pause(); } else { this.ctx.resume(); if (this.el && this.music) this.el.play().catch(() => { }); } },
  door() { this.hiss(380, 2, .3, .07, { to: 700, a: .08 }); this.tone(170, .22, .04, { to: 240, type: 'triangle' }); },
  wave() { this.hiss(420, .6, 3.4, .11, { a: 1.5, to: 1300 }); this.hiss(1800, .5, 2.6, .035, { a: .9, at: 1.6, to: 600 }); },
  hisss(n = 1) { for (let i = 0; i < n; i++) this.hiss(5200, .9, .7, .05, { a: .07, at: i * .85, to: 7600 }); },
  dig() { this.hiss(1500, .8, .11, .07, { to: 700 }); },
  gull() { [0, .26, .46, .64].forEach((a, i) => this.tone(1150 - i * 60, .17, .022, { to: 720 - i * 40, type: 'triangle', at: a })); },
  knock() { for (const at of [0, .16]) { this.tone(230, .07, .1, { to: 150, type: 'triangle', at }); this.hiss(900, 1.5, .03, .06, { at }); } },
  muffle(on) { if (!this.ctx || on === this.muff) return; this.muff = on; this.lp.frequency.setTargetAtTime(on ? 1100 : 18000, this.ctx.currentTime, on ? 1.4 : .5); },
  windStep() { if (!this.ctx) return; const v = Math.abs(W0.wind) * .5 + Math.abs(W0.gust) * .8, t = this.ctx.currentTime; this.wg.gain.setTargetAtTime(document.hidden ? 0 : .02 + v * .11, t, .6); this.wf.frequency.setTargetAtTime(240 + v * 420, t, .8); },
  ok() { return this.ctx && this.sfx > 0 && this.ctx.state === 'running' && !document.hidden; },
  hiss(f, q, len, v, o = {}) { if (!this.ok()) return; const c = this.ctx, t = c.currentTime + (o.at || 0), s = c.createBufferSource(); s.buffer = this.noise; const b = c.createBiquadFilter(); b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + len); b.Q.value = q; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(g).connect(this.sg); s.start(t, Math.random()); s.stop(t + len + .05); },
  tone(f, len, v, o = {}) { if (!this.ok()) return; const c = this.ctx, t = c.currentTime + (o.at || 0), s = c.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + len); const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(g).connect(this.sg); s.start(t); s.stop(t + len + .05); },
  // real recorded snow, cut to one short crunch each: sfx/steps.wav holds 12 on snow then 6 on ice, one every .2s.
  // Clw.draw calls this on the exact frame a foot lands, so don't add any delay here
  // grass and stone borrow the same recordings: duller and slower for grass, shorter and brighter for stone
  stepSound(hard, ice, on) {
    if (!this.ok()) return; const c = this.ctx, now = c.currentTime; if (now - (this.stepAt || 0) < .13) return; this.stepAt = now; this.foot = !this.foot;
    if (!this.steps) { this.hiss(1100, .8, .07, .04, { to: 700 }); return; }
    let k; do k = ice ? 12 + fl(Math.random() * 6) : fl(Math.random() * 12); while (k === this.stepK); this.stepK = k;
    const s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = this.steps; s.playbackRate.value = (this.foot ? 1.03 : .95) + (Math.random() - .5) * .1; b.type = 'lowpass'; b.frequency.value = 2800 + Math.random() * 1500; g.gain.value = (hard ? .52 : .4) * (ice ? .7 : 1) * (this.foot ? 1 : .78) * (.85 + Math.random() * .3); if (on === 'grass') { s.playbackRate.value *= .78; b.frequency.value = 900 + Math.random() * 500; g.gain.value *= .75; } else if (on === 'stone') { s.playbackRate.value *= 1.3; b.frequency.value = 1700 + Math.random() * 600; g.gain.value *= .42; }
    s.connect(b).connect(g).connect(this.sg); s.start(now, k * .2, on === 'stone' ? .07 : .19);
  },
  rain(v) { if (!this.ctx) return; if (!this.rg) { if (v < .02) return; const c = this.ctx, w = c.createBufferSource(), h = c.createBiquadFilter(), l = c.createBiquadFilter(); w.buffer = this.noise; w.loop = true; h.type = 'highpass'; h.frequency.value = 700; l.type = 'lowpass'; l.frequency.value = 5200; this.rg = c.createGain(); this.rg.gain.value = 0; w.connect(h).connect(l).connect(this.rg).connect(this.sg); w.start(); } this.rg.gain.setTargetAtTime(document.hidden ? 0 : v * .05, this.ctx.currentTime, .8); },
  chuff(v) { this.hiss(620, .8, .16, .03 + .02 * clamp(1 - v / 70), { to: 300, a: .02 }); },   // steam, quieter the faster he goes
  brake() { this.hiss(3400, 5, 1.9, .018, { a: .5, to: 2300 }); this.hiss(1500, .7, .8, .05, { at: 1.9, to: 500 }); },
  clack() { this.hiss(900, 1.2, .03, .035); this.tone(130, .05, .035, { to: 80 }); },
  splash(v = 1) { this.hiss(1500, .7, .2, .16 * v, { to: 500 }); this.tone(420, .12, .05 * v, { to: 180 }); },
  talk(p, n) { for (let i = 0; i < n; i++) this.tone((330 + Math.random() * 120) * p, .05, .03, { type: 'triangle', at: i * .065 }); },
  pop(p = 1) { this.tone(260 * p, .11, .1, { to: 620 * p }); }, key() { this.hiss(2600 + Math.random() * 1400, 4, .025, .045); }, crackle() { this.hiss(1200 + Math.random() * 2600, 6, .02 + Math.random() * .03, .1); },
  chime(o = 1) { [0, 4, 7, 12].forEach((n, i) => this.tone(660 * o * 2 ** (n / 12), .7, .035, { at: i * .07 })); }, thud(v = 1) { this.tone(120, .16, .22 * v, { to: 48 }); this.hiss(700, .7, .12, .12 * v); }, sneeze() { this.hiss(2400, .7, .22, .2, { to: 700 }); }, slip(v = 1) { this.tone(900, .5, .05 * v, { to: 190 }); },
  skate() { this.hiss(5200, 1.4, .34, .028, { a: .12, to: 3200 }); }, gust() { this.hiss(420, .8, 2.2, .2, { a: .7, to: 900 }); }, chirp() { [0, .11, .2].forEach((a, i) => this.tone(2300 + i * 260, .07, .035, { to: 3100, at: a })); },
  bells() { for (let i = 0; i < 26; i++) this.tone(2100 + (i % 2) * 420, .16, .02 * Math.sin(Math.PI * i / 26), { at: i * .19 }); }, train() { [370, 466, 554].forEach(f => { this.tone(f, 1.1, .018, { a: .1, at: .8 }); this.tone(f, 1.7, .018, { a: .1, at: 2.1 }); }); for (let i = 0; i < 34; i++) this.hiss(420, 1, .12, .03 * Math.sin(Math.PI * i / 34), { at: i * .24 }); },
  ufo() { for (let i = 0; i < 12; i++) this.tone(420 + (i % 2) * 90, .6, .018, { at: 2 + i * .5, to: 470 }); }, boom() { this.tone(90, .5, .1, { to: 36 }); this.hiss(900, .5, .6, .05, { to: 200, at: .03 }); }, glitch() { for (let i = 0; i < 8; i++) this.tone(120 + Math.random() * 900, .05, .03, { type: 'square', at: i * .11 }); },
};
