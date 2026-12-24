'use strict';
/* world: a seed becomes a style, a list of biomes, and chunks of scenery on six parallax layers.
   To add a biome: add an entry to BIOMES, give it a landmark, done. */
const ADJ = 'snowy frosty cozy sleepy twinkly toasty minty velvet hushed drifting mellow golden crispy tiny gentle dreamy woolly glowing silver quiet nippy starry fuzzy marshmallow cinnamon peppermint gingerbread icy moonlit chilly'.split(' ');
const ANI = 'otter badger fox owl bunny penguin moose lynx hedgehog squirrel reindeer wolf robin bear marten hare walrus seal crab yak gnu goose ferret mouse puffin stoat dormouse capybara goat beaver'.split(' ');
const ADJ2 = 'mossy rainy blooming buzzing leafy sunny breezy budding clover honey meadow muddy pollen dewy drizzly petal minty sprouting sleepy mellow lilac tulip daisy puddly fresh green gentle golden fuzzy cozy'.split(' ');
const ADJ3 = 'sunny salty sandy breezy toasty golden peachy melon lemon coconut sleepy hazy humid shady barefoot lazy sunburnt crispy beachy tidal stripy wobbly chilled frosted minty mango cherry firefly starry warm'.split(' ');
const randomName = (id = Season.now().id) => { const r = new Rng((Math.random() * 4294967296) >>> 0); return `${r.pick({ winter: ADJ, spring: ADJ2, summer: ADJ3 }[id])}-${r.pick(ANI)}-${r.i(10, 99)}`; };
const cleanName = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

