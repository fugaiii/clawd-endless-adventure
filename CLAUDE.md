# Clawd's endless adventure: project memory

A cozy, endless pixel-art walk. Clawd (the orange Claude Code mascot) strolls along a road and you watch, mostly while studying.
Winter, spring and summer are finished. **Next up: autumn, and a few more summer places** (see "What's next"). Read `docs/history.md` for the full story, every bug and every request.

- **Live:** https://fugaiii.github.io/clawd-endless-adventure/ (GitHub Pages, deploys from `main`, about a minute after a push)
- **Repo:** fugaiii/clawd-endless-adventure. The owner asked for pushes straight to `main`.
- **Second copy:** a public claude.ai artifact titled "Clawd's endless adventure", owned by the same person. Find it by title in their artifact list. Both copies get every update (see "Shipping").

## The idea
- Watched, not played. It has to be something you can study next to for hours: calm, slow, never annoying.
- Every open rolls a new random world. A world is just a name (`snowy-otter-42`), and `#name` in the link brings it back.
- Minecraft-like biomes that fade into each other. Houses, trees, weather, palette, hat and mood all come from the seed.
- Surprises are special because they are rare.

## What the owner cares about (these were all corrections at some point)
1. **Clawd's look is sacred.** Official style: 16x12 orange block, two black eyes and nothing else on the face, stubby 4x4 arms, four legs, whole-pixel motion. No mouth, no tints, no long stretchy arms. No blush either, except around Clawdia (the owner asked for that one): the official one, a pale 2x1 dash one pixel under each eye (`blushOn`), hers is pink. **His eyes never change size when he looks at her, and no hat ever covers them** (`drawHat` puts them back on top).
2. **Rare means rare.** The first version had far too many events. When unsure, make it rarer.
3. **No speech for bodily functions** (yawning, sneezing, shivering, freezing).
4. **Dialogue is lowercase and dry, but keeps its punctuation:** "?" on questions, "..." on trailing off, a full stop otherwise. Humour: Linux ("I use Arch, btw."), GNU and Linus jokes, coding, memes, wholesome.
5. **Hats need volume, but they fit him**: a crown as wide as his head (16), a thick brim one pixel wider on each side (18), three tones, a shadow on his forehead, not too tall. The first ones were too flat, the second ones too big. The blue knit one and the Santa hat are traced from the official art, leave them alone. No Christmas hats, scarves, wreaths or lights in spring (`XMAS`, `Spr.warm`).
6. **Clawdia** (pink) is VERY rare and background only. World name `clawdia` shows her quickly.
7. **Naps fit the place:** logs in woods, benches near people, an inn in town where we wait outside. A blanket only sometimes.
8. **Nothing stands in his lane.** He walks at `by` 9, `z` 5. Things he passes need a smaller `by` and `z`, or he walks through them.
9. **The bar looks like Claude Code's status line** and must never change size while you watch.
10. **Study mode is absolute:** no stopping, no signs, no talking. Switched on in the middle of anything, he walks again within about 4 seconds (`Clw.settle`).
11. **Sound must match the picture.** Footsteps play when a drawn foot lands (`Clw.draw`), short and soft, no delay. Synthetic steps sounded like a robot.
12. PC is the main screen, but they often watch on an Android phone. Check both.
13. **Poking:** pokes 1 to 5 never stop him, only his face and words change. The 6th stops him, the 7th sends him off. He forgets: 20 quiet seconds, then one poke every 15 (`Clw.cool`, real time). **Asleep, 5 pokes wake him** (`Clw.stir`): he mumbles twice, opens one eye, hides under the blanket (or turns his back), gets up. At the inn you knock on the door or his window. From 6 am on he stays up, before that he gives you 40 minutes and goes back to bed (`Clock.rouse`, saved in `Cfg.woke` and `Cfg.up`). The owner wants lots of different lines: `Poke.fresh` lets every line have its turn before one repeats.
14. **Animals must be seen.** They stand or run in front of the trees (`animal()` puts them at `z` 2.7), never behind. They wear colours that show up on snow and have a shadow.
15. **No empty gaps in the settings.** Messages (`UI.note`) borrow the stats line and give it back. That line sits below the scrolling part (`#foot` in `#fold`), so nothing slides behind it and it needs no background: the owner noticed the darker bar on the see-through panel.
16. **The live bitcoin price costs the viewer's own Claude usage** inside claude.ai: only on a click, once a day at most, never retried by itself. On GitHub Pages it is a free public API.
17. **Speech bubbles stand still and stay low.** Never up and down with his steps, and right above whoever talks. An answer replaces the line before it instead of being stacked on top. Friends talk beside him if there's room, over his hat if not (`Bubbles`, `dev/bubble.js` checks both).
18. **Nobody teleports.** Clawd moves into a pose and out of it again. Zen is the official emoji frame by frame (`ZEN`, `ZEN_IN`, `ZEN_BREATH`, `ZEN_OUT`) and lasts 45 to 80 seconds.
19. **Small friends come to him** (`hopIn`), they don't wait on the road like statues.
20. **Every season keeps to itself.** No pines in spring and summer (`LEAFY`), and tips, signs, verbs, songs and small talk know the season (`TIPS.winter`, `SIGNS_SUMMER`, `VERBS3`, ...). "yellow snow is deprecated" next to a tulip was a bug report.
21. **Nothing on his face, really nothing:** the sunglasses sit on top of his head, and wind lines or anything else drawn near him go around him. A white dash across his face reads as a mouth.

