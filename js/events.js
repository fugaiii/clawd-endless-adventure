'use strict';
/* events: who shows up, when, and what they say.
   Dialogue lines starting with > are Clawd's. '!run' etc. make him do something. */
const TALK = [
  // ---- the penguin community
  { w: 'penguin', L: ['I use Arch, btw.', '>nobody asked.', '...btw.'] },
  { w: 'penguin', L: ['did i mention...', '>yes. Arch. you did.', 'oh. ok. (it is Arch.)'] },
  { w: 'penguin', L: ['i spent 6 hours configuring my igloo.', '>does it have heating?', 'no. it has a tiling layout.'] },
  { w: 'penguin', L: ['make me a cocoa!', '>what? make it yourself.', 'sudo make me a cocoa!', '>...ok.'] },
  { w: 'penguin', L: ['have you tried turning winter off and on again?', '>every year, actually.'] },
  { w: 'penguin', L: ['how do i exit vim?', '>nobody knows. keep walking.'] },
  { w: 'penguin', L: ['it is not cold. my hands are just read-only.'] },
  { w: 'penguin', L: ['updated my system this morning.', '>and...?', 'i live outside now.'] },
  { w: 'penguin', L: ['this road has no systemd!', '>is that good?', 'i will explain. do you have 4 hours?', '!run'] },
  { w: 'penguin', L: ['snow is just rain with a custom kernel.', '>...go on.'] },
  { w: 'penguin', L: ['i compiled my own snow.', '>how long did it take?', 'it is still going.'] },
  // ---- two regulars
  { w: 'linus', L: ['Talk is cheap. Show me the code.', '>i am literally on a walk.'] },
  { w: 'linus', L: ['WE DO NOT BREAK USERSPACE!', '>it was ONE snowball...'] },
  { w: 'linus', L: ['i reviewed your footprints.', '>and...?', 'NAK.'] },
  { w: 'linus', L: ['started a little hobby. just for fun.', '>how is it going?', 'it runs the planet now.'] },
  { w: 'rms', L: ["it's GNU/Snow, actually.", '>...', '>is the snow free?', 'as in freedom!'] },
  { w: 'rms', L: ['is that hat proprietary?', '>it is knitted.', '...acceptable.'] },
  { w: 'rms', L: ['this road respects your freedom!', '>it only goes one way.', '...i will file a complaint.'] },
  { w: 'gnu', follow: 1, L: ["I'd just like to interject for a moment.", "What you're refering to as snow,", 'is in fact, GNU/Snow,', "or as I've recently taken to calling it, GNU plus Snow.", '>oh no.', 'Snow is not a winter unto itself...', '!run', 'WAIT! I HAVE FOUR MORE PARAGRAPHS!'] },
  { w: 'gnu', L: ['moo.', '>free as in moo?', 'moo.'] },
  // ---- townsfolk
  { w: 'villager', L: ['the town is the other way, friend.', ">You're absolutely right!", '(he kept walking.)'] },
  { w: 'villager', L: ['where are you headed?', '>yes.'] },
  { w: 'villager', L: ['are you a crab?', ">it's complicated..."] },
  { w: 'villager', L: ['nice hat!', '>thx! zero dependencies.'], hat: 1 },
  { w: 'villager', L: ["aren't you cold?", '>i run at 90 degrees.'] },
  { w: 'villager', L: ['how long is this road?', '>depends. how is your context window?'] },
  { w: 'villager', L: ['any new year plans?', '>while(true) { walk(); }'] },
  { w: 'villager', L: ["it's nice to see you out of the terminal!", '>i can see the terminal from here...'] },
  { w: 'villager', L: ['happy holidays, little guy!', '>happy holidays, tall guy!'] },
  { w: 'villager', L: ['you dropped this!', '>that is snow.', 'you dropped a LOT of it...'] },
  { w: 'villager', L: ['did you see the weather?', '>i am in it.'] },
  { w: 'villager', L: ['i forgot my password again...', '>is it hunter2?', '...how?'] },
  { w: 'villager', L: ['do you ever get lonely out here?', '>nah. someone is watching me study.'] },
  { w: 'villager', L: ['my son says you write code?', '>i also delete it.'] },
  { w: 'kid', L: ['mom, look! a brick!', '>...', '>a WARM brick.'] },
  { w: 'kid', L: ['can you center a div?', '!run', 'come baaack!'] },
  { w: 'kid', L: ['are you santa?', '>i also run overnight jobs.'] },
  { w: 'kid', L: ['why do you have no mouth?', '>why do YOU have one?'] },
  { w: 'kid', L: ['race you!', '!run', 'no fair! you have four legs!'] },
  { w: 'kid', L: ['is it true you know everything?', '>i know this is snow.', 'WOAH!'] },
  { w: 'kid', L: ['six sevennn!', '>please go home.'] },
  // ---- animals with opinions
  { w: 'snowman', L: ['psst... what month is it?', '>december.', 'oh, thank god.'] },
  { w: 'snowman', L: ["i'm basically just water with confidence."] },
  { w: 'snowman', L: ['do you smell carrots?', '>do you even smell?', '...do i?'] },
  { w: 'snowman', L: ['i have a memory leak...', '>that is called spring.', 'WHAT is spring?'] },
  { w: 'fox', L: ['what does the me say?', '>please do not.'] },
  { w: 'fox', L: ['heard you got an extended context!', '>i forgot why i came here...'] },
  { w: 'bunny', L: ['there are 10 of us.', '>that is a lot!', 'in binary. give it a week.'] },
  { w: 'cat', L: ['meow.', '>meow?', 'your accent is terrible.'] },
  { w: 'cat', L: ['i sat on the keyboard.', '>and...?', 'it is in production now.'] },
  { w: 'duck', L: ['quack.', '>so the loop starts at one, and then...', '>OH! off by one. thank you!', 'quack.'] },
  { w: 'duck', L: ['have you tried explaining it to me?', '>you are rubber.', 'and yet i solved it.'] },
  { w: 'owl', L: ['who?', '>me.', 'whom*'] },
  { w: 'owl', L: ['it is late. go to bed!', '>you go to bed!', 'i am NOCTURNAL.'], n: 1 },
  { w: 'goat', L: ['i ate your git history.', '>all of it??', 'it was mostly "fix".'] },
  { w: 'deer', L: ['the headlights thing is a stereotype.', '>ok... sorry.'] },
  { w: 'yeti', L: ['shhh... i do not exist.', '>you are in the docs.', 'they are OUTDATED.'] },
  { w: 'santa', L: ['you are on the list!', '>linked or array?', '...ho ho no.'] },
  { w: 'santa', L: ['ho ho ho!', '>that is three h and three o.', 'and what did YOU get done this year?'] },
  { w: 'crab', L: ['have you considered rewriting this road in rust?', '>it is made of snow.', 'memory-safe snow.'] },
  { w: 'crab', L: ['are you a crab too?', ">it's complicated...", 'it always is.'] },
  { w: 'dog', L: ['woof.', '>woof.', 'finally. someone who gets it.'] },
  { w: 'dog', L: ['are you a good boy?', '>i am a helpful assistant.', 'so... yes.'] },
  { w: 'moose', L: ['nice weather.', '>are those antlers or a router?', 'yes.'] },
  { w: 'moose', L: ['i am just a horse with wifi.', '>what is the password?', 'moose.'] },
  { w: 'sheep', L: ['are you asleep yet?', '>no.', 'ok. starting over.'] },
  { w: 'raccoon', L: ['is anyone using this trash?', '>that is my code.', '...so, no?'] },
  { w: 'wolf', L: ['awoo.', '>awoo?', 'sorry. wrong channel.'], n: 1 },
  { w: 'otter', L: ['i have a favourite rock.', '>can i see it?', 'no.'] },
  { w: 'seal', L: ['approved.', '>what did you approve?', 'everything. i am the seal.'] },
  { w: 'capywalk', L: ['...', '>...', 'good talk.'] },
  // ---- the bamboo valley
  { w: 'panda', b: 'bamboo', L: ['i am a red panda!', '>hey! we match!', 'i have a tail.', '>...show-off.'] },
  { w: 'panda', b: 'bamboo', L: ['firefox is named after me, you know.', '>really? how is the memory usage?', '...rude.'] },
  { w: 'panda', b: 'bamboo', L: ['what do you eat?', '>tokens. you?', 'bamboo. also bamboo.'] },
  { w: 'monkey', b: 'bamboo', L: ['the water is 40 degrees.', '>can i come in?', 'do you have a tiny towel?', '>...no.'] },
  { w: 'monkey', b: 'bamboo', L: ['there are infinite of us. with typewriters.', '>how is it going?', 'we shipped hamlet on tuesday.'] },
  { w: 'villager', b: 'bamboo', L: ['tea?', '>do you have cocoa?', 'i will pretend i did not hear that.'] },
  // ---- only when he slept badly
  { w: 'villager', g: 1, L: ['good morning!', '>is it?'] },
  { w: 'cat', g: 1, L: ['you look terrible.', '>i got 5 hours...', 'i got 19.'] },
];
const HEIGHT = { penguin: 14, linus: 24, rms: 24, gnu: 14, villager: 24, kid: 20, snowman: 30, fox: 9, bunny: 10, cat: 8, duck: 6, owl: 9, goat: 11, deer: 14, yeti: 23, santa: 24, panda: 9, monkey: 12, doe: 11, fawn: 10, moose: 19, wolf: 14, otter: 5, seal: 10, raccoon: 9, dog: 9, sheep: 10, blacksheep: 10, capywalk: 11, mouse: 5, crab: 9, snowfox: 9 };
const PITCH = { penguin: 1.05, kid: 1.5, gnu: .5, rms: .7, linus: .85, villager: .8, snowman: .95, fox: 1.2, bunny: 1.7, cat: 1.4, duck: 1.3, owl: .75, goat: .9, deer: 1, yeti: .4, santa: .6, panda: 1.35, monkey: 1.1, moose: .45, wolf: .7, otter: 1.4, seal: .9, raccoon: 1.2, dog: 1.15, sheep: .95, capywalk: .55, crab: 1.45 };

