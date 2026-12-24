'use strict';
/* dev: the secret menu. tap the invisible button in the top left corner five times.
   every event has a button. if it needs a season, a place or an hour, he's taken there first. nothing in here changes the viewer's settings */
const Dev = {
  on: false, quiet: 1, speed: 1, rush: 0, sun: null, crush: null, hour: null, sleep: 0, rain: null, last: '', n: 0, at: 0, tab: 'go to', el: null,
  SEAS: { winter: { id: 'winter', g: 0, heat: 0, hold: 1 }, spring: { id: 'spring', g: 1, heat: 0, hold: 1 }, summer: { id: 'summer', g: 1, heat: 1, hold: 1 } },
  // what an event needs: [place, hour, season]
  NEED: { skate: ['lake', 0, 'winter'], otter: ['lake', 0, 'winter'], seal: ['lake', 0, 'winter'], fish: ['lake'], ducks: ['lake'], train: ['lake'], capy: ['bamboo'], panda: ['bamboo'], goat: ['pass'], pigeons: ['city', 13], manul: ['hike', 13], inn: ['village'], camp: ['forest', 21], dump: ['forest'], owl: ['forest', 21], sheep: ['meadow'], pinksheep: ['meadow'], butterflies: ['meadow', 13], raccoon: ['village'], sunset: ['horizon', 'sunset'],
    crabs: ['beach', 13], gulls: ['beach', 13], thief: ['beach', 13], dolphins: ['beach', 13], turtles: ['beach', 23], bury: ['beach', 14], castle: ['beach', 13], drift: ['swim', 14], seatalk: ['swim', 14], hiss: [0, 13], shade: [0, 13], breeze: [0, 13], melt: [0, 13], parasol: [0, 13], dragonflies: ['deepwood', 13],
    star: [0, 23], meteor: [0, 23], aurora: [0, 23], constellation: [0, 23], skylanterns: [0, 23], fireworks: [0, 23], sleigh: [0, 23], ufo: [0, 23], wolf: ['forest', 23], birds: [0, 13], crane: [0, 13], sparkler: [0, 21] },
  LABEL: { hum: 'hums a song', content: 'is happy', gaze: 'looks around', cocoa: 'cocoa or a cone', flake: 'one snowflake', look: 'looks up', bunny: 'stops for a bunny', bunnies: 'bunnies run by', fox: 'fox', snowfox: 'snow fox', capy: 'capybara', headbird: 'bird on his head', mice: 'mice with cheese', zoomies: 'zoomies', hatblow: 'hat flies away', hatswap: 'swaps his hat', findhat: 'finds a lost hat', treestar: 'star on a tree', dump: 'snow falls on him', btc: 'bitcoin sign', parade: 'penguin parade', segfault: 'segfault', skylanterns: 'sky lanterns', constellation: 'constellation', bed: 'sleeps until you poke him', ride: 'train ride', train: 'train far away', talk: 'somebody talks', pollen: 'pollen', bless: 'bless you', pinksheep: 'pink sheep', tub: 'tub of ice cream', bury: 'digs himself in', castle: 'sandcastle', hiss: 'hisses at the sun', shade: 'hides in the shade', breeze: 'finds a fan', melt: 'melts', parasol: 'opens a parasol', drift: 'nap in his ring', seatalk: 'talks at sea', thief: 'gull steals his cone', turtles: 'baby turtles', forage: 'basket', fish: 'goes fishing', sit: 'takes a seat', nap: 'naps', inn: 'naps at the inn', camp: 'campfire', laptop: 'vibe codes', read: 'reads a sign', star: 'shooting star', meteor: 'meteor shower' },
  GROUPS: {
    clawd: 'tub bury castle drift seatalk hiss shade breeze melt parasol | sit nap inn camp bed zen laptop ride | hum content gaze cocoa look skip wave zoomies yawn sneeze shiver flake | hatswap hatblow findhat read forage fish dandelion pollen bless | skate slip snowman treestar dump snowball present sparkler rainbow heart sunset',
    animals: 'crabs gulls thief dolphins turtles dragonflies | bunny bunnies squirrel fox snowfox deer moose wolf raccoon dog cat mice goat panda capy headbird | sheep pinksheep hedgehog frogs snail ducks butterflies owl manul pigeons otter seal',
    'sky, rare': 'star meteor aurora constellation skylanterns fireworks birds crane | sleigh ufo yeti parade segfault btc train talk',
  },
  HERSCENES: { 'walks by': 'none', 'says hi': 'meet', 'he trips': 'trip', 'shares a bench': 'share', 'the peck': 'peck', 'a rose': 'rose', 'a heart': 'heart', 'a present': 'gift', 'one umbrella': 'umbrella', 'skating': 'skate', 'the sunset': 'sunset', 'in the sand': 'sand', 'one tub, two spoons': 'tub' },
  tap() { const t = performance.now(); this.n = t - this.at < 900 ? this.n + 1 : 1; this.at = t; if (this.n >= 5) { this.n = 0; this.open(!this.on); } },
  // ---- getting him ready, wherever he is and whatever he's doing
  free() {
    if (Cfg.study) UI.study(0); if (UI.paused) UI.pause(false); this.sleep = 0; const A = Clw.act, a = Clw.a; if (['board', 'ride', 'alight'].includes(A)) Train.quit(); if (A === 'inn' && a.door) Object.assign(a.door, { busy: 0, open: 0, lit: 0, zzz: 0, z: .6 });
    Snd.muffle(false); Clw.start('walk'); Object.assign(Clw, { hidden: 0, appt: null, mode: null, react: null, annoy: 0, snz: null, yo: 0, x: Clw.home }); Dir.chat = null; Bubbles.list = []; W0.timers = []; for (const q of W0.actors) if (q.talking || q.clawdia) q.dead = 1; Crush.who = null; if (Clw.lost) { Clw.hat = Clw.lost.hat; Clw.lost = null; }
  },
  jump(b, id = Season.id()) {
    this.free(); const w = W0.world, same = id === Season.id(); b = ALIAS[b] || b; if (Train.line) Train.line = null; if (SUMMER_ONLY.includes(b)) id = 'summer'; if (id !== Season.id() || !same) this.dress = 1;
    const p = w.bend(W0.cam + F.W + 60, { ...(id !== Season.id() || w.sea.id !== id ? { name: randomName(id), sea: { ...this.SEAS[id] } } : {}), b, len: 3200 }); p.mx = p.x0 + 1500; w.old = null; w.cache.clear(); W0.cam = p.x0 + (b === 'swim' ? 620 : 420) - Clw.x; W0.extras = []; W0.actors = []; W0.prints = []; W0.fx = []; W0.g = p.g; W0.heat = p.heat; W0.snow = p.g > .5 ? 0 : W0.snow; Swim.ring = null; Swim.dip = 0; Shore.wet = null; Sky.key = '';
    if (this.dress) { this.dress = 0; Clw.hat = p.g < .5 ? w.st.hat : p.heat > .5 ? w.st.hat3 : w.st.hat2; } if ($('world')) $('world').value = w.name; $('fade').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'steps(6)' });
  },
  time(h) { if (h === 'sunset') h = Season.sunset() - .12; W0.hour = h; this.hour = Cfg.real ? h : null; Sky.key = ''; },
  play(k) {
    const [b, h, s] = this.NEED[k] || [], now = Season.id(), id = s || (fitsSeason(k, now) ? now : ['summer', 'spring', 'winter'].find(q => fitsSeason(k, q)) || now); this.last = this.LABEL[k] || k;
    if ((b && BIOMES_AT() !== (id === 'summer' && b === 'forest' ? BIOMES_AT() : b)) || id !== now || (!b && Shore.ahead(300))) this.jump(b || (BIOMES_AT() in NEXT[id] && !['beach', 'swim'].includes(BIOMES_AT()) ? BIOMES_AT() : 'village'), id); else this.free();
    if (h) this.time(h); if (h && h !== 'sunset') { W0.over = 0; Clouds.clear = 20; } if (k === 'sunset') Lookout.seen = W0.world.seg(Clw.wx);
    later(.25, () => { if (k === 'bed') { this.sleep = 1; EV.bed(); } else if (k === 'findhat') { const q = Clw.hat || 'knit'; Clw.hat = null; Clw.lost = { hat: q, at: 1e12 }; EV.findhat(); } else if (k === 'ride' || k === 'talk') EV[k](); else Dir.run(k); this.rush = 45; });
  },
  her(k) {
    this.crush = this.crush && this.crush !== 'cold' ? this.crush : 'love'; this.last = 'clawdia: ' + k; const run = f => later(.25, () => { f(); this.rush = 45; });
    if (k === 'skate') { this.jump('lake', 'winter'); return run(() => { Clw.start('skate', { dur: 24 }); herSkate(); }); } if (k === 'sand') { this.jump('beach', 'summer'); this.time(17); return run(() => EV.bury(1)); } if (k === 'tub') { this.free(); return run(() => { Clw.start('tub', { who: 1 }); herTub(); }); }
    if (k === 'sunset') { this.jump('horizon', isSpring() ? Season.id() : 'spring'); this.time('sunset'); return run(() => { const x = spot(fl(W0.cam + F.W + 40), 16) - 21; herSunset(x + 21); book(x, () => Clw.start('vista', { dur: 18 })); }); }
    if (['beach', 'swim'].includes(BIOMES_AT())) this.jump('village'); else this.free(); if (k === 'umbrella') { Wear.kind = 'umbrella'; Wear.k = '#d64a4a'; Wear.sun = 60; } run(() => clawdia({ scene: k }));
  },
  extra(dt) { // fast forward: the frames in between aren't painted
    const go = this.rush > 0 && Clw.appt && Clw.act === 'walk', n = this.speed * (go ? 5 : 1); if (this.rush > 0) this.rush -= dt; if (this.rush > 0 && !Clw.appt && Clw.act !== 'walk') this.rush = 0; if (n < 2 || Cfg.study) return; const real = Scene.draw; Scene.draw = () => { }; try { for (let i = 1; i < n; i++) tick(dt); } finally { Scene.draw = real; }
  },
  // ---- the menu
  open(v) { this.on = v; if (!this.el) this.build(); this.el.hidden = !v; if (v) { Snd.pop(1.4); this.show(this.tab); } else { this.speed = 1; this.hour = null; this.sleep = 0; } },
  build() {
    const el = this.el = document.createElement('div'); el.id = 'dev'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Developer menu'); el.innerHTML = '<div class="dh"><b>dev menu</b><span id="devs"></span><button class="b" type="button" id="devf" aria-label="Fold">_</button><button class="b" type="button" id="devx" aria-label="Close">x</button></div><div id="devt" class="dc" role="tablist"></div><div id="devb"></div>'; document.body.append(el);
    $('devx').onclick = () => this.open(false); $('devf').onclick = () => el.classList.toggle('fold'); for (const t of ['go to', ...Object.keys(this.GROUPS), 'clawdia', 'looks']) { const b = this.chip(t, () => this.show(t)); b.dataset.tab = t; $('devt').append(b); } setInterval(() => this.on && this.status(), 400);
  },
  chip(text, fn, sel) { const b = document.createElement('button'); b.className = 'b' + (sel ? ' sel' : ''); b.type = 'button'; b.textContent = text; b.onclick = () => { Snd.unlock(); fn(b); }; return b; },
  row(title, list) { const h = document.createElement('p'), d = document.createElement('div'); h.textContent = title; d.className = 'dc'; for (const q of list) d.append(this.chip(...q)); $('devb').append(...(title ? [h, d] : [d])); },
  show(t) {
    this.tab = t; const B = $('devb'); B.textContent = ''; B.scrollTop = 0; for (const b of $('devt').children) b.classList.toggle('sel', b.dataset.tab === t); const re = f => () => { f(); this.show(t); }, pick = (key, L) => L.map(([n, v]) => [n, re(() => { this[key] = v; }), this[key] === v]);
    if (t === 'go to') {
      this.row('season (a new world)', Season.list.map(id => [id, re(() => this.jump(id === 'summer' ? 'beach' : 'village', id)), Season.id() === id])); const L = Object.keys(BIOMES).filter(b => !(Season.id() !== 'summer' && SUMMER_ONLY.includes(b)) || SUMMER_ONLY.includes(b)); this.row('place', L.map(b => [(SUMMER_ONLY.includes(b) ? lookOf(b, 1, 1) : lookOf(b, W0.g, W0.heat)).name.replace('the ', ''), re(() => this.jump(b)), BIOMES_AT() === b]));
      this.row('time', [['sunrise', () => this.time(isSummer() ? 5.6 : isSpring() ? 6.4 : 7.6)], ['noon', () => this.time(12.5)], ['afternoon', () => this.time(16)], ['sunset', () => this.time('sunset')], ['dusk', () => this.time(isSummer() ? 21.6 : isSpring() ? 19.8 : 17.8)], ['night', () => this.time(23.5)]]);
      this.row('weather', [['rain', re(() => { this.rain = .9; }), this.rain === .9], ['dry', re(() => { this.rain = 0; W0.wet = 0; }), this.rain === 0], ['up to the world', re(() => { this.rain = null; }), this.rain === null], ['gust', () => { W0.gust = 1.1; W0.gustHold = 2.4; Snd.gust(); }], ['big wave', () => { Shore.at = W0.t; }], ['puddles', () => { W0.wet = 1; }]]);
      this.row('speed', pick('speed', [['normal', 1], ['3x', 3], ['10x', 10]])); this.row('random events while this is open', pick('quiet', [['off', 1], ['on', 0]]));
    } else if (t === 'looks') {
      this.row('how he feels about the sun', pick('sun', [['up to the world', null], ['loves it', 'love'], ['mixed', 'mixed'], ['goblin', 'goblin']])); this.row('and about clawdia', pick('crush', [['up to the world', null], ['cold', 'cold'], ['shy', 'shy'], ['in love', 'love']]));
      this.row('his next swim ring', Object.keys(RINGS).map(k => [k, re(() => { Swim.want = k; if (Swim.ring) { Swim.ring = k; Swim.want = null; Snd.pop(.6); } }), Swim.want === k || Swim.ring === k])); this.row('hat', Object.keys(HAT_NAMES).map(k => [k, re(() => { Clw.hat = k; Clw.lost = null; Snd.pop(.8); }), Clw.hat === k])); this.row('pokes', [['one', () => Clw.poke()], ['seven', () => { this.free(); for (let i = 0; i < 7; i++) later(.1 + i * .6, () => Clw.poke()); }], ['forget them', () => { Clw.annoy = 0; }]]);
    } else if (t === 'clawdia') { this.row('scenes (he likes her in here)', Object.entries(this.HERSCENES).map(([n, k]) => [n, () => this.her(k)])); }
    else {
      const known = new Set(Object.values(this.GROUPS).join(' ').split(/[ |]+/)), L = this.GROUPS[t].split(' | ').map(q => q.split(' ')); if (t === 'sky, rare') { const rest = Object.keys(EV).filter(k => !known.has(k) && k !== 'clawdia'); if (rest.length) L.push(rest); }   // a new event shows up here by itself
      L.forEach((q, i) => this.row(i ? ' ' : '', q.filter(k => EV[k]).map(k => [this.LABEL[k] || k, () => this.play(k)])));
    } this.status();
  },
  status() { const h = W0.hour, s = $('devs'); if (s) s.textContent = `${Clw.act} · ${lookOf(BIOMES_AT(), W0.g, W0.heat).name.replace('the ', '')} · ${Season.id()} · ${String(fl(h)).padStart(2, '0')}:${String(fl(h % 1 * 60)).padStart(2, '0')} · ${{ love: 'loves the sun', mixed: 'mixed', goblin: 'goblin' }[Sun.mood()]}`; },
};
$('devkey').onclick = () => Dev.tap();