## How it works
Plain HTML, CSS and JavaScript. No build step, no libraries. Classic scripts sharing globals, loaded in this order:

| File | What it holds |
|---|---|
| `js/core.js` | seeded random (`Rng`, `hash`, `h01`, `noise`), colours, `Spr` sprites, two pixel fonts, `F` (the software renderer: albedo + light id per pixel, then ambient, lamps and dithering) |
| `js/season.js` | which season it is, melting, ground tiles and colours |
| `js/clawd.js` | Clawd ported from clawd-400: `clawd(f, {view, eyes, la, ra, legs...})`, `HATS`, `ITEMS` he holds |
| `js/scenery.js` | generators for trees, houses, props, `LANDMARK`s |
| `js/critters.js` | animals (ASCII art) and townsfolk |
| `js/sky.js` | time-of-day palettes (`KEYS`), moon, `Clouds`, `AURORAS`, real `CONST`ellations |
| `js/world.js` | `BIOMES`, `NEXT` (which biome follows which), `MARKS`, `SIGNS`, `makeStyle(seed)`, chunk generation |
| `js/places.js` | leaves, blossoms, meadow, hike, lookout, city: `KINDS`, spring `BIOMES`, `NEXT`, `MARKS` |
| `js/summer.js` | leafy trees, the beach, `Shore` (tide, open water), `Deep` (the deep forest), sunflowers, `SUMMER_LOOK`, `NEXT.summer` |
| `js/scene.js` | paints a frame back to front, snowflakes, speech `Bubbles`; `W0` is the world state |
| `js/clock.js` | the viewer's clock, Clawd's bedtime, the bitcoin price |
| `js/acts.js` | `ACTS`: everything Clawd does; `Clw` is Clawd; `seated()` handles getting on and off things |
| `js/events.js` | `TALK` (dialogue), `EV` (events), `GAP` (minutes before a repeat), `Dir` (decides what happens when) |
| `js/poke.js` | everything he says and does when you tap him, awake (`SAY`, and `SAY_ACT`, `SAY_AT`, `SAY_HAT` for what he's doing, where, wearing what) or asleep (`SLEEP`) |
| `js/audio.js` | `TRACKS`, music, sound effects |
| `js/ui.js` | the bar, settings (`Cfg`), pause, tips, `VERBS`, `UNITS`, `CONTEXT` |
| `js/spring.js` | rain, puddles, petals, pollen, raincoat and umbrella, spring animals and small talk |
| `js/love.js` | Clawdia and `Crush` |
| `js/train.js` | the station, the ride (`Train`), the sunset `Lookout` |
| `js/moves.js` | the official claude.dev animations, redrawn from the owner's recordings: hello, skating and spinning, present, rainbow, heart, rose, basket, fishing, sparkler, `lean`, `bashful`, `blushOn`, and `Bow` (the rainbow in the sky) |
| `js/heat.js` | summer: `Sun` (his mood about it), `Swim` and `RINGS`, tub of ice cream, digging in, sandcastle, hissing, shade, fan, beach animals, summer talk, `Heat` (when it happens) |
| `js/dev.js` | `Dev`, the secret menu: tap the invisible button top left five times |
| `js/main.js` | sizing, weather, the 30 fps loop, `window.road` console toys |

Good to know:
- Pixel alpha is a material: 255 lit, 254 always glows, 253 window, 252 paper lantern.
- Actor layers: `sky` is behind the clouds, `air` in front of them, `far` behind the trees, none = on the road.
- `spot(x, w)` finds a place off screen where clearing scenery (`clearSpot`) won't make something vanish that's already in view. `free()` = he's walking, has no appointment and it isn't study mode: ask it before he speaks or stops for a visitor.
- Use `later(seconds, fn)`, never `setTimeout`, in events. It respects pausing and world changes.
- `Clouds.force = 'cumulus'`, `road.play('sleigh')`, `road.hour(7)`, `road.step(60)` in the browser console help while testing.
- Special world names: anything containing `bamboo` starts in the bamboo valley, `clawdia` brings Clawdia every few minutes, `clawdia-love-1` shows all her scenes one after another, rose first.
- `lean`, `bashful` and friends must return `lh` and `rh` like `clawd()` does, or his umbrella has no hand to be in (`dev/wear.js` tries every pose with every outfit).
- All files share one global scope: check that a new `const` isn't taken (`SPIN` and `RED` were).
- Changing the order or number of random calls in `makeStyle` changes everybody's saved worlds. Append, don't insert.
- Settings live in localStorage under `clawd-road`. Old values must still load.
- `make()` calls every kind as `(r, st, g, arg, heat)`. A kind with a fifth parameter of its own gets a number there: that broke the cherry grove once.
- **Dev menu** (`js/dev.js`): a new `EV` shows up under "sky, rare" by itself. Give it a name in `LABEL`, a spot in `GROUPS`, and if it needs a place, an hour or a season, a line in `NEED`. It never changes the viewer's settings.

**To add a biome:** sprites in `scenery.js`, a `case` in `World.make`, an entry in `BIOMES`, `MARKS` and `NEXT`, a seat in `SEAT` (`events.js`), optional critters, dialogue (`b: 'name'`, and `SAY_AT` in `poke.js`) and events.
**To add an animal:** ASCII art in `ART` and colours in `COATS` (`critters.js`), `HEIGHT`, an `EV` entry, a weight in `Dir.step` and a `GAP` (`events.js`), then `node dev/animals.js name`.

## Testing (do this before shipping, the owner asked for thorough testing)
Needs Playwright with Chromium. Serve the folder first: `python3 -m http.server 8791`

- `node dev/fuzz.js 1` (several seeds in parallel), `node dev/soak.js '["name", 3, {}, null]'`, also with `{"study":1}` (must report 0 stops and 0 bubbles) and `{"real":1}`
- `node dev/bar.js` for the bar, `node dev/steps.js` for footstep sync, `node dev/ui.js` for the settings on a phone and a PC
- `node dev/poke.js` for poking and waking him up, `node dev/study.js` for study mode from every situation (also bedtimes for a year in three time zones), `node dev/animals.js` for how long you can really see each animal, `node dev/net.js` for paid lookups and downloads (all faked), `node dev/leaks.js` for memory, `node dev/bubble.js` for jumping bubbles, `node dev/wear.js` for hats, coats and umbrellas in every pose, `node dev/season.js` for the calendar in seven time zones and changing seasons by hand, `node dev/summer.js` for pines, tips, goblins and the sea, `node dev/menu.js` presses every button in the dev menu
- All of them take another port: `PORT=8792 node dev/fuzz.js 1`. Each needs about a minute or less, so run a few side by side
- `node dev/shots.js ... out.png` for whole screens, `node dev/closeup.js` for a film strip of any act or event, then LOOK at the picture. Most visual bugs were only found that way.

Claude can't hear audio: measure what can be measured and say so.

## Shipping
1. Commit and push to `main`, wait for Pages, then compare the live files.
2. Update the artifact with the same files (`index.html`, `CREDITS.txt`, `js/`, `sfx/`, `music/`, `font/`). It declares one capability, `sample` with web search, for the live bitcoin sign. Only changed files need sending. On GitHub Pages the price comes from Coinbase instead.
3. No model names in commits. The README's last line stays "Made by fugaiii with Claude Code".
4. This repo is public: nothing private in it.

## Seasons (winter, spring and summer are finished)
- `heat` is the second number next to `g`: 0 spring, 1 high summer, also per stretch of road (`seg.heat`, `W0.heat`). `isSpring()` only means "no snow", so it's true in summer too. `isSummer()` and `Season.id()` tell them apart.
- `g` = how green: 0 deep winter, 1 full spring, in between melting snow and first flowers. **It belongs to a stretch of road** (`seg.g`), so one road can hold two seasons. `W0.g` is the smoothed value where he walks, `isSpring()` is `W0.g > .5`.
- `Season` (`js/season.js`): "auto" follows the calendar, two weeks around the change, the south is six months off, guessed from the time zone (`Cfg.hemi` overrides it). `Cfg.season`: 0 auto, 1 winter, 2 spring, 3 summer. Summer starts around 1 June. While autumn isn't built, it lasts until mid October.
- **Snow is paint on top.** Colours from `SNOW` are remembered by `Spr.cover` and melted off by `melt()`. Always paint the real thing first and the snow second, and never use a `SNOW` colour for something that isn't snow.
- `World.bend(x, {...})` cuts the road off beyond the screen and lays another one: a new season (new seed, he just keeps walking), the city for the train, the lookout for a sunset. Far layers change over later, beyond their own edge.
- `SPRING_LOOK` (`js/places.js`) is what an old biome looks like in spring. `WINTERY` and `SPRINGY` (`js/spring.js`) say which events belong to one season. `HOTTEST` is only for summer, `MILD` never in summer. `TALK` lines take `s` with the letters of their seasons: `'w'`, `'s'`, `'h'` (hot), or `'sh'`.
- World names starting with a place visit it right away (`city-1`, `sakura-1`, `meadow-1`, `hike-1`, `lookout-1`, ...). `beach-1`, `sea-1`, `deepwood-1` and `sunflower-1` bring the summer with them. `goblin` in the name makes him a goblin. `love` in the name makes him fall for Clawdia.

**Decided by the owner on 23 December 2026, keep it this way:**
- Picking a season by hand rolls a new seed. He doesn't jump, the new season comes towards him.
- He jumps into about every third puddle. Frog raincoat or umbrella sometimes.
- Pollen depends on the seed (`st.pollen`): mostly silent sneezes, a betrayed stare and rarely "i did not consent to this.". Very dramatic is rare, nothing at all is rare too. He can sneeze without stopping, and in town somebody says bless you or hands him a tissue.
- Clawdia depends on the seed: `st.crush` (cold, shy, love) and `st.crushN` (how often she shows up). In love he looks at her without stopping, lingers, snaps back and blushes. Stumbling, sharing a bench and the peck are rare. Blushing only ever happens around her.
- The lookout is rare, and he nearly always gets there just before sunset (`Lookout`).
- A pink sheep is very rare (Minecraft).
- He waves when a world opens (`hello`), exactly like the official animation. Not in study mode.
- People say bless you or hand him a tissue in winter too.
- The rainbow comes after rain, he fishes at the thawed lake, the basket is for spring, presents and sparklers are for the winter town.
- Clawdia's scenes (`HERS`, `herBeside`, `herSunset` in `js/love.js`): rose, heart, present, sharing his umbrella, skating together, the sunset. Only where he likes her.
- **The owner's favourite place is the lookout with the cherry tree**, so three out of four lookouts have it.
- Wisteria tunnel and tulip fields in spring. Gingerbread lane is a rare street next to a winter village (`Lookout.sweet`), so old winter worlds keep their roads.
- The train is in every season: he's alone in the cabin, and it goes to the city (or from the city to the countryside).

**Summer, decided by the owner on 24 December 2026:**
- The seed decides what he makes of the sun (`st.sun`): 40% love it, 35% mixed, 25% goblin. A goblin hisses at it, runs from shade to shade, hides under a parasol, stands in front of a fan ("aaaAAAaaa"), melts.
- **A whole tub of ice cream** (`tub`), because the owner loves those and hates going outside. Rarely with Clawdia and two spoons.
- He's a crab, so **he digs himself into the sand** up to his eyes (`bury`). Rarely Clawdia does it next to him (`herSand`).
- Sometimes the road runs into the sea and he floats in a **swim ring**, a different one each time (`RINGS`: donut, flamingo, duck, melon, classic, tux, shark). He never stops for it, so it works in study mode too. Nothing that needs a road happens out there (`Shore.ahead`, `Heat.afloat`).
- The tide eats footprints and sandcastles (`Shore.step`).
- **A very dense forest:** `deepwood`, three walls of leaves and trunks you can't see the end of.
- The tulip fields grow sunflowers, the cherry grove has cherries, the wisteria tunnel has grapes. Baby turtles and the gull that steals his cone are very rare.
- The dev menu opens with five taps on an invisible button, top left.

## What's next
- **Autumn.** `Season.list` and `Season.now()` need a fourth season, and `heat` could fall again while `g` stays 1.
- More summer: a harbour town, a campsite with fireflies in a jar, a night swim in glowing water.
- Ideas for later: a pumpkin patch, a foggy autumn forest, piles of leaves to jump into, a corn maze, a harvest market.
- A southern sky could get its own constellations, like the Southern Cross.