// runs f after `sec` seconds of world time. pausing pauses it, a new world forgets it
const later = (sec, f) => { W0.timers.push([W0.t + sec, f]); };
function groundShadow(x, y, w) { for (let j = 0; j < 2; j++) { const h = w * (j ? .36 : .5), yy = y + j; if (yy < 0 || yy >= F.H) continue; for (let i = Math.ceil(-h); i < h; i++) { const xx = x + i; if (xx < 0 || xx >= F.W) continue; const q = yy * F.W + xx; F.col[q] = mixc(F.col[q] | 0xff000000, '#5f74ac', .38); } } }
function critter(kind, o = {}) { // generic walker/hopper
  let fr2 = kind === 'villager' || kind === 'kid' ? villager(R0, { kid: kind === 'kid' }) : FOLK[kind] ? FOLK[kind]() : kind === 'santa' ? villager(R0, { hair: '#ffffff', beard: 1, hat: 1, hatC: '#d64040', coat: '#d64040', skin: '#f2c9a4' }) : kind === 'snowman' ? [snowman(R0, W0.st).s] : CR[kind];
  const a = {
    kind, x: W0.cam + F.W + 24, by: 6, z: 4, vx: 0, t: R0.f(0, 3), hopT: 0, face: -1, rate: 6, pitch: PITCH[kind], h: HEIGHT[kind] || 10, ...o,
    step(dt) { this.t += dt; this.x += this.vx * dt; if (this.vx) this.face = Math.sign(this.vx); this.think && this.think(dt); if ((this.x - W0.cam < -60 && this.vx <= W0.speed) || (this.vx > 0 && this.x - W0.cam > F.W + 60)) this.dead = 1; },
    head() { return [this.x - W0.cam, F.GY + this.by - this.h + (this.yy || 0)]; },
    draw(q, x, y) { const hop = this.hop || 0, mv = Math.abs(this.vx) > 1, p = mod(this.t * (hop || 1) * .5, 1); this.yy = hop && mv ? -rnd(Math.abs(Math.sin(Math.PI * p)) * (this.leap || (kind === 'bunny' ? 6 : 4))) : 0; const n = fr2.length, s = this.pose && !mv ? CR[this.pose][0] : fr2[mv ? (hop ? (p > .15 && p < .8 ? 1 : 0) % n : fl(this.t * this.rate) % n) : 0]; if (kind !== 'yeti') groundShadow(x, y, s.w * .72 + (this.yy || 0)); const flip = kind === 'penguin' || kind === 'snowman' || kind === 'yeti' || kind === 'monkey' ? 0 : this.face < 0 ? 1 : 0; if (this.kind === 'duck') F.rect(x - 4, y - 0, 9, 3, '#7a4a30', 1); F.blit(s, x, y + this.yy, 1, kind === 'yeti' ? { maxY: F.GY + 1 } : { flip }); if (this.kind === 'linus') F.blit(CR.penguin[0], x + 13, y + 1, 1); if (this.puff) this.puff(x, y); },
  }; W0.actors.push(a); return a;
}
// a conversation while Clawd strolls past
function converse(d) {
  const still = ['snowman', 'owl', 'monkey', 'duck', 'yeti', 'cat', 'goat', 'deer', 'moose', 'sheep', 'raccoon', 'wolf', 'otter', 'seal', 'capywalk', 'crab', 'dog'].includes(d.w), a = critter(d.w, { by: still ? 5 : 6, z: 3.4, face: -1, vx: 0 }); a.talking = 1; let i = 0, wait = .2, begun = 0; Dir.chat = a;
  if (d.w === 'yeti') { a.by = 2; a.z = 1; } if (still) tidy(a);
  a.think = dt => {
    const sx = a.x - W0.cam; if (!begun) { if (sx < Math.min(F.W - 26, Clw.x + 118) && Clw.act === 'walk') { begun = 1; if (!still) a.vx = d.follow ? 13.5 : 6.5; } else if (!still && sx < F.W + 10) a.vx = 0; return; }
    if (d.follow && i >= d.L.length - 1) a.vx = 16; wait -= dt; if (wait > 0) return;
    if (i >= d.L.length) { if (!still) a.vx = 0; Dir.chat = null; if (!d.done) { d.done = 1; a.face = d.follow ? 1 : -1; } return; }
    let l = d.L[i++]; if (l === '@') { a.give && a.give(); wait = .5; return; } if (l[0] === '!') { if (Clw.act === 'walk') Clw.start(l.slice(1), { scared: 1, dur: d.follow ? 7 : 4 }); wait = .4; return; }
    if (l[0] === '>') { if (!Clw.hidden) wait = Bubbles.say(Clw, l.slice(1)) * .8; } else wait = Bubbles.say(a, l) * .86;
  };
  return a;
}
// animals with something better to do. they stay in front of the trees (z 2.7, props are 2), so nobody misses them
const animal = (kind, o) => { const a = critter(kind, { by: 4, z: 2.7, ...o }); while (W0.speed > 1 && markNear(a.x, 62)) a.x += 30;   // (not in the hot spring, please)
  tidy(a); return a; };
const tidy = a => { a.x = spot(a.x, 14); Scene.each('main', 240, 1, L => { for (const q of L) if (q.z === 2 && Math.abs(q.x - a.x) < 14 + q.s.w / 2) q.hide = 1; }); };
const free = () => Clw.act === 'walk' && !Clw.appt && !Cfg.study;
// little ones run a bit, stop, look around, run again
function scamper(a, v, run, rest) { let q = R0.f(.4, 1) * run, go = 1; a.vx = v; a.think = dt => { q -= dt; if (q < 0) { go = !go; q = R0.f(.7, 1.3) * (go ? run : rest); a.vx = go ? v : 0; } }; return a; }
// deer graze until he's close, then look up. the shy ones jump off, stop to look back, and only then really leave
function graze(kind, i) {
  const a = animal(kind, { x: W0.cam + F.W + 24 + i * 23, by: 3 + i % 3, z: 2.7 + (i % 3) * .1, face: R0.ok(.7) ? -1 : 1, rate: 5 }), shy = R0.ok(.5), at = R0.f(20, 32), g = CR[kind + 'Graze'] ? kind + 'Graze' : null, spot = F.W * R0.f(.66, .8) + i * 20; let st = 'eat', q = 0, up = 0;
  a.think = dt => {
    const d = a.x - Clw.wx, asleep = W0.speed < 1; q -= dt;
    if (st === 'eat') { // while he's asleep the road stands still, so they have to walk in themselves
      a.vx = asleep && a.x - W0.cam > spot ? -11 : 0; up -= dt; if (up < -5) up = R0.f(1, 2.4); a.pose = up > 0 ? null : g;
      if (asleep) { if (!a.vx && (a.stay = (a.stay || R0.f(14, 24)) - dt) < 0) { st = 'leave'; } } else if (d < 70 && d > -10) { st = 'look'; a.pose = null; a.face = -1; }
    } else if (st === 'look') { a.face = d > 0 ? -1 : 1; if (shy && d < at && d > 0) { st = 'jump'; q = R0.f(1, 1.4); } else if (d < -26) { st = 'eat'; } }
    else if (st === 'jump') { a.hop = 3; a.leap = 7; a.vx = 46; if (q < 0) { a.vx = 0; a.face = -1; st = 'back'; } }
    else if (st === 'back') { if (d < 26 || asleep) st = 'leave'; } else { a.pose = null; a.hop = asleep ? 0 : 3; a.leap = 7; a.vx = asleep ? 13 : 52; }
  }; return a;
}
// things he stops for: spawn a prop up ahead and book an appointment
function ahead(kind, by = 7, off = 34, z = 4, room = 0) { const o = W0.world.make(kind, R0, fl(W0.cam + F.W + off)); if (off > 0) o.x = spot(o.x, Math.max(room, o.s.w / 2 + 4)); o.by = by; o.z = z; o.mine = 1; clearSpot(o.x, o.s.w / 2 + 4); W0.extras.push(o); return o; }
const book = (x, go) => { Clw.appt = { x, go }; Clw.mode = null; };
const roomy = o => { let ok = !o.hide; Scene.each('main', 240, 1, L => { for (const q of L) if (q !== o && !q.hide && q.z >= o.z && Math.abs(q.x - o.x) < 15 + q.s.w / 2 && q.kind !== 'strings') ok = false; }); return ok && !W0.extras.some(q => q !== o && Math.abs(q.x - o.x) < 34 + q.s.w / 2); };
const near = (kinds, a = 40, b = 400) => { let best = null; Scene.each('main', 240, 1, L => { for (const o of L) if (!o.hide && kinds.includes(o.kind) && o.x > Clw.wx + a && o.x < Clw.wx + b && (!best || o.x < best.x)) best = o; }); return best; };

