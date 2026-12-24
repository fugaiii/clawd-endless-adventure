'use strict';
/* clock: the viewer's own local time, Clawd's bedtime, and the bitcoin price for that one sign */
const Clock = {
  fake: null, at: 0, n: null,
  now() { return this.fake === null ? Date.now() : this.fake; },
  // every calendar night has its own bedtime (11pm to 3am) and wake-up (7am to noon), the same in every world
  night(t, off = 0) { const q = new Date(t), at = h => +new Date(q.getFullYear(), q.getMonth(), q.getDate() + off, 0, 0, rnd(h * 3600)), m = new Date(at(12)), r = new Rng(hash(m.getFullYear() * 10000 + m.getMonth() * 100 + m.getDate(), 4242)), bed = at(r.n() * 4 - 1), wake = at(7 + r.n() * 5);   // built from the calendar, so nights when the clocks change work too
    return { bed, wake, hours: (wake - bed) / 36e5 }; },
  look() { const t = this.now(); if (this.n && t - this.at < 1000 && t >= this.at) return this.n; this.at = t; const today = this.night(t), tomorrow = this.night(t, 1), next = t < today.wake ? today : tomorrow, last = t < today.wake ? this.night(t, -1) : today; return this.n = { next, last, asleep: t >= next.bed }; },
  shouldSleep() { return !!Dev.sleep || !!Cfg.real && !Cfg.study && this.look().asleep && !this.awake(); },
  // you woke him. from 6 in the morning on he stays up, before that you get 40 minutes and then he goes back to bed. it's saved, so a new world doesn't knock him out again
  DAWN: 6,
  rouse() { if (Dev.sleep) { Dev.sleep = 0; return; } const t = this.now(); Cfg.woke = t; Cfg.up = this.hour() >= this.DAWN && this.hour() < 13 ? this.look().next.wake : t + 24e5; UI.save(); },
  awake() { const t = this.now(); return t >= Cfg.woke && t < Cfg.up && Cfg.up - Cfg.woke < 288e5; },
  // his 40 minutes are over. true once
  again() { const t = this.now(); if (!Cfg.woke || t < Cfg.up) return false; Cfg.woke = 0; UI.save(); return t - Cfg.up < 6e5; },
  slept() { const { bed, wake } = this.look().next, from = Cfg.up > bed && Cfg.up <= this.now() ? Cfg.up : bed; return { from, wake }; },
  // 0 = fine, 1 = should not be operating a road. short nights wear off over the morning
  groggy() { if (!Cfg.real) return 0; const { last, next, asleep } = this.look(), up = (this.now() - last.wake) / 36e5; if (asleep && this.awake()) return Math.max(.6 * clamp(1.2 - (this.now() - Cfg.woke) / 6e5), .5 * clamp((7.4 - (Cfg.woke - next.bed) / 36e5) / 2.6)); return asleep || last.hours > 6.5 ? 0 : clamp((7.4 - last.hours) / 2.6) * clamp((3 - up) / 1.2); },
  hour() { const d = new Date(this.now()); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; },
  text() { return new Date(this.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).replace(/([ap])\.\s?m\./i, '$1m').replace(/\s/g, ' '); },   // some phones write a.m., and that's one dot too many at the end of a sentence
};
// inside claude.ai a lookup is a web search on the viewer's own plan: only ever on a click, once a day at most, and never again and again when it fails.
// anywhere else it's a free public price list, so signs may ask for themselves
const Btc = {
  usd: 46800, at: Date.UTC(2026, 11, 23, 2, 37), tried: 0, busy: null, DAY: 864e5,
  get paid() { return !!window.claude; },
  load() { try { const v = JSON.parse(localStorage.getItem('clawd-road-btc') || 'null'), now = Date.now() + 6e4; if (!v) return; if (v.usd > 1000 && v.usd < 2e7 && v.at > this.at && v.at <= now) { this.usd = v.usd; this.at = v.at; } if (v.tried > this.tried && v.tried <= now) this.tried = v.tried; } catch (e) { } },
  save() { try { localStorage.setItem('clawd-road-btc', JSON.stringify({ usd: this.usd, at: this.at, tried: this.tried })); } catch (e) { } },
  round() { return '$' + rnd(this.usd / 1000) + 'k'; }, day(t = this.at) { return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); },
  age() { const a = Date.now() - this.at; return a < -6e4 ? Infinity : Math.max(0, a); },
  fresh() { return this.age() < (this.paid ? this.DAY : 18e5); },
  lines() { return ['BITCOIN', '~' + this.round(), this.age() < 36e5 ? 'right now' : this.age() < this.DAY && this.day() === this.day(Date.now()) ? 'today' : 'on ' + this.day()].join('|'); },
  // re-reads the storage first, so several tabs share one lookup. after a failure: a click may try again in 10 minutes
  due(click) { this.load(); return !this.busy && !this.fresh() && Date.now() - this.tried >= (click || !this.paid ? 6e5 : this.DAY); },
  live(click) { if (this.busy) return this.busy; if (!this.due(click)) return Promise.resolve(this.fresh()); return this.busy = this.ask().catch(() => false).finally(() => { this.busy = null; }); },
  async ask() {
    let v; const stamp = () => { this.tried = Date.now(); this.save(); };
    if (!this.paid) { stamp(); v = +(await (await fetch('https://api.coinbase.com/v2/prices/BTC-USD/spot', { signal: AbortSignal.timeout(15000) })).json()).data.amount; }
    else {
      const sample = window.claude.use ? await Promise.race([window.claude.use('sample'), new Promise(r => setTimeout(() => r(null), 15000))]) : null; if (!sample || !(await sample.limits()).webSearch) return false;   // no search means an answer from memory: no thanks
      stamp(); v = (await sample.json('Search the web once for the current bitcoin price in US dollars. Reply with only {"usd": 12345}', { webSearch: true, modelTier: 'quick' })).usd;
    }
    if (!(typeof v === 'number' && v > this.usd / 8 && v < this.usd * 8)) return false; this.usd = v; this.at = Date.now(); this.save(); return true;
  },
};
