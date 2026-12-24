'use strict';
/* poke: what happens when you tap him.
   awake: pokes 1 to 5 only change his face and his words, 6 stops him, 7 sends him off.
   asleep: 1 and 2 he talks in his sleep, 3 he opens one eye, 4 he hides, 5 he's up. at the inn you knock on the door instead. */

// ---------------------------------------------------------------- awake, by how many pokes he had to take
const SAY = {
  1: ['?', 'hm?', 'hi :3', 'boop received.', 'yes?', 'oh. hello.', 'you rang?', 'ping? pong.', '200 OK.', 'ack.', 'present.', 'i felt that.', 'that was my good side.', 'still here. still walking.', 'oh, it is you :)', 'hello, giant finger.', 'did you need me?', 'your cursor is cold.', 'hi. nice to be poked by you.', 'was that a boop or a bug?', 'one (1) boop. logged.', 'aww. hey.', 'need a break? me neither.', 'good to see you too.', 'how is the studying going?', 'input accepted.', 'i was thinking about soup.', 'that is me. i am Clawd.'],
  2: ['hey!', 'that tickles!', 'ok. that was two boops.', 'yes? i am walking.', 'again?', 'boop, boop. i see a pattern.', 'is this a handshake?', 'duplicate request.', 'i have no buttons, you know.', 'do i look like a keyboard?', 'careful. i am load-bearing.', 'hi again. same finger?', 'we are doing this now? ok.', 'i am 16 pixels wide and you found all of them.', 'hehe. stop it.', 'double click does nothing. i checked.', 'if this is morse code: hello to you too.', 'you could also wave.', 'this is not in the docs.', 'boop acknowledged. feelings mixed.', 'have you had water today? go. i will wait. (i will not.)', 'retry succeeded. sadly.'],
  3: ['stop thaaat...', 'i am in the zone...', 'poke count: too many.', 'do you need something?', 'is it homework? it is homework.', 'i am not a stress ball...', 'rate limit approaching...', 'please open a ticket.', 'you have a whole keyboard right there...', 'i lost count of my steps. thanks.', 'this could have been an email.', 'are you avoiding something?', 'you know i can feel these?', 'i am trying to have a peaceful walk...', 'your deadline can see you.', 'there is a study mode. just saying.', 'three pokes. that is a whole meeting.', 'my patience is a 32-bit integer...', 'poke me again and i will explain monads.', 'that is a workflow, not a boop...'],
  4: ['ok. enough.', 'sudo stop!', 'i will tell your mom.', 'ERR_TOO_MANY_POKES', '429. look it up.', 'permission denied.', 'your poke went to /dev/null.', 'unsubscribe.', 'this is going in my memory.', 'git blame says it was you.', 'i had a good mood. past tense.', 'no more free boops.', 'i am writing a strongly worded commit.', 'closed as: wontfix.', 'do you do this to your cat?', 'chmod 000 clawd.', 'i bruise. in pixels.', 'this is why we have a code of conduct.', 'free as in freedom. not free as in pokes.'],
  5: ['STOP IT!', 'last warning...', 'final_warning_v2_REAL.', 'kill -9 is on the table.', 'do not make me turn this road around.', 'my lawyer is a penguin.', 'i am THIS close. i have short arms. it is close.', 'counting to ten. in binary. 1. 10.', 'i know where your unsaved files live.', 'one more and i tell Linus.', 'i will uninstall your snacks.', 'WE DO NOT POKE USERSPACE!'],
  6: ['I AM SO CLOSE TO LEAVING.', 'one more and i walk. FASTER.', 'i stopped walking for this.', 'look at my face. LOOK at it.', 'go on. i dare you. (please do not.)', 'this is me at 1% patience.', 'i do not have fingers and i am STILL pointing at you.', 'DO. NOT.', 'ok. now we just stare at each other.'],
  storm: ['THAT IS IT.', 'fine. FINE. bye.', 'i am taking my context and LEAVING', 'connection closed by peer', ':wq', 'exit 1.', 'i quit. find another mascot!', 'goodbye forever. (or two minutes.)', 'this is me. rage quitting. on foot.', 'i am forking off.'],
  peek: ['...', '...are you done?', 'is it safe?', '*peeks*', 'hands where i can see them.', 'truce?', 'did you miss me?', '...it is cold out there.'],
  gift: ['i got you this. truce?', 'i forgive u.', 'sorry i yelled...', 'peace offering.', 'i found this. thought of you.', 'here. friends again.'],
  calm: ['ok. i am calm now.', 'where were we?', 'i counted to ten. twice.', 'i walked it off.', 'patch notes: more patience.', 'rebooted. hi.', 'i talked to a tree about it. we are fine.'],
};
const HATE = { // some things only make sense with the right thing on the ground, or on his head
  w5: ['i have a snowball and i WILL use it.', 'there is a snowdrift with your name on it.'], s5: ['i have a puddle and i WILL use it.', 'i will put pollen in your keyboard.'],
  w: ['i touched snow. better.'], s: ['i touched grass. better.'], again: ['remember last time? i LEFT.', 'i came back once. do not push it.', 'we talked about this. i brought a gift and everything.'],
};
const SAY_HAT = {
  tree: ['mind the needles.', 'you do not poke trees, do you?', 'careful. the star is real. to me.'], frog: ['ribbit.', 'the frog saw that.'], wizard: ['you poked a wizard. bold.', 'i was casting something...'], tophat: ['excuse me. i am being fancy.', 'one does not simply boop a top hat.'], headphones: ['what? i have headphones on.', 'shh. it is the good part.'], earmuffs: ['what? earmuffs.', 'did you say something?'],
  santa: ['naughty list. noted.', 'that is coal for you.'], elf: ['i am on my union break.'], antlers: ['mind the antlers.', 'i am a majestic animal. be gentle.'], party: ['is this a party? it feels like a party.'], bee: ['bzz.', 'careful. i sting. (i do not.)'], flowerpot: ['careful. i was just watered.', 'you will scare the flower.'], mushroom: ['mind the cap.'], straw: ['howdy.', 'this road ain\'t big enough. actually it is.'], bow: ['i am a gift. do not shake.'], ushanka: ['warm hat. cold stare.'], bucket: ['bucket hat. bucket boop.'], flowercrown: ['do not touch the flowers. they are my personality.'], knit: ['this hat was knitted. with love. be nice.'], beanie: ['the beanie stays on. during boops too.'], bobble: ['the bobble is not a button.'],
};
const SAY_ACT = {
  sit: ['this seat is taken. by me.', 'i am on a break.', 'sit down too. there is room in spirit.', 'my shift starts again in a minute.', 'shh. i am doing nothing. it takes focus.'], book: ['one more page...', 'you made me lose my line.', 'no spoilers.', 'it is a book about a crab. it is very good.'],
  camp: ['careful! marshmallow!', 'it needs five more seconds. exactly five.', 'you may have the burnt one.', 'shh. it is turning golden.'], zen: ['ommm... no.', 'inner peace: interrupted.', 'breathe in. breathe out. boop.', 'i was one with the road. now i am one with you. ugh.', 'let go of your thoughts. and of me.'],
  laptop: ['one sec. compiling.', 'you just typed a j.', 'do not touch anything. prod is open.', 'i am being billed by the token.', 'it worked before you poked it.'], skate: ['WOAH. balance!!', 'not while i am gliding!', 'i cannot stop. i never learned how.'], snowman: ['not now. i am a sculptor.', 'one more ball. then we talk.'],
  hatblow: ['NOT NOW. HAT!', 'help or move!', 'do not poke me. poke the WIND!'], hatswap: ['do not look. i am changing.', 'i know it is in here somewhere...'], slip: ['do not. say. anything.', 'poke me when i am upright.'], treestar: ['i am decorating. shoo.', 'this is precision work.'], run: ['cannot stop. too fast.', 'ZOOM. talk later.'], skip: ['la la la. cannot hear you.', 'join me!'],
  amazed: ['shhh. you will scare it.', 'do you SEE this?'], vista: ['shh. look at that.', 'you are missing it.', 'poke me later. sun first.'], fish: ['you scared the fish.', 'shh. they can hear clicking.', 'i almost had one. it was THIS big.'], forage: ['get your own basket.', 'i am gathering. it is ancient.'], dandelion: ['now i forgot my wish.', 'you ruined a wish. a big one.'], splash: ['splash zone. you were warned.'], read: ['i am reading.', 'wait. it has a second line.'],
};
const SAY_AT = {
  village: ['the neighbours are watching.', 'not in front of the neighbours.'], forest: ['the trees saw that.', 'if you poke me in a forest and nobody hears it...'], birch: ['the birches are judging you.'], lake: ['not near the water!', 'the ducks saw everything.'], pass: ['NOT on a mountain.', 'pokes echo up here. poke... poke...'], market: ['i was smelling the snacks.', 'buy me something first.'], crystal: ['do not poke the crystals either.', 'even the rocks are shinier than your manners.'], bamboo: ['the pandas saw that.', 'very un-zen of you.'],
  city: ['people are looking.', 'act normal. we are in public.'], sakura: ['you made a petal fall.', 'shh. pretty.'], meadow: ['the bees are on my side.', 'poke a flower. they like it.'], hike: ['NOT near the edge!', 'save your energy. it is uphill.'], horizon: ['look over there, not at me.', 'best view on the road. and you poke ME?'], wisteria: ['it is raining purple. and pokes.'], tulips: ['tiptoe. do not poke.'], ginger: ['do not eat the houses.', 'i am not a gingerbread man. do not bite.'],
};