// where a tired Clawd belongs: logs in the woods, benches near people. add a line here for new biomes
const SEAT = { village: ['bench'], market: ['bench'], lake: ['bench'], pass: ['bench'], forest: ['log'], birch: ['log', 'bench'], crystal: ['log'], bamboo: ['bench'] };
const WILD = ['forest', 'birch', 'pass', 'crystal'];   // campfire country
const seatAhead = b => { const k = SEAT[BIOMES_AT()] || ['bench'], o = near(k, 60, b); return o && roomy(o) ? o : ahead(R0.pick(k)); };
const clearSpot = (x, w, all) => Scene.each('main', 240, 1, L => { for (const o of L) if ((all || o.z >= 1) && Math.abs(o.x - x) < w + o.s.w / 2 && (all || o.kind !== 'lamp')) o.hide = 1; });
const climbs = o => o.kind === 'log' && R0.ok(.14) ? 'climb' : 'jump';
// the first x from here on where clearing a spot (w to each side) wouldn't make something vanish that's already on screen
const spot = (x, w, all) => { for (let k = 0; k < 9; k++) { let to = x; Scene.each('main', 240, 1, L => { for (const o of L) if (!o.hide && (all || (o.z >= 1 && o.kind !== 'lamp')) && Math.abs(o.x - x) < w + o.s.w / 2 && o.x - o.s.w / 2 < W0.cam + F.W + 1) to = Math.max(to, Math.ceil(o.x + o.s.w / 2 + w)); }); if (to === x) break; x = to; } return x; };
const markNear = (x, d) => W0.world.segs.some(q => Math.abs(q.mx - x) < d);

