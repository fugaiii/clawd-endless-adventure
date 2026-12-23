# History

## The original request (23 December 2026)
Inspired by a post on X by @ScarletKc: Clawd in a Santa hat wandering a snowy pixel town at night, with a status bar reading `Wandering… (11s · ↓ 230 snowflakes)`. The wish: a cozy, endless road with biomes "like in Minecraft", randomised every time (houses, trees, styles, how snowy, how windy, Clawd's reactions), rare special events (a bunny on the road that amazes him, someone asking him something while he keeps walking, jokes, sitting on a log, suddenly running), and it must be pixelated. All scenery is our own, nothing was traced from that post.

Answers that shaped it: winter first, more seasons later. A really slow day cycle. Watching only, except poking Clawd, who gets annoyed, storms off (the scroll stops, the world keeps moving) and returns within two minutes. Relaxing music like Claude FM, muteable. Humour: everything. A hat per seed, rarely swapped by pulling a new one from behind his back. PC first.

## What exists
- **Biomes:** village, pine forest, birch grove, frozen lake, mountain pass, winter market, crystal hollow (rare), bamboo valley.
- **Landmarks:** clock tower showing world time, church, servers in the woods ("PROD, do not touch"), capybara hot spring, sleeping bear, phone box, giant snow globe, lighthouse, frozen waterfall, observatory, ferris wheel, giant tree, giant crystal, portal, pagoda, snow monkey onsen.
- **Clawd:** walk, run, skip, skate, slip, sit with cocoa, tea or a book, nap, inn, zen (traced from the official emoji), laptop, campfire with a marshmallow that toasts, snowman, puts a star on a tree, hat swap, hat chase (short, long, or lost and found later in one of seven ways), sneeze, yawn, shiver, sulk.
- **Rare:** sleigh, UFO, fireworks, meteors, auroras in nine colours, nine real constellations, sky lanterns, yeti, penguin parade, segfault, bitcoin sign, Clawdia.
- **Settings:** study mode, real clock, world name, time of day, day length, snowfall, wind, surprises, music, snow sounds, bitcoin sign, bar visibility, hat swap, full screen. Keys: P pause, S study, H hide the bar.
- **Real clock:** he goes to bed between 11pm and 3am and wakes between 7am and noon, decided per date. After a short night he is slow and droopy.

## Bugs found, and what fixed them
| Bug | Fix |
|---|---|
| Night was `NaN`, the sky was black | wrong column read from `KEYS` |
| Blood-red icicles | 3-digit hex colours weren't parsed |
| Crash after hours: no jokes left for a biome | refill the list when it runs empty |
| Cheering for a whole minute after the campfire | nap arguments leaked into the next act |
| Clawd walked through the fire and his own snowman | both now stand behind his lane |
| Yeti nobody could ever see | he hid behind a tree, now he pops up from a bush |
| Hat gone forever when he raged during a hat chase | an interrupted hat counts as lost and returns |
| Sneezing while off-screen sulking | `Clw.start` ignores other acts while he's away |
| Hat floating beside his head when facing left | wrong x origin in mirrored views |
| Tip line looked broken, worst with settings open | drawn with CSS, hidden while the panel is open |
| Bar jumped, pause button pushed out of it | fixed size on phones, only grows in steps on wide screens, text shortens to fit |
| Blue flash when tapping the bar | tap highlight turned off |
| Clouds in front of fireworks | the `air` layer |
| Rectangular clouds | sprites are built from dome skylines now |
| Skate marks piling up in memory | expired marks are cleaned up |
| Paper lanterns turned to grey glass by day | the paper material (alpha 252) |
| Footsteps like a robot | real recordings instead of synthetic noise |
| Real footsteps out of time | one short crunch, triggered by the drawn foot landing |

## Decisions worth keeping
- The software renderer exists for the look: one pixel grid for everything, lamps that really light snow and trees, dithered falloff. About 4 ms a frame at 1080p, capped at 30 fps to save battery.
- Clawd is drawn unlit, always in his true orange.
- Music goes muffled while he naps.
- Browsers forbid sound before a click, hence "click for music" in the bar.
- Claude FM itself can't be used: artifacts block outside streams, and it isn't ours.

## Resources
- Clawd sprites, engine and style rules: https://github.com/khiqwq/clawd-400 (`engine.py`, `props.py`, `skills/clawd-pixel/references/style.md`)
- Music: HoliznaCC0 on https://opengameart.org, collections "Lo-Fi And Chill" 1 to 3 and "Happy Lo-Fi". All 28 downloaded tracks are in use, re-encoded to 96 kbps and -19 LUFS.
- Footsteps: https://opengameart.org/content/42-snow-and-gravel-footsteps, cut with `dev/cut-steps.py`
- Font: Departure Mono (from the npm package `@fontsource/departure-mono`)
- Licences and required credits: `CREDITS.txt`. The Clawd 400 credit must stay visible in the settings panel.
