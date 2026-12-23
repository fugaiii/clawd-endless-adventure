'use strict';
/* ui: the little Claude Code style status line. It spins, counts, and rolls up into the settings. */
const VERBS = `Wandering Wandered|Waddling Waddled|Moseying Moseyed|Snowballing Snowballed|Jingling Jingled|Mulling Mulled|Simmering Simmered|Frosting Frosted|Gingerbreading Gingerbreaded|Caroling Caroled|Tinseling Tinseled|Marshmallowing Marshmallowed|Hibernating Hibernated|Figgy-puddling Figgy-puddled|Nutcracking Nutcracked|Mittening Mittened|Bundling Bundled|Crunching Crunched|Flurrying Flurried|Wassailing Wassailed|Sleighing Sleighed|Snowshoeing Snowshoed|Peppermintifying Peppermintified|Cinnamoning Cinnamoned|Icicling Icicled|Twinkling Twinkled|Snuggling Snuggled|Defrosting Defrosted|Merrymaking Merrymade|Penguinating Penguinated|Reindeering Reindeered|Tobogganing Tobogganed|Drifting Drifted|Eggnogging Eggnogged|Scarfing Scarfed|Unwrapping Unwrapped|Wreathing Wreathed|Chestnut-roasting Chestnut-roasted|Shimmying Shimmied|Yuletiding Yuletided|Blizzarding Blizzarded|Pondering Pondered|Thawing Thawed|Elfing Elfed|Snowglobing Snowglobed`.split('|').map(s => s.split(' '));
const VERBS2 = `Wandering Wandered|Waddling Waddled|Moseying Moseyed|Blossoming Blossomed|Puddling Puddled|Drizzling Drizzled|Sprouting Sprouted|Photosynthesizing Photosynthesized|Pollinating Pollinated|Meandering Meandered|Frolicking Frolicked|Germinating Germinated|Budding Budded|Gardening Gardened|Bumblebeeing Bumblebeed|Daydreaming Daydreamed|Sunbathing Sunbathed|Tiptoeing Tiptoed|Cloudgazing Cloudgazed|Dandelioning Dandelioned|Cherry-picking Cherry-picked|Spring-cleaning Spring-cleaned|Ribbiting Ribbited|Butterflying Butterflied|Picnicking Picnicked|Strolling Strolled|Ambling Ambled|Pottering Pottered|Whistling Whistled|Birdwatching Birdwatched|Raindancing Raindanced|Composting Composted|Thawing Thawed|Pondering Pondered|Mulling Mulled|Simmering Simmered|Honeycombing Honeycombed|Tulipping Tulipped|Snailing Snailed|Reforesting Reforested`.split('|').map(s => s.split(' '));
const UNITS2 = [['petals', 13, 6], ['footsteps', 3.7, 2], ['blades of grass', 44, 2], ['bees', .7, 1], ['ladybugs', .4, 1], ['clovers', 5, 1], ['sprouts', 2.2, 1], ['pollen grains', 60, 2], ['puddles', .12, 1], ['birdsongs', .5, 1], ['daydreams', .2, 1], ['warm thoughts', 1.1, 1], ['butterflies', .6, 1], ['tadpoles', 1.4, 1], ['cozy points', 13, 1], ['snails overtaken', .05, 1]];
const UNITS = [['snowflakes', 21, 6], ['footsteps', 3.7, 2], ['jingles', 2.4, 1], ['gingerbread crumbs', 7, 1], ['mini marshmallows', 3, 1], ['pine needles', 34, 1], ['twinkles', 11, 1], ['candy canes', .6, 1], ['snowballs', .8, 1], ['cinnamon sticks', .5, 1], ['icicles', 1.3, 1], ['lost mittens', .18, 1], ['warm thoughts', 1.1, 1], ['chestnuts', .7, 1], ['tiny shivers', 1.8, 1], ['sleigh bells', 1.5, 1], ['crunchy steps', 3.7, 1], ['cozy points', 13, 1]];
// what the bar says while he's doing something specific: doing, done, unit, and either a rate per second or a function of the time
const CONTEXT = {
  nap: ['Napping', 'Napped', "z's", 1.1], inn: ['Napping indoors', 'Napped', "z's", 1.1], sleep: ['Sleeping', 'Slept', 'sheep', .35], sit: ['Taking five', 'Rested', 'cocoa sips', .22], zen: ['Meditating', 'Meditated', 'thoughts let go', .8], laptop: ['Vibe coding', 'Vibe coded', 'tokens', 88], camp: ['Toasting', 'Toasted', 'marshmallow', () => 1], skate: ['Gliding', 'Glided', 'twirls', .35], run: ['Zooming', 'Zoomed', 'zoomies', 1.4],
  hatblow: ['Chasing hat', 'Chased hat', 'panicked steps', 7], lost: ['Missing his hat', 'Was hatless', 'hat lost', () => 1], hatswap: ['Accessorizing', 'Accessorized', 'fits considered', 1.6], snowman: ['Constructing friend', 'Constructed friend', 'snowballs', t => t < 3 ? 1 : t < 5 ? 2 : 3], storm: ['Storming off', 'Stormed off', 'stomps', 5], gone: ['Sulking', 'Sulked', 'apologies received', () => 0], back: ['Reconsidering', 'Reconsidered', 'deep breaths', .7], slip: ['Recovering dignity', 'Recovered', 'witnesses', .3], treestar: ['Decorating', 'Decorated', 'sparkles', 14],
  shy: ['Acting natural', 'Acted natural', 'heartbeats', 2.6], groggy: ['Booting up', 'Booted up', 'brain cells', .4], study: ['Studying', 'Studied', 'footsteps', 3.7],
};
const BREAKS = [CONTEXT.nap, CONTEXT.inn, CONTEXT.sit, CONTEXT.zen, CONTEXT.sleep, CONTEXT.camp];
const TIPS = ['drink some water. yes, you', 'unclench your jaw :)', 'sit up straight, shrimp', 'commit your work before the cocoa kicks in', 'when Clawd takes a break, you take a break', 'poking Clawd is not a documented feature', 'click this bar for cozy settings', 'put the world name after a # in the link to come back here', 'do not rm -rf /winter', 'the snow is free as in freedom', 'yellow snow is deprecated', 'look out of a real window for 20 seconds', 'it is GNU/Snow, technically', 'nobody has ever finished this road', 'someone pink lives around here. somewhere', 'your brain needs a snack', 'press H to hide this bar, H again to bring it back', 'press P to pause, S for study mode', 'you are further along than you think'];
const ONE = { 'blades of grass': 'blade of grass', butterflies: 'butterfly', 'snails overtaken': 'snail overtaken', witness: 'witness', "z's": 'z', witnesses: 'witness', 'thoughts let go': 'thought let go', 'fits considered': 'fit considered' };   // the ones that don't just lose an s
const $ = id => document.getElementById(id);
const fmtN = n => n < 1000 ? String(fl(n)) : n < 1e6 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : (n / 1e6).toFixed(1) + 'm';
const fmtT = s => { s = fl(s); const h = fl(s / 3600), m = fl(s / 60) % 60; return h ? `${h}h ${m}m ${s % 60}s` : m ? `${m}m ${s % 60}s` : `${s}s`; };
const SPIN = ['...|.#.|...', '#.#|.#.|#.#', '.#.#.|#####|.###.|#####|.#.#.', '#.#.#|.###.|#####|.###.|#.#.#', '.#.|###|.#.', '..#..|#.#.#|.###.|#.#.#|..#..'];