const EV = {
  // ---------------- small: something's always going on
  hum() { Clw.setMode('hum', R0.f(9, 16)); }, content() { Clw.setMode('happy', R0.f(5, 9)); }, gaze() { Clw.setMode('look', R0.f(7, 12)); },
  cocoa() { Clw.setMode('cocoa', R0.f(16, 28)); }, flake() { Clw.start('flake'); }, look() { Clw.start('look'); }, sneeze() { Clw.start('sneeze'); }, yawn() { Clw.start('yawn'); },
  shiver() { Clw.start('shiver'); }, skip() { Clw.start('skip'); }, wave() { Clw.start('wave'); },
  squirrel() { const front = R0.ok(.5); scamper(critter('squirrel', { hop: 5, by: front ? 12 : 4, z: front ? 6 : 4 }), -34, .9, 1); }, bunnies() { const n = R0.i(2, 4); for (let i = 0; i < n; i++) scamper(critter('bunny', { x: W0.cam + F.W + 20 + i * 16, hop: 3.4 + i * .2, by: 11 + i % 2 * 2, z: 6 }), -R0.f(26, 34), 1.2, .8); },
  fox(kind = 'fox') { const on = R0.ok(.5); critter(kind, on ? { x: W0.cam - 24, vx: 34, by: 4, z: 3.6 } : { vx: -26, by: 4, z: 3.6 }); }, snowfox() { EV.fox('snowfox'); },   // overtaking him, or coming the other way
  deer() { R0.pick([['deer'], ['doe'], ['deer', 'doe'], ['doe', 'fawn'], ['doe', 'doe'], ['deer', 'doe', 'fawn']]).forEach(graze); },
  moose() { const a = animal('moose', { vx: -3, by: 3, rate: 1.6 }); let s = 0; a.think = () => { const d = a.x - Clw.wx; if (d < 52 && !s) { s = 1; if (free()) { Clw.setMode('look', 6); if (R0.ok(.4)) later(1.4, () => free() && Bubbles.say(Clw, R0.pick(['big.', 'that is a lot of horse.', 'nice antlers, sir.', 'full bars out here.']))); } } }; },
  wolf() { // sits there and sings to the moon
    const a = animal('wolf', { face: R0.ok(.5) ? 1 : -1 }); let q = R0.f(.5, 2), n = 0, come = W0.speed < 1, go = 0;   // (asleep: the road stands still, so it walks in and out)
    a.think = dt => {
      if (come) { a.vx = -12; if (a.x - W0.cam < F.W * .74) { come = 0; a.vx = 0; } return; } if (go) { a.vx = 14; return; }
      q -= dt; if (q > 0) return; if (!a.pose) { a.pose = 'wolfHowl'; q = 2.4; return; }
      a.pose = null; q = R0.f(2.4, 4.5); n++; if (n === 2 && Math.abs(a.x - Clw.wx) < 80 && free() && R0.ok(.5)) Bubbles.say(Clw, 'awoo.'); if (n > 5 && W0.speed < 1) go = 1;
    };
  },
  otter() { // run, run, sliiide
    const a = critter('otter', { x: W0.cam - 24, by: R0.ok(.5) ? 4 : 13, z: 3.6, vx: 34, rate: 9 }); if (a.by > 9) a.z = 6; let q = R0.f(1, 1.6), sl = 0; const d0 = a.draw; a.think = dt => { q -= dt; if (sl) a.vx = Math.max(16, a.vx - 22 * dt); if (q < 0) { sl = !sl; q = sl ? 1.7 : R0.f(.8, 1.5); a.vx = sl ? 52 : 34; } }; a.draw = function (s, x, y) { if (sl) F.blit(CR.otterSlide[0], x, y, 1); else d0.call(this, s, x, y); };
  },
  seal() { const a = animal('seal', { vx: 0, face: -1 }); let s = 0; a.think = () => { const d = a.x - Clw.wx; if (d < 44 && !s) { s = 1; if (free()) { Clw.setMode('happy', 4); if (R0.ok(.5)) Bubbles.say(a, 'ork.'); } } a.face = d > 0 ? -1 : 1; a.pose = s && d > -40 && fl(a.t * 5) % 2 ? 'sealClap' : null; }; },
  raccoon() { // caught in the act
    const a = critter('raccoon', { vx: -20, by: 4, z: 3.6 }), loot = R0.pick(['.qq.\nqTqq\nTqqT', 'Z.Z\nBZB\nBZB', 'YYY\nYyY\nYYY']), sp = sprOf(loot); let st = 0, q = 0; a.puff = (x, y) => F.blit(sp, x + a.face * 10, y - 1 + (a.yy || 0), 1);
    a.think = dt => { q -= dt; if (!st && (a.x - Clw.wx < 62 || a.x - W0.cam < F.W * .7)) { st = 1; a.vx = 0; a.face = -1; q = 2.4; if (free()) later(.5, () => !a.dead && Bubbles.say(a, R0.pick(['this is not what it looks like.', 'i found it like this.', '...', 'i am the delivery guy.']))); } else if (st === 1 && q < 0) { st = 2; a.vx = 50; a.rate = 11; } };
  },
  dog() { // decides Clawd is his human now. changes his mind after a while
    const a = critter('dog', { x: W0.cam - 24, vx: 40, by: 8, z: 4.6, rate: 8 }), L = R0.f(26, 46); let st = 0, q = 0, h = 0; a.think = dt => {
      const d = Clw.wx - 25 - a.x; q += dt; if (st < 2 && (q > L || Clw.hidden || ['storm', 'gone', 'back'].includes(Clw.act))) { st = 2; if (!Clw.hidden && free()) Bubbles.say(a, R0.pick(['woof.', 'dinner. bye.', 'good walk.'])); q = 0; }
      if (st === 2) { a.vx = q < 1.6 ? 0 : -24; a.pose = 'dogSit'; return; }
      a.vx = clamp(d * 3 + W0.speed, -30, 62); if (Math.abs(d) < 2 && W0.speed < 2) a.vx = 0; a.pose = 'dogSit'; if (Math.abs(a.vx) < 3) a.vx = 0; if (a.vx > 0) a.rate = clamp(a.vx / 4, 4, 11);
      if (Math.abs(d) < 3 && !h) { h = 1; W0.fx.push({ x: a.x + 4, y: F.GY - 6, vx: 13, vy: -8, g: 0, t: 0, life: 2, heart: 1 }); if (free()) Clw.setMode('happy', 4); }
    };
  },
  sheep() { // he counts them. from zero, obviously. it works
    const n = R0.i(4, 6), odd = R0.ok(.5) ? R0.i(0, n - 1) : -1; for (let i = 0; i < n; i++) { const a = critter(i === odd ? 'blacksheep' : 'sheep', { x: W0.cam + F.W + 24 + i * 44, vx: -17, hop: 2.4, by: 4, z: 3.6, t: i * .3 }); let s = 0; a.think = () => { if (!s && a.x < Clw.wx + 6) { s = 1; if (!free()) return; Bubbles.say(Clw, i + '...'); if (i === n - 1) later(1.6, () => free() && Clw.start('yawn')); } }; }
  },
  capy() { const a = animal('capywalk', { vx: -4, rate: 2.4 }); let s = 0; a.think = () => { if (!s && a.x - Clw.wx < 46) { s = 1; if (free() && R0.ok(.45)) Bubbles.say(a, R0.pick(['ok i pull up.', 'no thoughts. only orange.', 'hello.'])); } }; },
  mice() { const n = R0.i(2, 4); for (let i = 0; i < n; i++) { const a = scamper(critter('mouse', { x: W0.cam + F.W + 16 + i * 13, by: 12, z: 6, rate: 12 }), -30, 1.4, .5); if (i) { const lead = W0.actors[W0.actors.length - 2]; a.think = () => { a.vx = lead.vx; }; } if (i === n - 1) a.puff = (x, y) => F.blit(CHEESE, x + 1, y - 4, 1); } }, cat() { critter('cat', { vx: -14, by: 3, z: 3.6 }); }, goat() { critter('goat', { vx: -9, by: 3, z: 3 }); },
  star() { shootingStar(); if (R0.ok(.3) && Clw.act === 'walk' && !Clw.appt && !Cfg.study) Clw.start('wish'); },
  birds() { const n = R0.i(4, 8), y0 = R0.f(.15, .45) * F.GY, d = R0.ok(.5) ? 1 : -1; W0.actors.push({ layer: 'air', x: 0, t: 0, step(dt) { this.t += dt; if (this.t > 26) this.dead = 1; }, draw() { const c = mixc(W0.P.hill, '#000000', .25); for (let i = 0; i < n; i++) { const k = Math.abs(i - n / 2), x = (d > 0 ? -30 : F.W + 30) + d * (this.t * 16 - k * 8), y = y0 + k * 3 * (i % 2 ? 1 : .8) + Math.sin(this.t + i) * 1.4, up = fl(this.t * 4 + i) % 2; F.put(x, y, c, 5); F.put(x - 1, y - up, c, 5); F.put(x + 1, y - up, c, 5); F.put(x - 2, y - up * 2 + (up ? 0 : 1), c, 5); F.put(x + 2, y - up * 2 + (up ? 0 : 1), c, 5); } } }); },
  panda() { critter('panda', { vx: -13, by: R0.pick([4, 11]), z: R0.ok(.5) ? 3.6 : 6, rate: 5 }); },
  crane() { const d = R0.ok(.5) ? 1 : -1, y0 = F.GY * R0.f(.2, .45); W0.actors.push({ layer: 'air', x: 0, t: 0, step(dt) { this.t += dt; if (this.t * 21 > F.W + 70) this.dead = 1; }, draw() { craneDraw(d > 0 ? -30 + this.t * 21 : F.W + 30 - this.t * 21, y0 + Math.sin(this.t * .8) * 4, d, this.t); } }); },
  headbird() { // a robin decides Clawd is a perfectly good branch
    const a = { x: W0.cam + F.W + 10, y: 30, z: 6, t: 0, st: 0, step(dt) { this.t += dt; const tx = W0.cam + Clw.hd[0] + 1, ty = Clw.hd[1] + (Clw.hat ? 1 : 0); if (this.st === 0) { const d = Math.hypot(tx - this.x, ty - this.y); this.x += (tx - this.x) / Math.max(d, 1) * 46 * dt + W0.speed * dt; this.y += (ty - this.y) / Math.max(d, 1) * 46 * dt; if (d < 3) { this.st = 1; this.t = 0; Snd.chirp(); Clw.setMode('look', 4); } } else if (this.st === 1) { this.x = tx; this.y = ty; if (this.t > 15 || !['walk', 'look', 'sit', 'nap', 'zen'].includes(Clw.act)) { this.st = 2; Snd.chirp(); } } else { this.x += 58 * dt; this.y -= 30 * dt; if (this.y < -10) this.dead = 1; } }, draw(q, x) { F.blit(CR.bird[this.st === 1 ? 0 : 1 + fl(this.t * 9) % 2], x, fl(this.y) + (this.st === 1 && fl(this.t * 1.7) % 5 === 0 ? 1 : 0), 0, { flip: this.st === 0 ? 1 : 0 }); } }; W0.actors.push(a);
  },
  dump() { const o = near(['pine', 'oak'], 20, 200); if (o) book(o.x, () => Clw.start('dump')); },
  read() { const o = near(['sign'], 50, 420); if (!o) return EV.hum(); book(o.x - o.s.w / 2 - 14, () => Clw.start('read')); },
  bunny() { // it's so round. he's so amazed.
    const kind = R0.pick(['bunny', 'bunny', 'squirrel']), a = critter(kind, { by: 9, z: 5.5, face: -1 }); a.think = () => { if (!a.vx && !Clw.appt && Clw.act !== 'amazed') a.vx = 44; }; book(a.x - 30, () => { Clw.start('amazed', { after: () => { a.vx = 44; return R0.ok(.5) ? 'wave' : null; } }); Snd.chime(1); if (R0.ok(.35)) later(1.3, () => Clw.act !== 'walk' && Bubbles.say(Clw, R0.pick(['he is so round...', 'hello, tiny sir!', 'O_O', 'small friend!!', 'i would die for it.']))); });
  },
  talk() {
    const b = BIOMES_AT(), home = { goat: 'pass', deer: 'forest birch', moose: 'forest pass lake', sheep: 'pass village birch', raccoon: 'village market forest', wolf: 'forest pass crystal', otter: 'lake', seal: 'lake', capywalk: 'bamboo market', crab: 'lake market village', dog: 'village market birch', yeti: 'pass forest crystal', owl: 'forest birch village crystal' };
    const fits = d => (!d.n || W0.P.night > .5) && (!d.g || Clock.groggy() > .1) && (!d.hat || Clw.hat) && (!d.b || d.b === b) && (home[d.w] || b).includes(b); let p = TALK.filter(d => fits(d) && !Dir.said.has(d));
    if (!p.length) { Dir.said.clear(); p = TALK.filter(fits); } const d = R0.pick(p); Dir.said.add(d); converse({ ...d });
  },
  // ---------------- breaks
  sit() { const o = seatAhead(500); book(o.x - 14, () => { o.z = Math.min(o.z, 4.5); Clw.start('sit', { seat: seatOf(o), sx: o.x, up: climbs(o), with: R0.w({ cocoa: BIOMES_AT() === 'bamboo' ? 0 : 5, tea: BIOMES_AT() === 'bamboo' ? 6 : .6, book: 3, none: 2 }), dur: R0.f(18, 34), say: R0.ok(.3) ? R0.pick(['nice out here.', 'you should take a break too.', 'have you had water today?', 'five more minutes. or fifty...', 'you are doing great, btw.']) : 0 }); }); },
  nap() { const b = BIOMES_AT(); if ((b === 'village' || b === 'market') && R0.ok(.55)) return EV.inn(); const o = seatAhead(420); book(o.x - 14, () => { o.z = Math.min(o.z, 4.5); Clw.start('nap', { seat: seatOf(o), sx: o.x, up: climbs(o), blanket: R0.ok(o.kind === 'log' ? .4 : .2), dur: R0.f(38, 80) }); }); },
  inn(night, now) { // a real bed. he checks in, we wait outside
    const o = W0.world.make('inn', R0, 0), x = o.x = now ? fl(Clw.wx) + 20 : spot(fl(W0.cam + F.W + 60), o.s.w / 2 + 5, 1); o.by = 1; o.z = .5; clearSpot(x, o.s.w / 2 + 5, 1); W0.extras = W0.extras.filter(q => Math.abs(q.x - x) > o.s.w / 2 + q.s.w / 2); W0.extras.push(o);
    const D = { x: x + o.door, by: 1, z: .6, keep: 1, open: 0, lit: 0, zzz: 0, step() { if (this.x - W0.cam < -100) this.dead = 1; }, draw(q, sx, sy) { innDoor(q, sx, sy, o); } }; W0.actors.push(D);
    const go = () => Clw.start('inn', { door: D, night, L: R0.f(45, 85), already: now }); if (now) { W0.cam = D.x - Clw.x; go(); } else book(D.x, go);
  },
  zen() { book(Clw.wx + 20, () => Clw.start('zen', { dur: R0.f(18, 30) })); },
  camp(night, now) { // the fire sits behind the path, so he walks past it and not through it
    const l = ahead('log', 6, now ? Clw.x - F.W : 34, 4, 38), o = W0.world.make('campfire0', R0, l.x + 24); o.by = 6; o.z = 4.2; clearSpot(o.x, 14); W0.extras.push(o); const seat = seatOf(l), sleep = { seat, sx: l.x, blanket: night ? 1 : R0.ok(.35), dur: R0.f(36, 60), night, already: 1 }, nap = night || R0.ok(.5);
    if (now) { W0.cam = l.x - Clw.x; Clw.start('nap', sleep); } else book(l.x - 14, () => Clw.start('camp', { seat, sx: l.x, up: climbs(l), stay: nap ? 1 : 0, nextArgs: nap ? sleep : null }));
  },
  bed(now) { // bedtime by the real clock: inn in town, campfire in the wild, bench by the lake
    const b = BIOMES_AT(); Clw.mode = null; if (b === 'village' || b === 'market') return EV.inn(1, now); if (WILD.includes(b)) return EV.camp(1, now);
    const o = now ? ahead('bench', 7, Clw.x - F.W) : seatAhead(420), arg = { seat: seatOf(o), sx: o.x, blanket: 1, night: 1, already: now }; o.z = Math.min(o.z, 4.5); if (now) { W0.cam = o.x - Clw.x; Clw.start('nap', arg); } else book(o.x - 14, () => Clw.start('nap', arg));
  },
  laptop() { book(Clw.wx + 25, () => Clw.start('laptop')); },
  // ---------------- medium
  zoomies() { Clw.start('run', { dur: R0.f(4, 8) }); UI.count('zoomies'); }, snowman() { let x = Clw.wx + 50, k = 9; const full = () => { let r = 0; Scene.each('main', 240, 1, L => { for (const o of L) if (!o.hide && o.z >= 1 && o.kind !== 'lamp' && Math.abs(o.x - x) < 13 + o.s.w / 2) r = o.x + o.s.w / 2 + 14; }); return r; }; for (let q; k-- && (q = full());) x = Math.max(x + 1, q); book(x - 50, () => Clw.start('snowman')); }, slip() { Clw.start('slip'); }, skate() { Clw.start('skate', { dur: R0.f(16, 26) }); }, hatblow() { if (Clw.hat) Clw.start('hatblow'); }, hatswap() { Clw.start('hatswap'); },
  treestar() { const o = ahead('xmas', 7, 40, 4); o.noStar = 1; o.dark = 1; book(o.x - 15, () => Clw.start('treestar', { tree: o })); },
  train() { const L = R0.i(4, 7), d = R0.ok(.5) ? 1 : -1, y = F.GY - 9 - rnd(24 * W0.world.val(Clw.wx + 60, 'lake', 260)); Snd.train(); W0.actors.push({ layer: 'far', x: 0, t: 0, step(dt) { this.t += dt; if (this.t * 38 > F.W + L * 34 + 90) this.dead = 1; }, draw() { trainDraw(d > 0 ? -40 + this.t * 38 : F.W + 40 - this.t * 38, y, d, L, this.t); } }); },
  snowball() { const k = critter('kid', { by: 5, z: 3.6 }); let s = 0; k.think = dt => { const sx = k.x - W0.cam; if (!s && sx < Clw.x + 74 && Clw.act === 'walk' && !Cfg.study) { s = 1; ball(k.x - 4, F.GY - 10, Clw.wx, () => { burst(Clw.wx + 4, F.GY - 4, 16, { v: 34, s: 1 }); Snd.thud(.4); if (Clw.act !== 'walk' || Cfg.study) return; Clw.start('poked', { n: 4 }); Bubbles.say(Clw, R0.pick(['oh, it is ON!', 'declaration of war?', 'hey!!'])); later(1.5, () => { ball(Clw.wx + 8, F.GY - 6, k.x, () => { burst(k.x, F.GY - 10, 18, { v: 34, s: 1 }); Snd.thud(.4); Bubbles.say(k, R0.pick(['ow!! worth it.', 'nice arm! for a brick.', 'truce!'])); k.vx = 0; }); }); }); } }; },
  btc(go) { if (Cfg.btc === 2 && !Btc.paid && !go && Btc.due()) { Btc.live().then(() => later(.2, () => free() && EV.btc(1))); return; }   // free price first, then the sign
    const o = W0.world.make('btc', R0, fl(W0.cam + F.W + 40)); o.x = spot(o.x, o.s.w / 2 + 3); o.by = 4; o.z = 2; clearSpot(o.x, o.s.w / 2 + 3); W0.extras.push(o); if (R0.ok(.4)) book(o.x - o.s.w / 2 - 12, () => { Clw.start('read', { mute: 1 }); if (R0.ok(.6)) later(2.2, () => Bubbles.say(Clw, R0.pick(['number.', 'i only mine snow.', 'how much is that in cocoa?', 'should have bought at $3...', 'ok. moving on.']))); }); },
  findhat() { const L = Clw.lost; if (!L) return; const b = BIOMES_AT(), k = R0.w({ snow: 4, snowman: b === 'lake' ? 1 : 3, seat: 2.4, sign: 2, friend: 2.6, bunny: 1.8, bird: 1.6 }); foundHat(k, L.hat); },
  constellation() { Sky.con = { k: R0.pick(Object.keys(CONST)), t: 0 }; Clouds.clear = 55; if (R0.ok(.4)) later(6, () => Clw.act === 'walk' && !Cfg.study && !Clw.appt && Clw.start('look')); },
  // ---------------- rare
  sleigh() { Snd.bells(); W0.actors.push({ layer: 'air', x: 0, t: 0, step(dt) { this.t += dt; if (this.t > 17) this.dead = 1; }, draw() { sleighDraw(-60 + this.t * (F.W + 130) / 15, F.GY * .42 - Math.sin(this.t / 15 * Math.PI) * F.GY * .24, this.t); } }); later(3.5, () => Clw.act === 'walk' && !Clw.appt && Clw.start('look')); },
  ufo() { const v = ahead('snowman', 4, 16, 2.4), u = { x: v.x, z: 7, t: -1, keep: 1, step(dt) { if (this.t < 0) { if (v.x - W0.cam > F.W * .85) return; if (Clw.act !== 'walk' || Clw.appt || Cfg.study || v.x - Clw.wx < 60) { this.dead = 1; return; } this.t = 0; Snd.ufo(); Clw.start('look', { dur: 10.4 }); later(9.5, () => Bubbles.say(Clw, R0.pick(['...he had a family.', 'not my incident to report...', 'ok. normal road.', 'someone will be paged for that.']))); } this.t += dt; const t = this.t; if (t < 9 && v.x - Clw.wx < 36) this.t = 9; if (t > 4 && t < 8) v.by = 4 - (t - 4) * 17; if (t > 8 && !v.dead) { v.dead = 1; W0.extras = W0.extras.filter(o => o !== v); Snd.pop(1.6); } if (t > 12) this.dead = 1; }, draw(q, x) { const t = this.t; if (t < 0) return; const y = t < 2.5 ? lerp(-20, F.GY - 74, smooth(0, 2.5, t)) : t > 9 ? lerp(F.GY - 74, -30, smooth(9, 11, t)) : F.GY - 74 + Math.sin(t * 2) * 2, xx = x + (t > 9 ? (t - 9) ** 2 * 26 : 0); ufoDraw(xx, y, t, t > 3 && t < 8.4); } }; W0.actors.push(u); },
  fireworks() { let n = 0; W0.actors.push({ layer: 'air', x: 0, t: 0, q: [], step(dt) { this.t += dt; if (this.t > n * .9 && n < 16) { n++; this.q.push({ x: R0.f(.1, .95) * F.W, y: R0.f(.12, .5) * F.GY, t: 0, c: R0.pick([['#ff7a7a', '#ffd34e'], ['#7ac8ff', '#ffffff'], ['#b08aff', '#ff9ad8'], ['#7af0a8', '#ffe25c'], ['#ffb05a', '#fff0b0']]), r: R0.f(14, 26) }); later(0.5, () => Snd.boom()); } for (const f of this.q) f.t += dt; this.q = this.q.filter(f => f.t < 2.4); if (this.t > 18) this.dead = 1; }, draw() { for (const f of this.q) fwDraw(f); } }); later(1.2, () => Clw.act === 'walk' && Clw.start('look')); },
  skylanterns() { // dozens of paper lanterns let go at once, somewhere behind the trees
    const L = Array.from({ length: fl(clamp(F.W / 8, 18, 34)) }, () => ({ x: R0.f(-.05, 1.1), d: R0.f(0, 16), v: R0.f(3.4, 6), p: R0.f(0, 6), s: R0.ok(.4) ? 1 : 0 })), D = 62; W0.actors.push({ layer: 'air', x: 0, t: 0, step(dt) { this.t += dt; if (this.t > D) this.dead = 1; }, draw() { for (const l of L) { const q = this.t - l.d; if (q > 0) lanternDraw(l.x * F.W + Math.sin(q * .3 + l.p) * 5 + W0.wind * q * .7, F.GY - 4 - q * l.v * F.GY / 111, l, this.t, 1 - smooth(D - 8, D, this.t)); } } }); later(5, () => Clw.act === 'walk' && !Cfg.study && !Clw.appt && Clw.start('look')); },
  meteor() { for (let i = 0; i < 12; i++) later(i * .9 + R0.f(0, .6), shootingStar); later(3.5, () => Clw.act === 'walk' && Clw.start('wish')); },
  aurora() { W0.auroraT = R0.f(70, 120); W0.aur = R0.pick(AURORAS); W0.aur2 = R0.ok(.4) ? R0.pick(AURORAS) : W0.aur; later(4, () => Clw.act === 'walk' && !Cfg.study && !Clw.appt && R0.ok(.6) && Clw.start('look')); },
  yeti() { const o = ahead('bush', 3, 30, 1.4), a = critter('yeti', { x: o.x + 3, by: 24, z: 1, face: -1 }); let s = 0; a.think = dt => { const d = a.x - Clw.wx; a.yy = 0; a.by = d < 70 && d > -20 ? Math.max(2, a.by - dt * 20) : Math.min(24, a.by + dt * 16); if (d < 60 && !s) { s = 1; Bubbles.say(a, R0.pick(['hi.', 'you saw nothing.', 'shhh.', '*small wave*'])); later(1.9, () => Bubbles.say(Clw, R0.pick(['hi.', '...', 'big. soft.', 'hello, mr yeti!']))); } }; },
  parade() { for (let i = 0; i < 6; i++) { const last = i === 5; const p = critter('penguin', { x: W0.cam - 20 - i * 15 - (last ? 26 : 0), vx: last ? 29 : 27, by: 13, z: 6, rate: 7, keep: 1 }); if (last) { later(R0.f(11, 12), () => !p.dead && Bubbles.say(p, 'wait for meee!')); } if (i === 0) later(3.6, () => !p.dead && Bubbles.say(p, 'kernel update! move aside!')); } later(3, () => Clw.act === 'walk' && Clw.setMode('look', 6)); },
  segfault() { W0.glitch = 1.1; Snd.glitch(); later(0.9, () => { UI.flash('Segmentation fault|(core dumped)', 2.6); Bubbles.say(Clw, '...did you see that?'); }); later(3.6, () => UI.flash('jk', 1.6)); },
  // ---------------- VERY rare. background only. don't tell her he looked
  clawdia() { clawdia(); },
};
const CHEESE = sprOf('..U\n.UU\nUyU');
const BIOMES_AT = () => W0.world.seg(Clw.wx).b;
const seatOf = o => o.kind === 'bench' ? 9 - (o.by - 7) : 7 - (o.by - 7);
function ball(x, y, tx, hit) { const t0 = .62, vx = (tx - x) / t0; W0.actors.push({ x, y, z: 6.5, t: 0, step(dt) { this.t += dt; this.x += vx * dt; this.yy = y - Math.sin(Math.PI * this.t / t0) * 14 + this.t * 6; if (this.t > t0) { this.dead = 1; hit(); } }, draw(q, sx) { F.rect(sx - 1, fl(this.yy), 3, 3, '#ffffff', 0); } }); }
function shootingStar() { const x0 = R0.f(.1, 1.1) * F.W, y0 = R0.f(.02, .3) * F.GY; W0.actors.push({ layer: 'sky', x: 0, t: 0, step(dt) { this.t += dt; if (this.t > 1) this.dead = 1; }, draw() { const p = this.t; for (let i = 0; i < 22; i++) { const q = p * 90 - i * 1.4; if (q < 0) continue; const a = (1 - i / 22) * Math.min(1, (1 - p) * 3) * Math.max(.3, W0.P.stars); const x = fl(x0 - q), y = fl(y0 + q * .42); if (x < 0 || y < 0 || x >= F.W || y >= F.GY - 20) continue; const k = y * F.W + x; F.col[k] = mixc(F.col[k] | 0xff000000, i < 2 ? '#ffffff' : '#ffeebb', a); } } }); Snd.chime(2); }
function trainDraw(x, y, d, L, t) {
  const c = mixc('#7a2f3c', W0.P.haze, .25), dk = mixc('#2a2735', W0.P.haze, .3), w = mixc(W0.P.snowF, W0.P.haze, .2), on = W0.P.lamp > .15, gl = on ? '#ffd873' : mixc('#a9c2dc', W0.P.haze, .3), X = (a, b, W1) => d > 0 ? x - a - W1 : x + a;
  F.rect(0, y + 1, F.W, 1, mixc(W0.P.hill, W0.P.haze, .2), 5);
  const R = (a, b, W1, H1, col, lid = 5) => F.rect(fl(X(a, b, W1)), fl(y + b), W1, H1, col, lid);
  R(-26, -9, 20, 8, dk); R(-26, -10, 20, 1, w); R(-10, -13, 7, 12, dk); R(-10, -14, 7, 1, w); R(-9, -11, 4, 4, gl, on ? 0 : 5); R(4 - 34 + 8, -13, 3, 4, dk); R(-28, -5, 2, 3, '#ffe9a8', 0); if (on) { F.light(fl(X(-30, 0, 1)), y - 4, 22, .7); } for (const k of [-24, -18, -12, -6]) R(k, -1, 3, 2, dk);
  // the engine leads: it sits at the front of the direction of travel
  for (let i = 0; i < L; i++) { const a = 2 + i * 30; R(a, -11, 27, 10, i % 2 ? c : mixc('#2f5a4a', W0.P.haze, .25)); R(a, -12, 27, 1, w); for (let k = 0; k < 4; k++) R(a + 3 + k * 6, -9, 4, 4, gl, on ? 0 : 5); R(a + 4, -1, 4, 2, dk); R(a + 18, -1, 4, 2, dk); R(a - 2, -4, 2, 1, dk); }
  for (let i = 0; i < 9; i++) { const p = mod(t * .5 + i / 9, 1); const px = X(-21, 0, 2) - d * p * 46, py = y - 14 - p * 15; F.rect(fl(px), fl(py), 3 + fl(p * 4), 2 + fl(p * 2), mixc(W0.P.smoke, W0.P.mid, p * .8), 5); }
}
function craneDraw(x, y, d, t) { const f = Math.sin(t * 3.4), W = mixc(W0.P.snowF, '#ffffff', .35), k = '#23202e', X = (a, b, w, h, c) => F.rect(fl(d > 0 ? x + a : x - a - w), fl(y + b), w, h, c, 5); X(-6, 0, 11, 3, W); X(5, -1, 5, 1, W); X(9, -2, 4, 1, W); X(13, -3, 2, 2, W); X(12, -3, 1, 1, k); X(14, -4, 1, 1, '#e2414f'); X(15, -2, 3, 1, '#c8a860'); X(-9, 1, 3, 1, k); X(-14, 2, 6, 1, k); for (let i = 0; i < 9; i++) { const h = -f * i * .95; X(-3 + i * .3 - i * .5, h, 4 - (i > 6 ? 2 : 0), 1, i > 5 ? k : W); X(-3 + i * .3 - i * .5, h - 1, 3, 1, i > 6 ? k : W); } }
function lanternDraw(x, y, l, t, a) { x = fl(x); y = fl(y); if (y < -8 || a <= 0) return; const fl2 = .8 + .2 * Math.sin(t * 5 + l.p * 9), P = W0.P, c = mixc(P.mid, '#ffb052', a), h = mixc(P.mid, '#ffe09a', a), e = mixc(P.mid, '#e0703a', a); if (l.s) { F.rect(x - 2, y - 6, 5, 5, c, 0); F.rect(x - 1, y - 7, 3, 1, e, 0); F.rect(x - 1, y - 4, 3, 3, h, 0); F.rect(x - 1, y - 1, 3, 1, e, 0); F.light(x, y - 3, 13, .5 * a * fl2); } else { F.rect(x - 1, y - 3, 3, 3, c, 0); F.put(x, y - 1, h, 0); F.light(x, y - 2, 7, .4 * a * fl2); } }
function sleighDraw(x, y, t) { const c = W0.P.night > .5 ? '#46539a' : '#3a3450', b = fl(t * 6) % 2; for (let i = 0; i < 4; i++) { const X = fl(x + 24 + i * 13), Y = fl(y - i * 1.6 + Math.sin(t * 4 + i) * 1.2); F.rect(X, Y, 7, 3, c, 0); F.rect(X + 6, Y - 3, 2, 4, c, 0); F.put(X + 8, Y - 2, i === 3 ? '#ff4a4a' : c, 0); F.put(X + 5, Y - 5, c, 0); F.put(X + 7, Y - 5, c, 0); F.put(X + 6, Y - 4, c, 0); F.rect(X + (b ? 0 : 1), Y + 3, 1, 2, c, 0); F.rect(X + (b ? 6 : 5), Y + 3, 1, 2, c, 0); F.rect(X - 6, Y + 1, 6, 1, c, 0); if (i === 3) F.light(X + 8, Y - 2, 9, .5); } x = fl(x); y = fl(y); F.rect(x, y, 15, 5, c, 0); F.rect(x - 1, y - 4, 3, 6, c, 0); F.rect(x + 14, y + 1, 3, 3, c, 0); F.rect(x - 2, y + 6, 20, 1, c, 0); F.rect(x + 3, y - 5, 6, 6, '#8a2f3a', 0); F.rect(x + 10, y - 4, 4, 5, c, 0); F.rect(x + 10, y - 6, 4, 2, '#d64040', 0); F.put(x + 9, y - 7, '#fff', 0); for (let i = 0; i < 16; i++) { const p = mod(t * .8 + i / 16, 1); F.put(x - 4 - p * 46, y + 3 + Math.sin(i * 5 + t) * 4 + p * 8, p < .5 ? '#ffe9a8' : '#c8b88a', 5); } }
function ufoDraw(x, y, t, beam) { x = fl(x); y = fl(y); if (beam) for (let j = 6; y + j < F.GY + 6; j++) { const hw = 4 + j * .22; for (let i = -hw; i <= hw; i++) { const xx = fl(x + i), yy = y + j; if (xx < 0 || xx >= F.W || yy < 0) continue; if (bay(xx, yy + fl(t * 14)) < .5) { const k = yy * F.W + xx; F.col[k] = mixc(F.col[k] | 0xff000000, '#a8ffd0', .55); F.lid[k] = 0; } } } F.rect(x - 5, y - 5, 11, 5, '#bfe6ff', 0); F.rect(x - 3, y - 6, 7, 1, '#e4f6ff', 0); F.rect(x - 1, y - 3, 3, 3, '#5ad17a', 0); F.rect(x - 13, y, 27, 3, '#9aa0b8', 0); F.rect(x - 10, y + 3, 21, 1, '#6e7492', 0); F.rect(x - 10, y - 1, 21, 1, '#c8cde0', 0); for (let i = 0; i < 5; i++) F.put(x - 10 + i * 5, y + 1, BULBS[(i + fl(t * 6)) % 5], 0); }
function fwDraw(f) { // a rocket, then one of three bursts: ring, peony or willow. every spark drags a short tail and falls a little
  const { x, y, t, c, r } = f; if (t < .5) { const p = t / .5, yy = lerp(F.GY - 10, y, 1 - (1 - p) ** 2); for (let i = 0; i < 5; i++) if (bay(i, fl(t * 30)) < 1 - i * .18) F.put(x, yy + i, i < 2 ? '#fff0c0' : '#ffb84a', 0); return; }
  const q = (t - .5) / 1.9, R = r * (1 - (1 - q) ** 3), kind = f.kind ??= fl(x + y) % 3, n = kind === 0 ? 22 : 34; F.light(x, y, fl(r * 2.4), .8 * (1 - q), 0); if (t < .62) F.rect(fl(x) - 1, fl(y) - 1, 3, 3, '#ffffff', 0);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + (kind ? h01(i, 5) * .5 : 0), m = kind === 0 ? (i % 2 ? 1 : .6) : .35 + .65 * Math.sqrt(h01(i, 9)), fall = q * q * (kind === 2 ? 26 : 10), tail = kind === 2 ? 6 : 3; for (let k = 0; k < tail; k++) { const qq = Math.max(0, q - k * .035), RR = r * (1 - (1 - qq) ** 3) * m, xx = x + Math.cos(a) * RR, yy = y + Math.sin(a) * RR + fall * (qq / Math.max(q, .01)) ** 2; if (q > .5 && h01(i, k, fl(t * 12)) < (q - .45) * 1.8) continue; if (yy < F.GY - 4) F.put(xx, yy, k === 0 ? (q < .3 ? '#ffffff' : c[i % 2]) : mixc(c[i % 2], W0.P.mid, .2 + k * .13), 0); } }
}