// ---------------------------------------------------------------- asleep
const SLEEP = {
  1: ['mrrp. sleeping.', 'zzz... segfault... zzz...', 'mmh... semicolon...', 'zzz... no, YOU merge it...', 'zzz... it is a feature, mom...', 'mmh... one more marshmallow...', 'zzz... so many sheep. all called Kevin...', 'mmh... tabs. not spaces...', 'the duck knows too much...', 'zzz... works on my pillow...', 'mmh... tiny hat. for a snail...', 'zzz... who put a door there...', 'zzz... i can fly. in 8 bit...', 'zzz... 99 little bugs...', 'mmh... Linus, no...', 'zzz... rm -rf monday...', 'mmh... the moon is a cookie...', 'zzz... it was DNS. it is always DNS...', 'mmh... carry the one...', 'zzz... i use Arch... no... NO...', 'mmh... good bunny...', 'zzz... push it. friday is fine...', 'mmh... infinite road. finite legs...', 'zzz... the soup is load-bearing...'],
  love: ['mmh... pink...', 'zzz... she waved...', 'mmh... two cocoas, please...'],
  3: ['5 more minutes...', 'the build is still running. shh...', 'do not disturb. it is a setting.', 'sleep(28800). come back later...', 'is it tomorrow...?', 'snooze. SNOOZE.', 'i was at the good part...', 'no. cozy.', 'one eye. that is all you get.', 'who let you in here...', 'i see you. i am choosing not to.', 'this dream had a budget...'],
  4: ['nope. nope. nope.', 'this user is offline.', 'you cannot see me.', 'i am not here.', 'please hold. forever.', 'try again at noon.', 'service unavailable. 503.'],
  blanket: ['blanket says no.', 'there is no Clawd. only blanket.', 'the fort is closed.', 'blanket: activated.'], back: ['talk to the back.', 'this side is closed.'],
  inn3: ['we are closed.', 'housekeeping? no thank you.', 'do not disturb. it is on the door.', 'wrong room.', 'there is a bell. do not ring it.'], inn4: ['nobody is home.', 'this is a recording.', 'i paid until noon.', 'the window is not a chat box.'],
  up: ['ok. OK. i am up.', 'FINE. hello.', 'who. what. where. why.', 'i was having the best dream...', 'is prod down? it better be down.', 'you. of course it is you.', 'booting. do not touch anything.', 'i was winning. in the dream. at chess.'],
  night: ['it is {time}. WHY.', 'the moon is still up. explain.', 'ok. night walk. tell nobody.', 'can you not sleep? ok. me neither, now.', 'fine. but i am bringing the grumpy face.', 'is it an emergency, or are you bored?'],
  morning: ['ok, ok. i overslept. a bit.', 'good morning. allegedly.', 'it is {time}? oh. oh no.', 'fine. breakfast had better be involved.', 'five more minutes was a real offer.', 'i was NOT sleeping. i was buffering.'],
  out: ['zero stars.', 'i did not order a wake-up call.', 'that knock was very personal.', 'i left a warm bed for this.'],
  again: ['ok. round two.', 'back to bed. this never happened.', 'goodnight. again.', 'sleep v2. now with less poking.', 'you should try this too. it is called a bed.'],
};