const BIOMES = {
  village: { name: 'the village', back: { house: 6, pine: 3, oak: 1 }, gap: [1, 12], front: { pine: 5, bush: 2, oak: 1 }, frontStep: [40, 90], props: { snowman: 3, mailbox: 2, fence: 3, bench: 2, woodpile: 2, sled: 2, gifts: 1, sign: .8, barrel: 1 }, propStep: [34, 80], lamps: 118, mount: .8, hill: .8, tree: .6, row: { house: 3, pine: 5 }, wind: .7, path: 1 },
  forest: { name: 'the pine forest', back: { pine: 9, oak: .5, rock: .4 }, gap: [-16, 2], front: { pine: 4, bush: 3, stump: 1 }, frontStep: [40, 100], props: { log: 2, stump: 2, bush: 3, rock: 2, sign: .8, lantern: 1.6, sled: .3 }, propStep: [36, 90], mount: .6, hill: 1.1, tree: 1, row: { pine: 1 }, wind: .6, dark: 1 },
  birch: { name: 'the birch grove', back: { birch: 9, pine: 1, bush: 1 }, gap: [-8, 6], front: { birch: 3, bush: 3 }, frontStep: [40, 100], props: { berries: 4, stump: 2, log: 2, bench: 1, rock: 1, sign: 1, lantern: 1 }, propStep: [34, 90], mount: .7, hill: .7, tree: .7, row: { birch: 5, pine: 2 }, wind: .8 },
  lake: { name: 'the frozen lake', back: { pine: 2, reeds: 4, rock: 1, hut: 1.2, dock: 1.2 }, gap: [30, 80], front: { reeds: 2, rock: 1 }, frontStep: [80, 160], props: { reeds: 4, rock: 2, bench: .8, sign: .7, lantern: 1.2 }, propStep: [60, 130], mount: 1.05, hill: .7, tree: .8, row: { pine: 4, birch: 1 }, wind: 1.2, lake: 1, ice: 1 },
  pass: { name: 'the mountain pass', back: { bigrock: 5, pine: 3, rock: 1 }, gap: [2, 34], front: { rock: 3, dwarf: 3 }, frontStep: [50, 110], props: { cairn: 3, flags: 2.4, rock: 3, sign: .8, lantern: 1.4 }, propStep: [50, 110], mount: 1.7, hill: .5, tree: .35, row: { bigrock: 2, pine: 3 }, wind: 1.7 },
  market: { name: 'the winter market', back: { stall: 7, xmas: 2.4, house: 2 }, gap: [2, 14], front: { xmas: 1, strings: 0 }, frontStep: [90, 170], props: { gifts: 3, barrel: 2, snowman: 2, bench: 1.6, sign: .4, sled: 1 }, propStep: [40, 90], lamps: 132, strings: 96, mount: .7, hill: .7, tree: .5, row: { house: 4, pine: 2 }, wind: .4, path: 1 },
  crystal: { name: 'the crystal hollow', back: { pine: 5, crystal: 4, rock: 1 }, gap: [-6, 14], front: { crystal: 2, pine: 2 }, frontStep: [50, 120], props: { crystal: 5, rock: 2, sign: .6, cairn: 1 }, propStep: [34, 80], mount: 1.2, hill: .9, tree: .8, row: { pine: 4, crystal: 2 }, wind: .3, aurora: 1, dark: 1 },
  bamboo: { name: 'the bamboo valley', back: { bamboo: 10, teahouse: .9, torii: .8, rock: .5 }, gap: [-20, -2], front: { bamboo: 1.6, rock: 1, bush: 1 }, frontStep: [60, 130], props: { slantern: 4, rock: 1.6, bench: 1.3, sign: .5, cairn: .8 }, propStep: [46, 104], paper: 1, mount: 1.35, hill: 1, tree: .5, row: { bamboo: 7, pine: 1.2 }, wind: .6 },
};
const MARKS = { village: ['clock', 'church'], forest: ['servers', 'spring', 'bear'], birch: ['phone', 'globe'], lake: ['lighthouse'], pass: ['waterfall', 'observatory'], market: ['wheel', 'bigtree'], crystal: ['bigcrystal', 'portal'], bamboo: ['pagoda', 'onsen'] };
const NEXT = { winter: { village: { forest: 4, birch: 3, market: 3, lake: 2, bamboo: 1.2 }, forest: { village: 3, lake: 3, pass: 3, birch: 1, crystal: .9, bamboo: 1.6 }, birch: { lake: 3, village: 3, forest: 2, market: 1, bamboo: 1.6 }, lake: { forest: 3, village: 3, pass: 2, birch: 2, bamboo: 1.8 }, pass: { forest: 4, lake: 2, crystal: 1.6, village: 2, bamboo: 3 }, market: { village: 4, birch: 3, forest: 2, bamboo: 1 }, crystal: { forest: 3, pass: 2, birch: 2, bamboo: 1 }, bamboo: { pass: 3, lake: 3, village: 2, forest: 2 } } };
const SIGNS_SPRING = ['NO PLACE LIKE|127.0.0.1', '404|road not found', 'exit vim|3 km ahead', 'days since|last bug: 0', 'MERGE AHEAD', 'git pull over', '/home ->', '<- /dev/null', 'you are here|(probably)', 'free seeds|as in freedom', 'sudo ./road', 'no loitering|(naps ok)', 'it is always|DNS', 'you got this|<3', 'next exit:|dinner', 'cherry-pick|responsibly', 'bugs ahead|(real ones)', 'puddle depth:|undefined', 'pollen count:|overflow', 'bees at work', 'a snowman|was here', 'touch grass|here', 'fork in|the road', 'lawn.exe|has stopped', 'keep off|the grep', 'TODO:|smell flowers', 'ducks have|right of way', 'under construct-|ion since 1991', 'please do not|feed the gnu', 'slow down,|snails'];
const SIGNS_GINGER = ['do not lick|the houses', 'baked at|180 degrees', 'cookies are|accepted here', 'crumbs?|not a bug', 'sugar: the|root of joy', '404|diet not found', 'please wipe|your icing', 'made with|real butter'];
const SIGNS_CITY = ['wifi: ask|the pigeon', 'no parking|(no car)', 'one way:|forward', 'rent: yes', 'nap zone|22h to 7h', 'you are here|(probably)', '404|road not found', 'MERGE AHEAD', 'lost cat.|he is fine', 'mind the|segfault', 'pigeons have|root access', 'quiet please.|compiling'];
const SIGNS = ['NO PLACE LIKE|127.0.0.1', '404|road not found', 'TODO:|plow this road', 'beware of yeti|(he is shy)', 'exit vim|3 km ahead', 'days since|last bug: 0', 'works on|my sled', 'MERGE AHEAD', 'git pull over', '/home ->', '<- /dev/null', 'hot cocoa|1 token', 'you are here|(probably)', 'mind the|segfault', 'slow down,|penguins', 'free snow|as in freedom', 'Arch Village|pop. btw', 'sudo ./road', 'lost mitten?|try grep', 'no loitering|(naps ok)', 'under construct-|ion since 1991', 'it is always|DNS', 'snow angels|only', 'yellow snow|DEPRECATED', 'you got this|<3', 'next exit:|dinner', 'please do not|feed the gnu', 'cache only.|no credit'];