// Clawdia. pink, unbothered, always busy with her own thing
const PINK = { body: '#e88ba4', shade: '#c17a8f' };
function clawdia(o = {}) {
  const act = o.act || R0.pick(['read', 'laptop', 'zen', 'nap']), x = spot(fl(W0.cam + F.W + 46), 26), cv = newCv(), bench = act === 'read' || act === 'nap' ? W0.world.make('bench', R0, x) : null, lampO = W0.world.make('lamp', R0, x + 26); lampO.by = 3; lampO.z = 2.1; clearSpot(x, 26); W0.extras = W0.extras.filter(q => Math.abs(q.x - x) > 60); W0.extras.push(lampO); if (bench) { bench.by = 3; bench.z = 2.2; W0.extras.push(bench); }
  UI.count('clawdia'); let seen = 0;
  W0.actors.push({ x, by: 3, z: 2.4, t: 0, clawdia: 1, step(dt) { this.t += dt; const d = this.x - Clw.wx; if (d < 34 && !seen && Clw.act === 'walk') { seen = 1; Clw.setMode('shy', 5); } if (d < -30 && seen === 1) { seen = 2; W0.fx.push({ x: Clw.wx + 2, y: Clw.hd[1] - 4, vx: 3, vy: -9, g: 0, t: 0, life: 2.6, heart: 1 }); } }, head() { return [this.x - W0.cam, F.GY - 14]; }, draw(q, sx, sy) {
    const f = cv.clear(), t = this.t, bl = blinkNow(t + 1.7), br = fl(t / .9) % 2; let i;
    if (act === 'zen') { i = zenPose(f, 40, 57, { O: PINK.body, o: PINK.shade }); for (let k = 0; k < 4; k++) { const p = mod(t * .2 + k / 4, 1); f.put(34 + (k * 9) % 29, 66 - p * 22, 'r'); } }
    else if (act === 'laptop') { const s = fl(t / .17) % 2; i = clawd(f, { ...PINK, y: 53, lookv: 1, eyes: bl ? 'blink' : mod(t, 9) > 7 ? 'happy' : 'normal', la: s ? 'low' : 'mid', ra: s ? 'mid' : 'low' }); LAPTOP(f); f.art(['.r.', 'rWr', '.r.'], 47, 64); f.rect(46, 63, 5, 5, 'G'); f.art(['.Z.Z.', 'ZZZZZ', '.ZZZ.', '..Z..'], 46, 63); }
    else if (act === 'nap') { i = clawd(f, { ...PINK, y: 57 + br, h: 11 - br, eyes: 'closed', la: 'low', ra: 'low' }); f.rect(37, 64, 22, 6, 'p'); f.rect(37, 64, 22, 1, 'W'); zs(f, i, t); }
    else { i = clawd(f, { ...PINK, lookv: 1, eyes: bl ? 'blink' : mod(t, 11) > 8 ? 'happy' : 'normal', y: 56 + br, h: 12 - br, legs: fl(t / .8) % 2 ? [1, 0, 1, 0] : [0, 1, 0, 1] }); f.rect(41, 62, 14, 7, 'P'); f.rect(42, 61, 6, 7, 'T'); f.rect(49, 61, 6, 7, 'T'); f.rect(48, 61, 1, 7, 'M'); f.rect(38, 63, 3, 3, PINK.body); f.rect(55, 63, 3, 3, PINK.body); }
    f.art(['.r.r.', 'rrWrr', '.r.r.'], 50, i.top - 3); // the little flower
    { const A = W0.P.a, n = f.px; for (let k = 0; k < n.length; k++) if (n[k]) { const c = n[k]; n[k] = mixc(c, pack((c & 255) * A[0], (c >> 8 & 255) * A[1], (c >> 16 & 255) * A[2]), .4); } }   // a bit dimmer than him, but still properly pink
    F.blit(cv, sx, sy + (bench ? -8 : act === 'zen' ? -2 - br : 0), 0); if (!bench) for (let k = -8; k < 8; k++) { const xx = sx + k, yy = sy; if (xx >= 0 && xx < F.W) { const q = yy * F.W + xx; F.col[q] = mixc(F.col[q] | 0xff000000, '#5f74ac', .4); } }
  } });
}