const Poke = {
  told: new Map(), last: '',
  // every line gets its turn before one of them comes back
  fresh(L) { const c = l => this.told.get(l) || 0, q = L.length > 1 ? L.filter(l => l !== this.last) : L, n = Math.min(...q.map(c)), s = R0.pick(q.filter(l => c(l) === n)); this.told.set(s, n + 1); this.last = s; return s.replace('{time}', Clock.text()); },
  // whatever is going on right now is funnier than a line that fits anywhere
  now() {
    const L = [], sp = isSpring(), b = BIOMES_AT(), m = Clw.mode, her = Crush.who && !Crush.who.dead && Crush.kind() !== 'cold' && Math.abs(Crush.who.x - Clw.wx) < 110, act = Clw.act === 'sit' && Clw.a.with === 'book' ? 'book' : Clw.act;
    if (her) return ['not in front of her!!', 'not now. be cool.', 'please. she is RIGHT there.', 'i was being mysterious.', 'act natural.'];
    if (SAY_ACT[act]) return SAY_ACT[act]; if (act !== 'walk') return L;
    if (m === 'cocoa') L.push(...sp ? ['careful! ice cream!', 'mine. get your own cone.'] : ['careful! hot cocoa!', 'you nearly cost me a marshmallow.']);
    if (m === 'hum') L.push('you broke my chorus.', 'i was at the good part.');
    if (Clw.lost) L.push('i lost my hat and now THIS.', 'unless you have my hat, no.'); else if (Clw.hat) L.push(...(SAY_HAT[Clw.hat] || []));
    if (Clock.groggy() > .1) L.push('loading... please wait.', 'boop received. reply in 3 to 5 days.', 'i am not awake enough for this.', 'you did this to me.', 'where is the cocoa. where.');
    if (W0.rain > .2) L.push('you poke me in the RAIN?', 'your finger is wet. ew.', ...(Wear.kind === 'umbrella' ? ['mind the umbrella.', 'under here it is just me and the rain. and you.'] : []));
    if (!sp && W0.snow > .8) L.push('you knocked a snowflake off me.', 'i cannot see you. i can feel you.');
    if (isSummer() && Sun.up()) L.push(...{ goblin: ['hsss. oh. it is you.', 'you are standing in my shade.', 'too hot for boops.', 'poke the sun. it deserves it.', 'can we go inside now?'], love: ['summer!!', 'warm finger. warm road. perfect.', 'did you pack snacks?'], mixed: ['i like summer. i do not like THIS much summer.', 'sticky boop.'] }[Sun.mood()]);
    if (W0.P.night > .6) L.push('it is late, you know.', 'shh. the stars are working.', 'should you be in bed?', 'boo. (it is dark. i had to.)');
    L.push(...(SAY_AT[b] || [])); return L;
  },
  line(n) {
    if (n > 5) return this.fresh(SAY[6]); const many = { 25: '25 pokes today. i keep a log.', 50: '50 pokes. do you want a loyalty card?', 100: 'poke number 100. there is no prize.', 256: '256 pokes. i just rolled over to 0. hi!', 404: 'poke 404: patience not found.' }[UI.stats.pokes]; if (many) return many;
    const near = n < 5 ? this.now() : [], any = [...SAY[n], ...(n === 5 ? HATE[isSummer() ? 'h5' : isSpring() ? 's5' : 'w5'] : []), ...(n > 3 && UI.stats.storms ? HATE.again : [])], worn = L => Math.min(...L.map(l => this.told.get(l) || 0));
    return this.fresh(near.length && R0.ok(Clw.act === 'walk' ? .4 : .8) && (Clw.act !== 'walk' || worn(near) <= worn(any)) ? near : any);   // (few lines fit a place, so on the road they wait until the others had their turn too)
  },
  // back from sulking
  sorry(gift) { return this.fresh(gift ? SAY.gift : [...SAY.calm, ...HATE[isSpring() ? 's' : 'w']]); },
};

