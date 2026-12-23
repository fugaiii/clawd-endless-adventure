'use strict';
/* clock: the viewer's own local time, Clawd's bedtime, and the bitcoin price for that one sign */
const Clock = {
  fake: null, at: 0, n: null,
  now() { return this.fake === null ? Date.now() : this.fake; },
  // every calendar night has its own bedtime (11pm to 3am) and wake-up (7am to noon), the same in every world
  night(day) { const m = new Date(day); m.setHours(0, 0, 0, 0); const r = new Rng(hash(m.getFullYear() * 10000 + m.getMonth() * 100 + m.getDate(), 4242)), bed = +m + (r.n() * 4 - 1) * 36e5, wake = +m + (7 + r.n() * 5) * 36e5; return { bed, wake, hours: (wake - bed) / 36e5 }; },
  look() { const t = this.now(); if (this.n && t - this.at < 1000 && t >= this.at) return this.n; this.at = t; const today = this.night(t), tomorrow = this.night(t + 864e5), next = t < today.wake ? today : tomorrow, last = t < today.wake ? this.night(t - 864e5) : today; return this.n = { next, last, asleep: t >= next.bed }; },
  shouldSleep() { return !!Cfg.real && !Cfg.study && this.look().asleep; },
  // 0 = fine, 1 = should not be operating a road. short nights wear off over the morning
  groggy() { if (!Cfg.real) return 0; const { last, asleep } = this.look(), up = (this.now() - last.wake) / 36e5; return asleep || last.hours > 6.5 ? 0 : clamp((7.4 - last.hours) / 2.6) * clamp((3 - up) / 1.2); },
  hour() { const d = new Date(this.now()); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; },
  text() { return new Date(this.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); },
};
const Btc = {
  usd: 46800, at: Date.UTC(2026, 11, 23, 2, 37), busy: false,
  load() { try { const v = JSON.parse(localStorage.getItem('clawd-road-btc') || 'null'); if (v && v.usd > 100 && v.at > this.at) { this.usd = v.usd; this.at = v.at; } } catch (e) { } },
  round() { return '$' + rnd(this.usd / 1000) + 'k'; }, day() { return new Date(this.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); },
  fresh() { return Date.now() - this.at < 6 * 36e5; },
  lines() { return ['BITCOIN', '~' + this.round(), this.fresh() ? 'right now' : 'on ' + this.day()].join('|'); },
  // asks Claude to search the web. only when the viewer picked "live", at most every 6 hours
  async live() {
    if (this.busy || this.fresh()) return true; this.busy = true;
    // outside claude.ai (GitHub Pages, your own computer) the page may simply ask a public price API
    try { if (!window.claude) { const v = +(await (await fetch('https://api.coinbase.com/v2/prices/BTC-USD/spot')).json()).data.amount; if (!(v > 1000 && v < 2e7)) return false; this.usd = v; this.at = Date.now(); try { localStorage.setItem('clawd-road-btc', JSON.stringify({ usd: v, at: this.at })); } catch (e) { } return true; }
      const sample = window.claude && window.claude.use ? await Promise.race([window.claude.use('sample'), new Promise(r => setTimeout(() => r(null), 15000))]) : null; if (!sample) return false;
      const r = await sample('What is the current price of one bitcoin in US dollars? Search the web. Reply with only the number, digits only, no other text.', { webSearch: true });
      const v = +String(r.text).replace(/[,$\s]/g, '').match(/\d+(\.\d+)?/)?.[0]; if (!(v > 1000 && v < 2e7)) return false;
      this.usd = v; this.at = Date.now(); try { localStorage.setItem('clawd-road-btc', JSON.stringify({ usd: v, at: this.at })); } catch (e) { } return true;
    } catch (e) { return false; } finally { this.busy = false; }
  },
};