// layers that see further ahead than the road: [name, chunk width, how fast it moves, safety margin]
const LAYERS = [['main', 240, 1, 0], ['near', 260, 1.35, 0], ['row', 200, .5, 0], ['hill', 128, .2, 40], ['mtA', 128, .04, 260], ['mtB', 128, .09, 180]], FAR = ['hill', 'mtA', 'mtB', 'cloud'];
const BIG = ['house', 'stall', 'teahouse', 'torii', 'tower', 'shop', 'flowerstall'];
const PLACES = [], START = { spring: {}, summer: {} }, LEAVES = {};   // filled in places.js

function makeStyle(name) {
  const seed = hashStr(name), r = new Rng(seed), st = { seed };
  const roofs = r.pick([['#a8323e', '#2f6b6b', '#8a2f3a'], ['#2f5f7a', '#a8323e', '#3d4a80'], ['#7a3f6a', '#3f5a8a', '#a84a4a'], ['#c2683a', '#3f6b5a', '#8a4038'], ['#3d4a80', '#5a7aa8', '#2f6b6b'], ['#8a3a4a', '#b8803a', '#4a5a78']]);
  const woods = r.pick([['#8a5638', '#7a4a3a', '#9c6a48'], ['#6b4a4a', '#7a5a50', '#5f4240'], ['#a8744a', '#b8865a', '#946240'], ['#7c5a6a', '#8a6458', '#6a5060']]);
  Object.assign(st, {
    roofs, woods, trim: r.pick(['#f1e8dc', '#e0e8f0', '#5a3a30']), doors: r.shuffle(['#3f6fae', '#a8434a', '#4a7d5a', '#d08a3a', '#7a5aa8', '#2f6b6b']).slice(0, 3),
    tree: r.pick(TREE_PALS), treeShape: r.f(.7, 1.05), treeFat: r.f(.82, 1.2), treeSnow: r.f(.12, .9), timber: r.ok(.6), lights: r.f(.35, .85), lampKind: r.i(0, 2), benchC: r.pick([['#a87a52', '#7a5438'], ['#6a8a78', '#4a6656'], ['#a85a52', '#7c3e3a'], ['#7a86b0', '#565f88']]),
    nightTint: r.pick(['#1a2458', '#2c1c5c', '#0f3450', '#33204f', '#152f5c', '#12384a']), moonR: r.i(10, 15), moonC: r.pick(['#f3ead0', '#eef0f4', '#f6dcb8', '#dfe8fa']), phase: r.ok(.55) ? 0 : r.pick([-.75, .75, -.55, .55]),
    snow: r.f(.22, .8), wind: r.f(.1, .75) * (r.ok(.75) ? -1 : 1), flake: r.i(0, 2), hat: r.w({ knit: 5, santa: 3, beanie: 2, bobble: 2, ushanka: 2, antlers: 2, elf: 2, tophat: 1.2, earmuffs: 2, headphones: 2, tree: 1, bow: 1, frog: 1.2, wizard: 1, mushroom: 1, party: .6 }),
    start: r.w({ village: 6, forest: 2, birch: 2, market: 2, lake: 1 }), hour: r.f(18.8, 21.5), mood: r.w({ cheery: 3, sleepy: 2, curious: 2, bouncy: 2 }),
  });
  const cr = r.pick([[['#e0fbff', '#8fe6f5', '#4fb8dc', '#2f7fb8'], [.35, .85, 1]], [['#f6e6ff', '#cf9cf5', '#9a62d8', '#6a3aa8'], [.75, .45, 1]], [['#e4ffe9', '#8ff0b4', '#46c48a', '#2a8a6a'], [.35, 1, .6]], [['#ffe6f0', '#ff9cc4', '#dc5a98', '#a03a74'], [1, .4, .7]]]);
  st.crystal = cr[0]; st.altLight = cr[1]; st.aurora = r.pick([['#5af0b0', '#7a6af0'], ['#4ae0d0', '#b05ae0'], ['#8af07a', '#3aa0f0'], ['#f07ab8', '#6a7af0']]);
  st.stars = Array.from({ length: r.i(70, 130) }, () => ({ x: r.n(), y: r.n() ** 1.3, f: r.f(.4, 2.2), p: r.f(0, 6), d: r.f(0, .35), k: r.ok(.14) ? 1 : 0, c: r.pick(['#ffffff', '#dfe6ff', '#ffeecb', '#cfe8ff']) }));
  // (new things go here, at the very end: earlier random calls decide what everybody's saved worlds look like)
  st.blooms = r.pick(FLOWERS); st.bloomI = FLOWERS.indexOf(st.blooms); st.pollen = r.w({ none: 12, some: 73, drama: 15 });
  st.hat2 = r.w({ straw: 4, flowercrown: 4, bucket: 3, bee: 3, flowerpot: 2.4, frog: 2, mushroom: 1.4, headphones: 2, bow: 1, tophat: 1, party: .5, wizard: .8 });
  st.crush = name.includes('love') ? 'love' : r.w({ cold: 3, shy: 4, love: 3 }); st.crushN = r.f(.5, 2.4);   // how he feels about Clawdia, and how long until they meet again
  st.sun = name.includes('goblin') ? 'goblin' : r.w({ love: 40, mixed: 35, goblin: 25 });   // what he makes of the sun: one Clawd in four is a goblin
  st.hat3 = r.w({ straw: 4, shades: 4, bucket: 3, melon: 3, captain: 2.4, paperboat: 2.4, flowercrown: 1.4, bee: 1.2, frog: 1.2, headphones: 1.6, party: .4, tophat: .7 });
  return st;
}