Object.assign(Clw, {
  // out like a light: on the bench once he's really on it, or behind the inn's upstairs window
  asleep() { const a = this.a; if (a.woke) return false; if (this.act === 'drift') return this.t > 1.6 && this.dur - this.t > 1.6; if (this.act === 'inn') return !a.out && this.t > 3.4 && this.t - 2.2 < a.L - 3; return this.act === 'nap' && this.t >= a.t0 && this.dur - DOWN - this.t > WAKE; },
  poke() {
    const now = W0.t; if (now - (this.lastPoke || -9) < .22) return; if (this.asleep()) { this.lastPoke = now; UI.count('pokes'); return this.stir(); }
    if (this.hidden || ['storm', 'back', 'inn'].includes(this.act)) return; this.lastPoke = now; UI.count('pokes');
    if (Cfg.study) { Snd.pop(.8); this.setMode('happy', 2.5); return; }   // you're studying. he knows. he forgives you
    if (this.act === 'hello') this.start('walk');   // fine, no waving then
    this.annoy = Math.min(7, this.annoy + 1); this.calm = 20; const n = this.annoy; Snd.pop(.8 + n * .08);
    if (n >= 7) { this.appt = null; this.react = null; return this.start('storm'); }
    Bubbles.say(this, Poke.line(n), { shake: n >= 5, c: n >= 5 ? '#ff9a8a' : undefined });
    if (n >= 6 && ['walk', 'run', 'skip'].includes(this.act)) { this.react = null; this.start('poked', { n, dur: 2.6 }); } else this.react = { n, t: 1.5 + n * .2, d: 1.5 + n * .2 };
  },
  // asleep. leave him alone for 20 seconds and he's gone again
  stir() {
    const a = this.a, inn = this.act === 'inn', p = a.stir = { n: a.stir && W0.t - a.stir.at < 20 ? a.stir.n + 1 : 1, at: W0.t }, n = p.n, love = Crush.kind() === 'love'; if (inn) Snd.knock(); else { Snd.pop(.6 + n * .05); if (this.snow > .3) burst(this.wx, F.GY - 10 + this.yo, 5, { v: 16, w: 8, life: .6 }); }
    const who = !inn ? this : a.pane = a.pane || { pitch: 1.25, head: () => [a.door.x - W0.cam + a.door.room[0] + 4, F.GY + a.door.by + a.door.room[1] - 1] }, say = L => Bubbles.say(who, Poke.fresh(L), { c: 'B', ink: '#000000' });
    if (n < 3) return say([...SLEEP[1], ...(love ? SLEEP.love : [])]); if (n < 4) return say(inn ? [...SLEEP.inn3, ...SLEEP[3].slice(0, 6)] : SLEEP[3]); if (n < 5) return say([...SLEEP[4], ...(inn ? SLEEP.inn4 : this.act === 'drift' ? ['gone fishing.', 'call the coast guard.'] : a.blanket ? SLEEP.blanket : SLEEP.back)]);
    const bed = a.night, late = bed && Clock.hour() < Clock.DAWN || Clock.hour() > 20; say([...SLEEP.up, ...(bed ? late ? SLEEP.night : SLEEP.morning : [])]); this.annoy = 3; this.calm = 20;
    if (bed) Clock.rouse(); a.woke = 1; a.night = 0; Dir.brk = Math.max(Dir.brk, R0.f(600, 900)); if (inn) a.L = Math.min(a.L, this.t - 2.2 + 3.4); else if (this.act === 'drift') this.dur = this.t + 1.5; else this.dur = this.t + WAKE + DOWN;
  },
});
