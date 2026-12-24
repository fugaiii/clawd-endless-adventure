# History

## The original request (23 December 2026)
Inspired by a post on X by @ScarletKc: Clawd in a Santa hat wandering a snowy pixel town at night, with a status bar reading `Wandering… (11s · ↓ 230 snowflakes)`. The wish: a cozy, endless road with biomes "like in Minecraft", randomised every time (houses, trees, styles, how snowy, how windy, Clawd's reactions), rare special events (a bunny on the road that amazes him, someone asking him something while he keeps walking, jokes, sitting on a log, suddenly running), and it must be pixelated. All scenery is our own, nothing was traced from that post.

Answers that shaped it: winter first, more seasons later. A really slow day cycle. Watching only, except poking Clawd, who gets annoyed, storms off (the scroll stops, the world keeps moving) and returns within two minutes. Relaxing music like Claude FM, muteable. Humour: everything. A hat per seed, rarely swapped by pulling a new one from behind his back. PC first.

## What exists
- **Biomes:** village, pine forest, birch grove, frozen lake, mountain pass, winter market, crystal hollow (rare), bamboo valley.
- **Landmarks:** clock tower showing world time, church, servers in the woods ("PROD, do not touch"), capybara hot spring, sleeping bear, phone box, giant snow globe, lighthouse, frozen waterfall, observatory, ferris wheel, giant tree, giant crystal, portal, pagoda, snow monkey onsen.
- **Animals:** squirrel, bunnies, fox, snow fox, deer with doe and fawn, moose, wolf that howls at the moon, sliding otter, seal, raccoon with stolen goods, a dog that walks along for a while, sheep (he counts them, from zero, then yawns), capybara with an orange, mice with cheese, cat, goat, red panda, robin, crane, birds. Rust's crab, the seal of approval and others also talk.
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

### Second round (23 December 2026): the owner asked for a big test with several agents
| Bug | Fix |
|---|---|
| Deer behind the trees, barely seen on a phone | every animal stands in front of the trees now, deer graze, look up, jump off and look back |
| Half of all foxes ran away from the screen before anyone saw them | the ones overtaking him start on the left |
| Only 3 of the 6 parade penguins existed, "wait for meee!" was never said | they were removed for starting too far left |
| The train drove backwards, and was hidden almost everywhere | engine first, and only at the lake and in the birch grove |
| White bunnies invisible on snow | brown coat, and a shadow under every animal |
| Houses and trees vanished at the edge when he was about to rest | `spot()` picks a place that is still out of view |
| UFO beam tinted Clawd on phones, its snowman popped up from nowhere | the snowman walks in with the scenery, the beam keeps its distance |
| Study mode could freeze the world for up to 110 seconds, and a snowball could still stop him | `Clw.settle` ends every act |
| He walked through a bunny when the meeting was called off | it hops away by itself |
| An inn door standing in the street without an inn | the hat button waits while he has an appointment |
| Empty gap in the settings after a message | messages borrow the stats line |
| Phones: the first tap didn't start the music | a touch only counts at `click`, not at `pointerdown` |
| Phones: scrolling over a slider changed it | put back on `pointercancel` |
| Holding P paused and unpaused | key repeats are ignored |
| The bar covered his feet on phones held sideways | the ground sits higher when the window is flat |
| Failed bitcoin lookups were paid for again and again, and dates in the answer became prices ("$232k") | one lookup a day on a click, asked for as JSON, checked against the last price |
| Two songs downloaded at the first click, 20 fast skips cost 42 MB, one wifi hiccup meant silence for good | one download at a time, cancelled when skipped, calm retries |
| Opening a `#world` link in an open tab did nothing | the listener was inside a comment |
| Sun appearing and disappearing in one frame, dark stars at sunset | the sun fades and sets behind the trees, stars start from the sky's own colour |
| Music stayed muffled when the tab was hidden during a nap | un-muffled on `visibilitychange` |
| Bedtime wrong on nights when the clocks change | nights are built from the calendar |

## Spring (23 December 2026)
The owner's answers are in `CLAUDE.md` under "Seasons". New biomes: cherry grove, flower meadow, mountain hike, the lookout, the city (also in winter). The market sells flowers, the lake thaws and gets ducklings, snowmen melt into a puddle with a carrot. New: rain and puddles, petals, pollen, fireflies, a frog raincoat, umbrellas, five spring hats, ice cream, train rides, hedgehog, frogs, lambs, butterflies, bees, a snail, an owl, a manul, pigeons and a very rare pink sheep.

| Bug found on the way | Fix |
|---|---|
| Bar crashed when it started raining | the rain label had the same name as the bar's spinning star |
| Study mode in the middle of a chat with Clawdia crashed the game | she walks off by herself |
| He left the lookout just before sunset and never stopped to look | the road bends later, the lookout is longer, and he waits for the good part |
| Flowers and snow patches turned into stripes after a long walk | the ground near the camera uses real perspective now |

## The official moves (23 December 2026, evening)
The owner recorded ten animations from claude.dev and wanted Clawd to do them: skating, spinning, waving hello, a present, a rainbow, a heart, a rose, a basket, fishing, being bashful and a sparkler. They were read frame by frame and redrawn in code (`js/moves.js`). Also new: the traced Santa hat, the exact blush for both, a rainbow in the sky after rain, more scenes with Clawdia, wisteria, tulips and gingerbread lane, steam and brakes for the train. All other hats got a little smaller and flatter.

| Bug found on the way | Fix |
|---|---|
| Speech bubbles jumped up and down while he walked | they were lifted over his hat, and his hat bobs with every step. Now they only move up |
| His eyes grew when he looked at Clawdia and went under his hat | always the normal eyes, and `drawHat` puts them back on top |
| Santa hats, bobble hats, wreaths and Christmas lights in spring | `XMAS`, `Spr.warm`, and he changes hats within seconds |
| Slow animals walking right were sometimes gone before you saw them (9 of 120 snails) | they only count as gone after they've been on screen |
| Waving with an umbrella crashed the game | the new poses say where his hands are |
| Clawdia walked by while he was still busy pulling out the rose | he waits for her first (`await`) |

## Bug reports from the phone (23 December 2026, night)
| Bug | Fix |
|---|---|
| Dialogues hung far too high | that was the fix for the jumping bubbles: answers were stacked on the line before and never came down again. An answer now takes its place |
| A strange cloud like a plank | the thin clouds were 3 pixels high with cut-off ends, now they are long lenses that thin out |
| Clawdia held her book the wrong way around (Clawd too) | whoever reads towards us shows the cover (`openBook`), and turns a page now and then |
| The bunny waited like a statue | it comes hopping, and two shy hops closer (`hopIn`), also when it found his hat |
| He teleported into the zen pose | redrawn from the official zen emoji, frame by frame, both ways |

## More from the phone (24 December 2026)
| Bug | Fix |
|---|---|
| Messages in the settings had a darker bar behind them, the panel is see-through | the line sits below the scrolling part now, so it needs no background. The list fades out at its edges instead of being cut off |
| Clawd could not be woken up at night, his annoyance was capped at 5 | five pokes wake him: he mumbles, opens one eye, hides under the blanket, gets up. At the inn you knock. It's remembered, so a new world doesn't knock him out again |
| "mrrp. sleeping." six times in a row, in an angry red bubble | about 360 lines for poking him instead of 30, depending on the place, the weather, his hat and what he's busy with, and none comes back before the others had their turn |
| "i touched snow" and snowball threats in spring | those lines know the season |
| "it is 10:37 a.m.. he should be in bed", at half past ten in the morning | one dot, and in the morning it says he's still asleep |
| The bar jumped between "11h" and "11h 30m 3s" on phones | with hours on a small screen, the seconds stay away |

## Summer (24 December 2026)
The owner is "team goblin", always at home, and loves tubs of ice cream. All of that is in there now. What was decided is in `CLAUDE.md` under "Seasons". New: the beach with a tide, open water and seven swim rings, the deep forest, sunflower fields, a summer look for every old place, four hats, crabs, gulls, dolphins, dragonflies, baby turtles, and the dev menu.

| Bug | Fix |
|---|---|
| A pine in the tulip fields, reported by the owner | pines filled the gaps when a big thing didn't fit. Once it's warm every pine is a leafy tree now, also in the far hills |
| "Tip: yellow snow is deprecated" in spring, reported by the owner | tips belong to a season |
| Half of all worlds start with "First Snow", also in May | songs about snow go to the end of the list when it's warm |
| A few snowflakes in the first second of a warm world | gone |
| "cocoa sips" while he was eating ice cream | the bar counts what he's really having |
| The spring cherry grove crashed while summer was being built | caught by pressing every button in the dev menu |
| Wind lines from the fan looked like a mouth | they go around him |
| Clawdia "dug herself in" by standing lower | she really does now |
| Beach sand looked like concrete at night | it gets warmer as it gets darker |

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