class World {
  // sea = { id, g, heat }: which season this road is in, how green and how summery it is (season.js)
  constructor(name, sea = Season.now()) {
    if (SUMMER_ONLY.some(k => name.startsWith(k + '-'))) sea = { id: 'summer', g: 1, heat: 1, hold: 1 };   // a world called beach-something is always on holiday
    this.seed0 = hashStr(name); this.segs = []; this.cache = new Map(); this.old = null; this.start(name, sea);
    const b = name.includes('bamboo') ? 'bamboo' : PLACES.find(k => name.startsWith(k + '-')) || this.first(), at = ALIAS[b] || b; this.push(-900, 900 + this.r.i(0, 500), at); this.segs[0].mx = 640;
  }
  start(name, sea) { this.name = name; this.sea = sea; this.st = makeStyle(name); this.seed = this.st.seed; this.r = new Rng(this.seed ^ 0x5a5a); }
  first() { return this.sea.id === 'winter' ? this.st.start : new Rng(this.seed ^ 0x3c3c).w(START[this.sea.id]); }
  // every stretch of road carries its own style, seed and greenness, so two worlds can share one road
  push(x0, x1, b, o = {}) { const g = this.sea.g, heat = this.sea.heat || 0, s = { x0, x1, b, mark: this.r.pick((g >= .5 && ((heat >= .5 && SUMMER_MARKS[b]) || SPRING_MARKS[b])) || MARKS[b]), mx: -1e9, st: this.st, seed: this.seed, g, heat, ...o }; this.segs.push(s); return s; }
  grow(x) {
    if (this.segs[this.segs.length - 1].x1 < x + 3000 && !Cfg.season && !this.sea.hold) Object.assign(this.sea, Season.now());   // the calendar moves on, even on a road that's open for days
    while (this.segs[this.segs.length - 1].x1 < x + 3000) {
      const p = this.segs[this.segs.length - 1], T = NEXT[this.sea.id], from = T[p.via || p.b] ? p.via || p.b : this.first(), b = this.r.w(T[from]), len = this.r.i(...(BIOMES[b].len || [1300, 2500])), s = this.push(p.x1, p.x1 + len, b); s.mx = p.x1 + rnd(len * this.r.f(.4, .65));
    } if (this.segs.length > 30) this.segs.splice(0, 10);
  }
  // cuts the road off at x and lays a different one from there: another world, another season, or just one special place.
  // far things (hills, mountains) are already in view long before the road gets there, so each layer changes over beyond its own edge
  bend(x, { name, sea, b, len, mark, via } = {}) {
    const edge = {}; if (W0.world !== this) return; for (const [k, N, p, m] of LAYERS) edge[k] = p === 1 ? 0 : ((fl((W0.cam * p + F.W + 120) / N) + 1) * N + m - 130) / p + 130;
    x = Math.max(x, (fl((W0.cam + F.W + 120) / 240) + 1) * 240); this.grow(Math.max(x, ...Object.values(edge)) + 1200); this.old = { segs: this.segs.slice(), edge, prev: this.old, till: Math.max(x, ...Object.values(edge)) };
    this.segs = this.segs.filter(s => s.x0 < x); const last = this.segs[this.segs.length - 1] = { ...this.segs[this.segs.length - 1], x1: x }; if (last.mx > x - 120) last.mx = -1e9;
    if (name) this.start(name, sea || Season.now()); const p = this.push(x, x + (len || this.r.i(1300, 2500)), b || this.first(), { via }); p.mx = x + rnd((p.x1 - x) * .55); if (mark) p.mark = mark;
    for (const k of [...this.cache.keys()]) { const [l, i] = k.split(':'), L = LAYERS.find(q => q[0] === l); if (L && this.roadX(l, +i + 1) > Math.max(x, edge[l])) this.cache.delete(k); } return p;
  }
  roadX(layer, i) { const L = LAYERS.find(q => q[0] === layer); return L ? (L[2] === 1 ? i * L[1] : (i * L[1] - 130) / L[2] + 130) : 0; }
  list(x, layer) { let o = this.old; if (!o || !layer) return this.segs; if (x >= (o.edge[layer] || 0)) return this.segs; while (o.prev && x < (o.prev.edge[layer] || 0)) o = o.prev; return o.segs; }
  seg(x, layer) { this.grow(x); const L = this.list(x, layer); for (const s of L) if (x < s.x1) return s; return L[L.length - 1]; }
  prop(s, key) { if (key === 'g' || key === 'heat') return s[key]; const v = lookOf(s.b, s.g, s.heat)[key] || 0; return key === 'ice' ? v * (1 - smooth(.15, .6, s.g)) : v; }
  // blend of a numeric biome property around borders
  val(x, key, w = 150, layer) {
    if (this.old && W0.cam > this.old.till) this.old = null; const s = this.seg(x, layer), L = this.list(x, layer), i = L.indexOf(s), v = this.prop(s, key), n = L[i + 1], p = L[i - 1];
    if (n && x > s.x1 - w) return lerp(v, this.prop(n, key), .5 * smooth(s.x1 - w, s.x1, x)); if (p && x < s.x0 + w) return lerp(this.prop(p, key), v, .5 + .5 * smooth(s.x0, s.x0 + w, x)); return v;
  }
  // the same for a far layer, which also has to glide from the old road to the new one
  far(x, key, layer) { const o = this.old, e = o && o.edge[layer]; if (!e || x < e || x > e + 900) return this.val(x, key, 150, layer); return lerp(this.val(e - 1, key, 150, layer), this.val(x, key, 150, layer), smooth(e, e + 900, x)); }
  pickB(x, r, layer) { const s = this.seg(x, layer), L = this.list(x, layer), i = L.indexOf(s), n = L[i + 1], p = L[i - 1], w = 170; if (n && x > s.x1 - w && r.ok(.5 * smooth(s.x1 - w, s.x1, x))) return n.b; if (p && x < s.x0 + w && r.ok(.5 * (1 - smooth(s.x0, s.x0 + w, x)))) return p.b; return s.b; }
  get(layer, i) { const k = layer + ':' + i; let c = this.cache.get(k); if (!c) { const s = this.seg(this.roadX(layer, i + .5), layer === 'main' || layer === 'near' ? undefined : layer); this.here = s; c = this['gen_' + layer](i, new Rng(hash(FAR.includes(layer) ? this.seed0 : s.seed, layer.charCodeAt(0), layer.length, i))); this.here = null; this.cache.set(k, c); if (this.cache.size > 90 + (F.W >> 4)) { const f = this.cache.keys().next().value; this.cache.delete(f); } } else { this.cache.delete(k); this.cache.set(k, c); } return c; }