// ---------------------------------------------------------------- a lost hat always finds its way home
function foundHat(k, hat) {
  const sp = hatSprite(hat), W = F.W, mk = (x, y, o = {}) => { const h = { x, y, z: 4.9, keep: 0, bury: 0, step() { }, draw(q, sx) { F.blit(sp, sx, fl(q.y), 0, q.bury ? { maxY: q.bury } : null); }, ...o }; W0.actors.push(h); return h; };
  const claim = (h, x, extra) => book(x, () => { if (!h.dead) Clw.start('regain', { o: h, hat, ...extra }); });
  if (k === 'snow') { const x = fl(W0.cam + W + 34), h = mk(x, F.GY + 14, { bury: F.GY + 10 }); claim(h, x - 20, { snow: 1 }); }
  else if (k === 'snowman') { const o = ahead('snowman', 5, 34, 3.5), h = mk(o.x, F.GY + 5 - 20, { z: 3.6 }); claim(h, o.x - 22); if (R0.ok(.5)) later((W - Clw.x + 14) / 15 + 3.4, () => Bubbles.say({ head: () => [o.x - W0.cam, F.GY - 24], pitch: .95 }, R0.pick(['i was keeping it warm!', '...i looked so good.', 'finders keepers?']))); }
  else if (k === 'seat') { const o = ahead(R0.pick(SEAT[BIOMES_AT()]), 6, 34, 3.8), h = mk(o.x, F.GY + 6 - (o.kind === 'log' ? 6 : 7), { z: 3.9 }); claim(h, o.x - 24); }
  else if (k === 'sign') { const o = W0.world.make('sign', R0, fl(W0.cam + W + 40)); o.x = spot(o.x, o.s.w / 2 + 4); o.by = 5; o.z = 3.5; clearSpot(o.x, o.s.w / 2 + 4); W0.extras.push(o); const h = mk(o.x, F.GY + 5 - o.s.h + 4, { z: 3.6 }); claim(h, o.x - o.s.w / 2 - 10); }
  else if (k === 'bird') { let st = 0; mk(W0.cam + W + 20, 24, { z: 6, keep: 1, t: 0, step(dt) { this.t += dt; const tx = W0.cam + Clw.x, ty = F.GY - 8; if (!st) { const dx = tx - this.x; this.x += Math.sign(dx) * Math.min(Math.abs(dx), 44 * dt) + W0.speed * dt; this.y += (Math.min(ty - 26, F.GY - 40) - this.y) * dt; if (Math.abs(dx) < 3) st = 1; } else { this.x = tx; this.y += 70 * dt; if (this.y >= ty) { this.dead = 1; if (Clw.lost) { Clw.hat = hat; Clw.lost = null; Snd.chime(); burst(Clw.wx, F.GY - 10, 10, { c: ['#ffe25c', '#fff'], g: 10 }); if (Clw.act === 'walk') Clw.setMode('happy', 4); } } } }, over(q, sx) { }, draw(q, sx) { F.blit(sp, sx, fl(q.y), 0); if (!st) F.blit(CR.bird[1 + fl(q.t * 9) % 2], sx, fl(q.y) - 13, 0, { flip: 1 }); } }); const b0 = Snd.chirp; b0.call(Snd); }
  else if (k === 'bunny') { const b = critter('bunny', { by: 9, z: 4.8, face: -1 }), h = mk(b.x, 0, { z: 4.9, step() { if (b.dead) this.dead = 1; if (Clw.act !== 'regain') { this.x = b.x - 3; this.y = F.GY + 9 - 3 + Math.round(Math.sin(W0.t * 5)); } } }); b.think = () => { if (!b.vx && !Clw.appt && Clw.act !== 'regain') b.vx = 46; }; book(b.x - 28, () => { Clw.start('regain', { o: h, hat }); later(2.4, () => { b.vx = 46; }); }); }
  else { const who = R0.pick(['villager', 'penguin', 'kid', 'fox', 'santa']), a = converse({ w: who, L: [R0.pick(['excuse me! is this yours?', 'hey! you dropped this!', 'found a hat! know anyone?']), '>my HAT!!', '@'] }), h = mk(a.x, 0, { z: 4.6, step() { if (a.dead) this.dead = 1; if (Clw.act !== 'regain') { this.x = a.x + (who === 'fox' ? 6 : 0); this.y = F.GY + a.by - (HEIGHT[who] || 14) + 3; } } }); a.give = () => { if (Clw.act === 'walk') Clw.start('regain', { o: h, hat }); }; }
}
// the inn's front door: two leaves that swing open over a warm hallway, plus the upstairs window
function innDoor(q, x, y, o) {
  const w = 12, h = 30, k = rnd((1 - q.open) * w), dark = W0.P.lamp > .15; for (const d of [-1, 1]) for (let i = 0; i < Math.max(2, k); i++) for (let j = 0; j < h; j++) { const xx = d < 0 ? x - w + i : x + w - 1 - i, arch = j < 5 && Math.abs(xx + .5 - x) > w - (5 - j) * .9; if (arch) continue; F.put(xx, y - h + j, i === 0 || j % 10 === 9 ? '#4a2c22' : (i === k - 2 && j === 16) ? '#ffd34e' : '#8a3f34', 1); }
  const wx = x + o.room[0], wy = y + o.room[1]; if (q.busy) { const on = q.lit; for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if (i !== 4 && j !== 4) F.put(wx + i, wy + j, on ? '#ffd873' : dark ? '#232a4c' : GLASS[0], on ? 0 : 1); if (on) F.light(wx + 4, wy + 4, 18, .6); if (q.zzz) Scene.zzz(wx + 7, wy - 3, W0.t * .5); }
  if (q.open > .2) F.light(x, y - 12, 30, .8 * q.open);
}