const Cfg = { day: 2, snow: 0, wind: 0, luck: 1, music: 6, sfx: 6, bar: 0, study: 0, real: 0, btc: 1, season: 0, hemi: 0 };
const DAYS = [['stopped', 0], ['4 hours', 4], ['2 hours', 2], ['1 hour', 1], ['20 minutes', 1 / 3], ['5 minutes', 1 / 12]];
const SNOWS = [['auto', null], ['none', 0], ['light', .18], ['cozy', .48], ['heavy', .95], ['blizzard', 1.7]];
const WINDS = [['auto', null], ['calm', 0], ['breezy', .5], ['howling', 1.25]];
const LUCKS = [['calm', .5], ['normal', 1], ['lively', 2.2], ['chaos', 6]];
const SEASONS = ['auto', ...Season.list], HEMIS = ['auto', 'north', 'south'];
const BARS = ['always shown', 'fades when idle'];

const UI = {
  turn: null, done: 0, msg: null, tipT: 240, stats: { steps: 0, pokes: 0, storms: 0, zoomies: 0, clawdia: 0, breaks: 0 }, open: false, idle: 0, last: '',
  init() {
    try { Object.assign(Cfg, JSON.parse(localStorage.getItem('clawd-road') || '{}')); } catch (e) { }
    if (Cfg.day === 6) { Cfg.day = 2; Cfg.real = 1; }   // the old 'real clock' option became its own switch
    for (const [k, n] of [['study', 2], ['real', 2], ['btc', 3], ['season', SEASONS.length], ['hemi', 3], ['day', DAYS.length], ['snow', SNOWS.length], ['wind', WINDS.length], ['luck', LUCKS.length], ['bar', 2], ['music', 11], ['sfx', 11]]) if (!Number.isInteger(Cfg[k]) || Cfg[k] < 0 || Cfg[k] >= n) Cfg[k] = { day: 2, luck: 1, music: 6, sfx: 6, btc: 1 }[k] || 0;
    this.sp = $('spin').getContext('2d'); this.newTurn();
    $('bar').onclick = () => this.toggle();
    addEventListener('keydown', e => { if (e.repeat || (e.key !== 'Escape' && e.target.matches && e.target.matches('input[type=text]'))) return; if (e.key === 'Escape' && this.open) { this.toggle(false); $('bar').focus(); } else if (this.paused) { if (e.key === 'Escape' || e.key.toLowerCase() === 'p') { e.preventDefault(); this.pause(false); } } else if (!e.metaKey && !e.ctrlKey && !e.altKey) { const k = e.key.toLowerCase(); if (k === 'h' && !this.open) $('hud').classList.toggle('hide'); else if (k === 'p') this.pause(true); else if (k === 's') this.study(!Cfg.study); } });
    $('pause').onclick = () => this.pause(true); $('yes').onclick = () => this.pause(false); $('w-study').onclick = () => this.study(!Cfg.study); $('w-real').onclick = () => this.real(!Cfg.real); this.switches(); this.portrait(); this.auto();
    const step = (id, key, list, after) => { const g = $(id), show = () => { g.querySelector('output').textContent = Array.isArray(list[Cfg[key]]) ? list[Cfg[key]][0] : list[Cfg[key]]; }; const [a, b] = g.querySelectorAll('button'); const mv = d => { Cfg[key] = mod(Cfg[key] + d, list.length); show(); this.save(); after && after(); }; a.onclick = () => mv(-1); b.onclick = () => mv(1); show(); };
    step('s-season', 'season', SEASONS, () => this.season()); step('s-hemi', 'hemi', HEMIS, () => this.season());
    step('s-day', 'day', DAYS); step('s-wind', 'wind', WINDS); step('s-luck', 'luck', LUCKS); step('s-bar', 'bar', BARS);
    { const [a, b] = $('s-btc').querySelectorAll('button'), mv = d => { Cfg.btc = mod(Cfg.btc + d, 3); this.save(); this.btc(); clearTimeout(this.bt); if (Cfg.btc === 2) this.bt = setTimeout(() => this.goLive(), Btc.paid ? 1000 : 200); }; a.onclick = () => mv(-1); b.onclick = () => mv(1); this.btc(); }   // (waits a moment, so clicking past 'live' costs nothing)
    for (const k of ['music', 'sfx']) { const r = $('r-' + k); r.value = Cfg[k]; r.oninput = () => { Cfg[k] = +r.value; Snd[k] = Cfg[k]; Snd.unlock(); Snd.levels(); this.save(); this.fill(r); this.track(); }; this.fill(r); Snd[k] = Cfg[k]; }
    // a finger that scrolls the panel may start on a slider: put it back as it was
    for (const r of document.querySelectorAll('input[type=range]')) { let v; r.addEventListener('pointerdown', () => { v = r.value; }, true); r.addEventListener('pointercancel', () => { r.value = v; r.oninput(); }); }
    const rt = $('r-time'); rt.oninput = () => { if (Cfg.real) return; W0.hour = +rt.value; this.fill(rt); };
    $('skip').onclick = () => { Snd.unlock(); Snd.next(); };
    $('new').onclick = () => { history.replaceState(null, '', ' '); loadWorld(randomName()); };
    $('f-world').onsubmit = e => { e.preventDefault(); const n = cleanName($('world').value); if (n) { if (location.hash) history.replaceState(null, '', ' '); loadWorld(n); } else { $('world').value = W0.world.name; this.note('a name needs letters or numbers'); } $('world').blur(); };
    $('keep').onclick = async () => { const n = W0.world.name; location.hash = n; let ok = false; try { await navigator.clipboard.writeText(n); ok = true; } catch (e) { } this.note(ok ? 'copied. type it here to come back' : 'write it down: ' + n); };
    $('full').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => this.note('full screen is blocked here')); } catch (e) { this.note('full screen is blocked here'); } };
    $('hat').onclick = () => { if (Clw.act === 'walk' && !Clw.appt) Clw.start('hatswap'); else this.note('he is busy. ask again in a sec'); };
  },
  // a new season has its own places, so it's a new world. nobody jumps: it lies further up this road, and he walks into it
  season() {
    this.auto(); clearTimeout(this.sq); this.sq = setTimeout(() => {
      const s = Season.now(), w = W0.world, last = w.segs[w.segs.length - 1]; if (last.g === s.g) return this.note(`it is ${s.id} here already`);
      const far = w.segs.find(q => q.x1 > W0.cam + F.W), back = far && far.g === s.g; history.replaceState(null, '', ' '); w.bend(W0.cam + F.W + (Cfg.study ? 200 : 120), { name: randomName(s.id), sea: s }); if (Train.line && Train.line.b > W0.cam) Train.line.b = Math.min(Train.line.b, w.segs[w.segs.length - 1].x0 + 520); $('world').value = w.name; this.note(back ? `ok, back to ${s.id}` : `${s.id} is just up the road. give him a minute`);
    }, 900);
  },
  auto() { const s = Season.now(); $('season-hint').textContent = Cfg.season ? '' : `today: ${s.g > .02 && s.g < .98 ? 'the snow is melting' : s.id}`; $('row-hemi').hidden = !!Cfg.season; },
  weather() { const sp = isSpring(); if (sp === this.rainy) return; this.rainy = sp; $('l-snow').textContent = sp ? 'Rain' : 'Snowfall'; const g = $('s-snow'), L = sp ? RAINS : SNOWS, show = () => { g.querySelector('output').textContent = L[Cfg.snow][0]; }, [a, b] = g.querySelectorAll('button'), mv = d => { Cfg.snow = mod(Cfg.snow + d, L.length); show(); this.save(); }; a.onclick = () => mv(-1); b.onclick = () => mv(1); show(); },   // the same setting, whatever falls from the sky
  btc() { $('s-btc').querySelector('output').textContent = Cfg.btc === 0 ? 'off' : Cfg.btc === 1 ? `${Btc.round()}, ${Btc.day()}` : Btc.busy ? 'live, asking…' : 'live, ' + Btc.round(); },
  async goLive() {
    if (Cfg.btc !== 2) return; if (Btc.due(1) && Btc.paid) this.note('asking Claude to look it up. uses a tiny bit of your plan'); const p = Btc.live(1); this.btc(); const ok = await p;
    if (Cfg.btc === 2) { if (!ok) { Cfg.btc = 1; this.save(); } this.note(ok ? 'the next bitcoin sign will say ' + Btc.round() : 'could not look it up. keeping ' + Btc.round()); } this.btc();
  },
  switches() { $('w-study').setAttribute('aria-checked', !!Cfg.study); $('w-real').setAttribute('aria-checked', !!Cfg.real); for (const id of ['row-time', 'row-day']) { $(id).classList.toggle('off', !!Cfg.real); $(id).querySelectorAll('input,button').forEach(e => { e.disabled = !!Cfg.real; }); } $('hud').classList.toggle('study', !!Cfg.study); if (Cfg.study) $('tip').classList.remove('on'); },
  study(v) { Cfg.study = v ? 1 : 0; this.save(); this.switches(); this.tipT = 120; if (v) { Clw.settle(); Dir.chat = null; Bubbles.list = []; W0.timers = []; for (const a of W0.actors) if (a.talking) { a.think = null; a.vx = 0; } } this.flash(v ? 'Study mode on' : 'Study mode off', 2); },
  real(v) { Cfg.real = v ? 1 : 0; this.save(); this.switches(); if (v) { const n = Clock.look(); this.note(n.asleep ? 'it is ' + Clock.text() + '. he should be in bed. so should you' : 'synced. it is ' + Clock.text()); } },
  pause(v) { if (!!this.paused === v) return; this.paused = v; if (v && this.open) this.toggle(false); $('pz').hidden = !v; $('hud').inert = v; Snd.hold(v); if (v) $('yes').focus(); else { $('pause').focus({ preventScroll: true }); $('pause').blur(); } },
  portrait() { const c = $('pzc'), x = c.getContext('2d'), f = newCv(), i = clawd(f, { eyes: 'normal', ra: 'side' }); drawHat(f, i, 'knit'); item(f, 'mug', 57, 59); steam(f, 59, 57, .4); const im = new ImageData(96, 80), o = new Uint32Array(im.data.buffer); for (let k = 0; k < o.length; k++) o[k] = f.px[k] ? f.px[k] | 0xff000000 : 0; x.putImageData(im, -31, -38); },
  fill(r) { r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); },
  save() { try { localStorage.setItem('clawd-road', JSON.stringify(Cfg)); } catch (e) { } },
  note(s) { $('note').textContent = s; $('foot').classList.add('on'); clearTimeout(this.nt); this.nt = setTimeout(() => { $('note').textContent = ''; $('foot').classList.remove('on'); }, 6000); },
  toggle(v = !this.open) { this.open = v; if (v && $('tip').classList.contains('on')) { $('tip').classList.remove('on'); this.tipT = R0.f(420, 900); } $('hud').classList.toggle('open', v); $('bar').setAttribute('aria-expanded', v); $('panel').inert = !v; if (v) { $('world').value = W0.world.name; this.stat(); this.track(); } },
  track() { $('track').textContent = !Cfg.music ? 'off' : Snd.title ? Snd.title : 'needs a click'; },
  stat() { const s = this.stats, L = [`${s.steps.toLocaleString('en')} steps`, `${s.breaks} break${s.breaks === 1 ? '' : 's'}`, `${s.pokes} poke${s.pokes === 1 ? '' : 's'}`]; if (s.storms) L.push(`stormed off ${s.storms}x`); if (s.clawdia) L.push(`${s.clawdia} pink sighting${s.clawdia > 1 ? 's' : ''}`); $('stats').textContent = L.join(' · '); },
  count(k) { this.stats[k] = (this.stats[k] || 0) + 1; }, step() { this.stats.steps += 2; },
  flash(s, d) { this.msg = { s, t: d }; },
  newTurn(c) { if (c === CONTEXT.sleep) { const { bed, wake } = Clock.look().next, t = Math.max(0, (Clock.now() - bed) / 1000); this.turn = { max: (wake - bed) / 1000, v: c, u: c[2], r: c[3], n: t * c[3], shown: t * c[3], t, dur: 1e9, ctx: c }; this.done = 0; return; } const sp = isSpring(), U = sp ? [...UNITS2, ...(W0.rain > .2 ? [['raindrops', 26, 9]] : [])] : UNITS, v = c || R0.pick(sp ? VERBS2 : VERBS), u = c ? [c[2], c[3]] : U[+R0.w(Object.fromEntries(U.map((q, i) => [i, q[2]])))]; this.turn = { v, u: u[0], r: u[1], n: 0, shown: 0, t: 0, dur: c ? 1e9 : R0.f(45, 150), ctx: c || null }; this.done = 0; },
  tick(dt) { // dt is real time, so the counters keep going while you study in another tab
    let T = this.turn, want = CONTEXT[Clw.act] || null; if (Clw.a.night) Clw.a.slept = 1; if (Clw.a.slept) want = CONTEXT.sleep;   // still 'sleeping' until he's really up
    else if (Clw.act === 'walk') want = Cfg.study ? null : Clw.mode === 'shy' ? CONTEXT.shy : Clw.lost ? CONTEXT.lost : Clock.groggy() > .1 ? CONTEXT.groggy : null; if (Cfg.study) want = CONTEXT.study;
    if (this.done > 0) { this.done -= dt; if (this.done <= 0) this.newTurn(want); T = this.turn; }
    else if (T.ctx !== want) { if (T.ctx && !['storm', 'gone'].includes(Clw.act)) { this.done = 3; if (BREAKS.includes(T.ctx)) this.stats.breaks++; } else { this.newTurn(want); T = this.turn; } }
    else { T.t = Math.min(T.t + dt, T.max || 1e12); if (typeof T.r === 'function') T.n = T.r(T.t); else if (R0.ok(Math.min(1, dt * 3))) { T.n += T.r * R0.f(.1, .62) * Math.max(1, dt * 3); } if (T.t > T.dur) this.done = 3.2; }
    if (this.msg) { this.msg.t -= dt; if (this.msg.t < 0) this.msg = null; }
    T.shown = typeof T.r === 'function' ? T.n : T.shown + (T.n - T.shown) * Math.min(1, dt * 5);
    if (!Cfg.study) this.tipT -= dt; if (this.tipT < 0 && !this.open && (innerHeight > 480 || $('tip').classList.contains('on'))) { const on = $('tip').classList.toggle('on'); if (on) { const touch = matchMedia('(hover: none)').matches; let i; do i = R0.i(0, TIPS.length - 1); while (i === this.lastTip || (touch && TIPS[i].startsWith('press '))); this.lastTip = i; $('tiptext').textContent = 'Tip: ' + TIPS[i]; this.tipT = 11; } else this.tipT = R0.f(420, 900); }
    this.idle += dt; $('hud').classList.toggle('idle', Cfg.bar === 1 && this.idle > 6 && !this.open);
    // the bar never changes size: on small screens the verb and the numbers get a line each, and long numbers get shorter instead of wrapping
    const small = innerWidth <= 900, done = this.done > 0 && !this.msg, time = fmtT(T.t), n = fmtN(T.shown), u = n === '1' ? ONE[T.u] || T.u.replace(/s$/, '') : T.u, m = this.msg ? this.msg.s.split('|') : null, music = (!Snd.ctx || Snd.ctx.state !== 'running') && Cfg.music ? (small ? 'tap' : 'click') + ' for music' : '';
    const verb = m ? (small ? m[0] : m.join(' ')) : done ? (small ? T.v[1] : `${T.v[1]} for ${time}`) : T.v[0] + '…';
    const room = small ? fl(($('txt').clientWidth || 250) / 8.95) : fl((innerWidth - 193) / 14) - verb.length, fits = a => a.find(q => q.length <= room) || a[a.length - 1];
    const rest = m ? (small ? m[1] || '' : '') : done ? (small ? fits([`for ${time} · ${n} ${u}`, `for ${time}`]) : '') : fits([...(music ? [`(${time} · ↓ ${n} ${u} · ${music})`, `(${time} · ${music})`] : []), `(${time} · ↓ ${n} ${u})`, `(${time.split(' ')[0]} · ↓ ${n} ${u})`, `(↓ ${n} ${u})`, `(${time})`]);
    const key = verb + rest; if (key !== this.last) { this.last = key; if ($('verb').textContent !== verb) $('verb').textContent = verb; $('rest').textContent = rest; $('verb').classList.toggle('still', done); this.steady(small, !!music); }
    if (this.open) { this.weather(); const r = $('r-time'); if (document.activeElement !== r || DAYS[Cfg.day][1] || Cfg.real) { r.value = W0.hour; this.fill(r); } r.setAttribute('aria-valuetext', $('clock').textContent); const h = fl(W0.hour), m = fl(W0.hour % 1 * 60); $('clock').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; { const s = W0.world.seg(Clw.wx); $('where').textContent = lookOf(s.b, s.g).name; } this.stat(); }
    this.spin();
  },
  steady(small, music) { // wide screens: it may grow for a long line, but it doesn't shrink back and forth
    const h = $('hud'); if (small || music !== this.im || innerWidth !== this.iw) { h.style.minWidth = ''; this.iw = innerWidth; this.im = music; if (small) return; } const w = h.offsetWidth; if (w > 680 && w > parseFloat(h.style.minWidth || 0)) h.style.minWidth = Math.min(680 + Math.ceil((w - 680) / 126) * 126, innerWidth - 40) + 'px'; },
  spin() { const k = this.done > 0 ? 5 : [0, 1, 2, 3, 5, 3, 2, 1][fl(performance.now() / 125) % 8]; if (k === this.sk) return; this.sk = k; const c = this.sp, a = SPIN[k].split('|'); c.clearRect(0, 0, 7, 7); c.fillStyle = this.done > 0 ? '#9a958c' : '#d97757'; const o = (7 - a.length) >> 1; a.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') c.fillRect(o + i, o + j, 1, 1); }); },
};