  look(b) { return lookOf(b, this.here ? this.here.g : 0, this.here ? this.here.heat : 0); }
  make(kind, r, x, arg) {
    const seg = this.here || this.seg(x || W0.cam + F.W), st = seg.st, g = seg.g, heat = seg.heat || 0; let o; if (g > .45) kind = LEAFY[kind] || kind; if (heat > .45) kind = SUMMERY_KIND[kind] || kind;   // no pines once it's warm
    Spr.track = g > 0; Spr.warm = g > .45;
    switch (kind) {
      case 'house': o = house(r, st); break; case 'pine': o = pine(r, st, { snow: clamp(st.treeSnow + r.f(-.15, .15), .05, 1) }); break; case 'dwarf': o = pine(r, st, { h: r.i(18, 28), tiers: 2 }); break;
      case 'oak': o = oak(r, st); break; case 'birch': o = birch(r, st); break; case 'bush': o = bush(r, st); break; case 'berries': o = bush(r, st, 1); break; case 'rock': o = rock(r, st); break; case 'bigrock': o = rock(r, st, 1); break;
      case 'crystal': o = crystal(r, st); break; case 'xmas': o = xmasTree(r, st); break; case 'stall': o = stall(r, st); break; case 'hut': o = iceHut(r, st); break; case 'dock': o = dock(r); break; case 'reeds': o = reeds(r); break;
      case 'snowman': o = g > .35 ? KINDS.meltman(r) : snowman(r, st); break; case 'mailbox': o = mailbox(r); break; case 'fence': o = fence(r); break; case 'bench': o = bench(r, st); break; case 'woodpile': o = woodpile(r); break; case 'sled': o = sled(r); break; case 'gifts': o = gifts(r); break; case 'barrel': o = barrel(r); break;
      case 'log': o = log(r); break; case 'campfire0': o = campfire(); break; case 'inn': o = inn(r, st); break; case 'bamboo': o = bamboo(r, st); break; case 'torii': o = torii(r); break; case 'slantern': o = stoneLantern(r); break; case 'paper': o = paperLanterns(r); break; case 'teahouse': o = teahouse(r, st); break; case 'btc': o = sign(r, st, Btc.lines()); break; case 'stump': o = stump(r); break; case 'lantern': o = lanternPost(r); break; case 'cairn': o = cairn(r); break; case 'flags': o = flags(r); break; case 'lamp': o = lamp(r, st); break; case 'strings': o = stringLights(r); break;
      case 'sign': o = sign(r, st, r.pick(g < .5 ? SIGNS : this.here && this.here.b === 'city' ? SIGNS_CITY : heat < .5 ? SIGNS_SPRING : this.here && ['beach', 'swim'].includes(this.here.b) ? SIGNS_BEACH : SIGNS_SUMMER)); if (this.here && this.here.b === 'ginger') o = sign(r, st, r.pick(SIGNS_GINGER)); break; default: o = (KINDS[kind] || LANDMARK[kind])(r, st, g, arg, heat); if (o.note) o.s2 = sign(r, st, o.note).s;
    }
    Spr.track = Spr.warm = false; if (g > .45 && (kind === 'house' || kind === 'inn')) o.bulbs = []; if (g > 0) { if (o.still) o.s.un = null; else melt(o.s, g); if (o.s2) melt(o.s2, g); if (LEAVES[kind]) LEAVES[kind](o, st, g, x); }
    o.kind = kind; o.x = x; o.ph = r.f(0, 9); return o;
  }
  wet(x) { return this.val(x, 'deep', 170) > .03; }   // only things that float stand in the sea
  gen_main(i, r) { // the row right behind the road
    const N = 240, x0 = i * N, out = [], put = (k, x, by, z) => { const o = this.make(k, r, fl(x)); o.by = by; o.z = z; if (o.afloat || !this.wet(x)) out.push(o); return o; };
    let gapA = 1e9, gapB = 1e9; const s = this.seg(x0 + N / 2);
    for (const q of this.segs) if (q.mx >= x0 && q.mx < x0 + N) { const o = put(q.mark, q.mx, ['spring', 'onsen'].includes(q.mark) ? 5 : 1, ['spring', 'onsen'].includes(q.mark) ? 1 : 0); gapA = q.mx - o.s.w / 2 - 6; gapB = q.mx + o.s.w / 2 + 6 + (o.s2 ? 50 : 0); }
    let x = x0; while (x < x0 + N) {
      const b = this.look(this.pickB(x, r)), k = r.w(b.back), o = this.make(k, r, 0), w = o.s.w;
      if (x + w > x0 + N + 8 && BIG.includes(k)) { x += 14; if (r.ok(.6)) put(b.name === 'the bamboo valley' ? 'bamboo' : b.pave ? 'bin' : 'pine', x, 1, -1); x += 14; continue; }
      if (x + w > gapA && x < gapB) { x = gapB; continue; }
      o.x = fl(x + w / 2); o.by = 1; o.z = BIG.includes(k) ? 0 : -1 + r.n() * .5; if (o.afloat || !this.wet(o.x)) out.push(o); x += Math.max(8, w + r.i(...(k === 'teahouse' || k === 'torii' ? [0, 8] : b.gap)));
    }
    x = x0 + r.i(0, 30); while (x < x0 + N) { const b = this.look(this.pickB(x, r)); if ((x < gapA || x > gapB) && r.ok(.75)) put(r.w(b.front), x, 2, 1); x += r.i(...b.frontStep); }
    x = x0 + r.i(4, 40); while (x < x0 + N) { const b = this.look(this.pickB(x, r)); if (x < gapA || x > gapB) put(r.w(b.props), x, r.i(3, 4), 2); x += r.i(...b.propStep); }
    for (let lx = x0 + 50; lx < x0 + N; lx += 120) { const b = this.look(this.pickB(lx, r)); if (b.lamps) put('lamp', lx, 4, 3); }
    if (BIOMES[s.b].paper && r.ok(s.b === 'sakura' ? .4 : .6)) { const lx = x0 + r.i(60, 180); if (lx + 48 < gapA || lx - 48 > gapB) put('paper', lx, 3, 2.5); }
    if (this.look(s.b).arbor) for (const ax of [40, 120, 200]) put(BIOMES[s.b].arbor, x0 + ax, 3, 2.5);
    if (BIOMES[s.b].strings) { put('strings', x0 + 60, 3, 2.5); put('strings', x0 + 180, 3, 2.5); }
    return out.sort((a, b) => a.z - b.z || a.by - b.by);
  }
  gen_row(i, r) { // hazy second row, half speed
    const N = 200, x0 = i * N, out = []; let x = x0; while (x < x0 + N) { const b = this.look(this.pickB((x - 130) / .5 + 130, r, 'row')), k = r.w(b.row), o = k === 'pine' ? this.rowPine(r) : this.make(k, r, 0); o.x = fl(x + o.s.w / 2); o.by = 0; out.push(o); x += o.s.w * (k === 'house' ? 1.05 : .62) + r.i(0, b.lake ? 26 : 12); } return out;
  }
  rowPine(r) { const { st, g, heat } = this.here; if (g > .45) return { ...KINDS.tree(r, st, g, null, heat), kind: 'tree', ph: 0 }; Spr.track = g > 0; const o = { ...pine(r, st, { h: r.i(30, 58) }), kind: 'pine', ph: 0 }; Spr.track = false; melt(o.s, g); return o; }
  gen_near(i, r) { // bits of foreground that slide past in front of the camera
    const N = 260, out = [], lk = this.look(this.here.b); if (lk.pave || lk.sand || this.val(this.roadX('near', i + .5), 'sand', 300) > .05) return out; let x = i * N + r.i(0, 80); while (x < (i + 1) * N) { const w = r.i(40, 110), h = r.i(4, 9), s = new Spr(w, h + 12, w >> 1, h), sd = r.i(0, 1e6); for (let k = 0; k < w; k++) { const t = Math.sin(Math.PI * (k + .5) / w) ** .7 * h * (.8 + noise(k / 9, sd) * .3); for (let y = fl(h - t); y < h + 12; y++) { const d = y - (h - t); const e = d < 1.5 ? 0 : clamp(fl(1 + d / 4 + bay(k, y)), 1, 4), g = this.here.g; s.put(k, y, g > 0 && patchTile[(y * 3 & 63) * 256 + (k + sd & 255)] < g * 1.25 - .12 ? GRASS[Math.min(4, e + 1)] : SNOW[e]); } } const n = r.i(0, 6); for (let k = 0; k < n; k++) { const gx = r.i(fl(w * .25), fl(w * .75)), gh = r.i(3, 6); const tx = gx + r.i(-2, 2), c = r.ok(.5) ? '#8a7650' : '#5b6e58', g = this.here.g; s.line(gx, h - 2, tx, h - 2 - gh, g > .4 ? '#4f7a3c' : c); if (g > .3 && h01(gx, sd) < g) { const q = this.here.st.blooms[k % 3], y = h - 3 - gh + 1; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) s.put(tx + a, y + b, q); s.put(tx, y, '#ffe25c'); } } out.push({ s, x: x + (w >> 1), by: r.i(2, 7) }); x += w + r.i(30, 190); } return out;
  }
  gen_mtA(i) { return this.mount(i, .04, 74, 46, 1.15, 11, 'mtA'); }
  gen_mtB(i) { return this.mount(i, .09, 52, 25, .72, 12, 'mtB'); }
  mount(i, p, cs, base, slope, sd, layer) {
    const N = 128, h = 128, s = new Idx(N, h), S = this.seed0 + sd;
    for (let k = 0; k < N; k++) {
      const lx = i * N + k; let best = 0, bp = 0, bh = 0; const c0 = fl(lx / cs);
      for (let c = c0 - 2; c <= c0 + 2; c++) { const px = (c + .2 + .6 * h01(c, S)) * cs, amp = this.far(Math.max(-800, (px - 130) / p + 130), 'mount', layer), ph = base * (.55 + .75 * h01(c, S, 1)) * lerp(1, amp, .85), v = ph - Math.abs(lx - px) * slope * (.75 + .5 * h01(c, S, 2)); if (v > best) { best = v; bp = px; bh = ph; } }
      best = Math.max(best, 6 * Math.min(1, this.far(Math.max(-800, (lx - 130) / p + 130), 'mount', layer) * 4)) + (noise(lx / 3, S + 7) - .5) * 3.2; const top = fl(h - best);
      for (let y = Math.max(0, top); y < h; y++) {
        const d = y - (h - bh), side = lx < bp + (noise(y / 3.2, S + c0) - .5) * 8 + d * .12, cap = d < bh * .34 + (noise(lx / 2.4, S + 3) - .5) * bh * .3, low = (h - y) / 26;
        s.set(k, y, low < 1 && low < bay(lx, y) * .95 ? 5 : cap ? (side ? 3 : 4) : side ? 1 : 2);
      }
    }
    return s;
  }
  gen_hill(i, r) { // rolling treeline
    const N = 128, h = 60, s = new Idx(N, h), S = this.seed0 + 21, B = x => this.far(Math.max(-800, (x - 130) / .2 + 130), 'hill', 'hill'), D = x => this.far(Math.max(-800, (x - 130) / .2 + 130), 'tree', 'hill'), g = x => 7 + noise(x / 38, S) * 13 * B(x) + noise(x / 11, S + 1) * 2;
    for (let k = 0; k < N; k++) { const lx = i * N + k; for (let y = fl(h - g(lx)); y < h; y++) s.set(k, y, y < h - g(lx) + 1.4 ? 4 : (h - y) / 13 < bay(lx, y) ? 3 : 1); }
    for (let c = fl(i * N / 5) - 3; c < (i + 1) * N / 5 + 3; c++) { if (h01(c, S, 5) > D(c * 5)) continue; const cx = c * 5 + h01(c, S, 6) * 5, th = 8 + h01(c, S, 7) * 13, by = h - g(cx) + 2; if (this.here && this.here.g > .45) { const R = th * .46; for (let y = -R; y <= R; y++) for (let x = -R * 1.1; x <= R * 1.1; x++) { const e = (x / R / 1.1) ** 2 + (y / R) ** 2; if (e > 1 - h01(fl(x), fl(y), c) * .3) continue; s.set(fl(cx + x) - i * N, fl(by - R - 1 + y), -x * .6 - y > R * .5 && h01(fl(x), fl(y), c + 1) < .7 ? 2 : x + y > R * .7 ? 3 : 1); } for (let y = 0; y < 4; y++) s.set(fl(cx) - i * N, fl(by - y), 1); continue; }   // round trees on warm hills
      for (let y = 0; y < th; y++) { const q = y / th, hw = .5 + q * th * .24 + ((y % 4) / 4) * 1.3; for (let x = fl(cx - hw); x < cx + hw; x++) s.set(x - i * N, fl(by - th + y), (x < cx - hw + 1.2 && h01(x, y, c) < .5) || y < 1 ? 2 : 1); } }
    return s;
  }
  gen_cloud(i, r) { const o = {}; for (const [k, p] of [['puffs', .62], ['flat', .5], ['cumulus', .66]]) { const s = cloudSpr(r, k), q = { s, x: r.i(0, 60), y: r.n(), t: r.n() }; o[k] = r.ok(p) ? q : null; } return o; }
}