// ---------------------------------------------------------------- the director decides when things happen
// GAP: minutes before the same thing may happen again. everything not listed waits 7
const GAP = { hatblow: 55, hatswap: 80, treestar: 45, snowman: 30, segfault: 150, ufo: 120, sleigh: 90, yeti: 70, parade: 80, fireworks: 60, meteor: 70, aurora: 50, constellation: 90, btc: 40, train: 22, snowball: 30, slip: 30, zoomies: 18, skate: 14, bunny: 14, dump: 22, headbird: 20, sneeze: 25, yawn: 18, shiver: 25, look: 12, flake: 16, laptop: 35, zen: 25, camp: 25, read: 12, skip: 14, wish: 20, skylanterns: 75, crane: 12, panda: 9, snowfox: 10, deer: 9, moose: 35, wolf: 30, otter: 14, seal: 20, raccoon: 25, dog: 35, sheep: 35, capy: 20, mice: 18 };
const Dir = {
  small: 7, mid: 55, brk: 150, rare: 420, talkT: 26, sky: 200, said: new Set(), chat: null, luck: 1, nextDia: 0, log: [], last: {},
  reset(w, cam = 0) { this.small = R0.f(25, 50); this.talkT = R0.f(90, 200); this.mid = R0.f(170, 330); this.brk = R0.f(300, 620); this.rare = R0.f(900, 2000); this.sky = R0.f(200, 500); this.chat = null; this.last = {}; const r = new Rng(w.seed ^ 0xC1A); this.nextDia = w.name.includes('clawdia') ? 260 : r.f(45000, 150000); this.nextDia += cam; },
  run(k, ...a) { this.log.push(k); this.last[k] = W0.t; EV[k](...a); },
  pick(o) { const q = {}; let n = 0; for (const k in o) if (o[k] > 0 && !(W0.t - (this.last[k] ?? -1e9) < (GAP[k] || 7) * 60 / Math.max(1, this.luck))) { q[k] = o[k]; n++; } return n ? R0.w(q) : null; },
  go(o) { const k = this.pick(o); if (k) this.run(k); },
  step(dt) {
    const k = dt * this.luck, b = BIOMES_AT(), IN = q => q.includes(b), n = W0.P.night > .5, m = W0.st.mood, clear = W0.over < .35;
    // the sky does its own thing, study mode or not
    this.sky -= k; if (this.sky < 0) { this.sky = R0.f(420, 900); this.go({ star: n ? 5 : 0, birds: n ? 0 : 4, aurora: n && clear ? .9 : 0, constellation: n && clear ? .7 : 0, skylanterns: n && clear && ['bamboo', 'village', 'lake', 'market'].includes(b) ? .5 : 0, crane: !n && ['bamboo', 'lake'].includes(b) ? 3 : 0 }); }
    if (Cfg.study) { if (Clw.lost && W0.t > Clw.lost.at) { const h = Clw.lost.hat; Clw.lost.at = 1e12; foundHat('bird', h); } return; }
    if (['nap', 'inn'].includes(Clw.act) && Clw.a.night) { this.small -= k; if (this.small < 0) { this.small = R0.f(120, 300); this.go({ squirrel: 1, bunnies: 1, fox: 1.6, deer: b === 'forest' || b === 'birch' ? 3 : .5, wolf: n && IN('forest pass crystal') ? 1.2 : 0, cat: IN('village market') ? 2 : 0, mice: IN('village market') ? 1 : 0, train: b === 'lake' ? 1.4 : 0 }); } return; }
    if (Clw.act === 'walk' && !Clw.appt && !this.chat && Clock.shouldSleep()) { this.brk = R0.f(300, 600); return this.run('bed'); }
    if (Clw.wx > this.nextDia && Clw.act === 'walk' && !Clw.appt && !this.chat) { if (markNear(W0.cam + F.W + 46, 130)) { this.nextDia += 60; return; } this.nextDia = Clw.wx + R0.f(90000, 220000); this.run('clawdia'); this.small = Math.max(this.small, 20); this.talkT = Math.max(this.talkT, 40); this.mid = Math.max(this.mid, 40); return; }
    this.small -= k; this.mid -= k; this.brk -= dt; this.rare -= k; this.talkT -= k;
    if (Clw.act !== 'walk' || Clw.appt || this.chat || Clw.mode) return;
    if (Clw.lost && W0.t > Clw.lost.at) { Clw.lost.at = W0.t + 120; return this.run('findhat'); }
    const ice = W0.world.val(Clw.wx, 'ice') > .8, windy = Math.abs(W0.wind) + Math.abs(W0.gust) > .8, busy = W0.extras.some(o => Math.abs(o.x - Clw.wx - 20) < 50);
    if (this.rare < 0) { this.rare = R0.f(1500, 3000); this.small = 30; return this.go({ sleigh: n ? 3 : 0, ufo: n ? 2 : 1, fireworks: n && (b === 'village' || b === 'market') ? 4 : n ? 1 : 0, meteor: n && clear ? 2.5 : 0, aurora: n && clear ? 2 : 0, constellation: n && clear ? 1.6 : 0, skylanterns: n && clear ? (b === 'bamboo' ? 5 : ['village', 'lake', 'market'].includes(b) ? 2 : 0) : 0, yeti: b === 'pass' || b === 'forest' ? 4 : 1, parade: 3, segfault: 1, hatswap: 2.4 }); }
    if (this.brk < 0) { this.brk = R0.f(540, 960); this.small = 30; return this.go({ nap: (n ? 4 : 2) * (m === 'sleepy' ? 2 : 1), sit: 4, zen: 1.8, camp: WILD.includes(b) ? (n ? 4 : 1.4) : 0, laptop: 1.2 }); }
    if (this.mid < 0) { if (busy) return; this.mid = R0.f(260, 520); this.small = 26; return this.go(ice && R0.ok(.7) ? { skate: 3, slip: 1 } : { zoomies: m === 'bouncy' ? 5 : 2, snowman: 2, hatblow: Clw.hat ? (windy ? 1 : .15) : 0, treestar: b === 'lake' ? 0 : 1.4, train: b === 'lake' ? 4 : b === 'birch' ? 1 : 0, snowball: b === 'village' || b === 'market' ? 2.2 : .5, bunny: 3, dump: b === 'forest' ? 2.4 : .6, slip: .2, btc: Cfg.btc ? 1.3 : 0 }); }
    if (this.talkT < 0) { this.talkT = R0.f(240, 480); this.small = 24; return this.run('talk'); }
    if (this.small < 0) { this.small = R0.f(60, 130); return this.go({ hum: m === 'cheery' ? 4 : 2, content: 2, gaze: m === 'curious' ? 3 : 1.4, cocoa: Clock.groggy() > .1 ? 12 : 1.6, flake: .8, look: .6, sneeze: .4, yawn: Clock.groggy() > .1 ? 8 : m === 'sleepy' ? 1.6 : n ? .6 : .2, shiver: windy ? 1 : .15, skip: m === 'bouncy' ? 2 : .6, squirrel: IN('market lake') ? .4 : 1.2, bunnies: 1, fox: IN('forest birch') ? 1.3 : .4, snowfox: IN('pass lake crystal') ? 1.2 : 0, deer: IN('forest birch') ? 2 : b === 'pass' ? .8 : .2, moose: IN('forest pass lake') ? .6 : 0, wolf: n && IN('forest pass crystal') ? .8 : 0, otter: b === 'lake' ? 1.4 : 0, seal: b === 'lake' ? 1.2 : 0, raccoon: IN('village market') ? .8 : 0, dog: IN('village market birch') ? .7 : 0, sheep: b === 'pass' ? .9 : IN('village birch') ? .4 : 0, capy: b === 'bamboo' ? 1.4 : b === 'market' ? .4 : 0, mice: IN('village market') ? .7 : 0, cat: IN('village market') ? 1.6 : 0, goat: b === 'pass' ? 1.6 : 0, panda: b === 'bamboo' ? 3 : 0, crane: b === 'bamboo' && !n ? 2 : 0, headbird: Clw.hat ? .9 : .2, read: near(['sign'], 50, 420) ? 1.2 : 0 }); }
  },
};
