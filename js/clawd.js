'use strict';
/* Clawd, ported from the MIT-licensed engine in https://github.com/khiqwq/clawd-400
   Copyright (c) 2026 风花叶 (github.com/khiqwq). Art: "Clawd 400 by 风花叶 — CC BY 4.0".
   Style rules kept from that repo: 16x12 orange block, two black eyes and nothing else on the face,
   stubby 4x4 arms, four 2-wide legs, whole-pixel motion, depth only from the shade colour. */
const ARMS = {
  side: [[-4, 4, 4, 4]], mid: [[-4, 2, 4, 4]], high: [[-4, 0, 4, 4]], low: [[-4, 7, 4, 4]], up: [[-3, -3, 3, 7]],
  wave: [[-4, -3, 3, 4], [-3, 1, 3, 3]], down: [[-3, 5, 3, 6]], short: [[-2, 4, 2, 4]], front: [[1, 6, 6, 3]], none: [],
};
const EYES = {
  normal: [['KK', 'KK'], 2], big: [['KK', 'KK', 'KK'], 1], closed: [['KKK'], 3], blink: [['KK'], 3], happy: [['.K.', 'K.K'], 2],
  down: [['K.K', '.K.'], 2], sad: [['..K', 'KK.'], 2], angry: [['KKKK', '..KK'], 2], worried: [['..KK', 'KKKK'], 2], focus: [['KKKK', '..KK'], 2],
  squint: [['K..', '.K.', 'K..'], 1], x: [['K.K', '.K.', 'K.K'], 1], dot: [['K'], 3], zen: [['K..K', '.KK.'], 2], none: [[], 2],
};
const wid = rows => rows.reduce((m, r) => Math.max(m, r.length), 0);
const BXY = [40, 56];                          // default body corner inside Clawd's own little canvas
const newCv = () => new Spr(96, 80, 48, 71);   // anchor = between his feet

function clawd(f, o = {}) {
  const { x = BXY[0], y = BXY[1], w = 16, h = 12, eyes = 'normal', eyesR, look = 0, lookv = 0, la = 'side', ra = 'side', legs = [0, 0, 0, 0],
    dx: ldx = [0, 0, 0, 0], legH = 3, view = 'front', top = false, tilt = 0, body = 'O', shade = 'o' } = o;
  const info = { x, y, w, h, hx: x + w / 2, top: y, view, shade, legs };
  const mapE = { K: 'K' };
  if (view !== 'front' && view !== 'back') return turned();
  [0, 4, w - 6, w - 2].forEach((l, i) => { const n = legH - legs[i]; if (n > 0) f.rect(x + l + ldx[i], y + h, 2, n, body); });
  f.rect(x, y, w, h, body); if (top) f.rect(x, y, w, 1, shade);
  const arm = (st, right) => { for (const [dx, dy, aw, ah] of ARMS[st]) f.rect(right ? x + w - dx - aw : x + dx, y + dy, aw, ah, st === 'front' ? shade : body); };
  if (la !== 'front') arm(la, false); if (ra !== 'front') arm(ra, true);
  info.lh = [x - 4, y + ((ARMS[la][0] || [0, 4])[1]) + 2]; info.rh = [x + w + 4, y + ((ARMS[ra][0] || [0, 4])[1]) + 2];
  if (la === 'up') info.lh = [x - 2, y - 3]; if (ra === 'up') info.rh = [x + w + 2, y - 3];
  if (view === 'back') return info;
  for (const right of [false, true]) {
    let [rows, dy] = EYES[right ? eyesR || eyes : eyes]; if (!rows.length) continue;
    const gw = wid(rows); if (right && (eyesR || eyes) !== 'focus') rows = rows.map(r => r.padEnd(gw, '.').split('').reverse().join(''));
    f.art(rows, (right ? x + w - 3 - (gw - (gw >> 1)) : x + 3 - (gw >> 1)) + look, y + dy + lookv, { map: mapE });
  }
  if (la === 'front') arm(la, false); if (ra === 'front') arm(ra, true);
  return info;

  function turned() {
    const yaw = view.startsWith('q2') ? 2 : view[0] === 'q' ? 1 : 3, left = view.endsWith('l');
    let A = la, B = ra, lg = legs, ld = ldx, lk = look, e1 = eyes, e2 = eyesR || eyes;
    if (left) { A = ra; B = la; lg = [...legs].reverse(); ld = [...ldx].reverse().map(v => -v); lk = -look; e1 = e2; e2 = eyes; }
    const L = left ? new Spr(f.w, f.h) : f, X = left ? 30 : x;   // draw facing right, mirror after
    let lh, rh, bx = X, bw = w;
    if (yaw === 3) {
      const sw = 10, sx = X + ((w - sw) >> 1); bx = sx; bw = sw;
      [[1, lg[0]], [sw - 3, lg[3]]].forEach(([l, up], i) => { const n = legH - up; if (n > 0) { L.rect(sx + l, y + h, 2, n, body); if (!i) L.rect(sx + 1, y + h, 1, n, shade); } });
      L.rect(sx, y, sw, h, body); L.rect(sx, y, 1, h, shade); if (top) L.rect(sx, y, sw, 1, shade);
      if (B === 'up') { L.rect(sx + sw - 4, y - 3, 3, 3, body); L.rect(sx + sw - 4, y - 1, 3, 1, shade); rh = [sx + sw - 2, y - 3]; }
      else if (B !== 'none') { const dy = { high: 1, mid: 2, wave: 0, low: 7, down: 7 }[B] ?? 4; L.rect(sx + sw, y + dy, 1, 4, shade); L.rect(sx + sw + 1, y + dy, 2, 4, body); rh = [sx + sw + 3, y + dy + 2]; }
      else rh = [sx + sw, y + 6];
      lh = [sx, y + 6];
      let [rows, dy] = EYES[e2]; if (rows.length) { const gw = wid(rows); rows = rows.map(r => gw > 2 ? r.slice(gw - 2) : r); L.art(rows, sx + sw - 2 + lk, y + dy + lookv - tilt, { map: mapE }); }
      if (tilt) L.rect(sx + (sw >> 1), y - 1, sw - (sw >> 1), 1, top ? shade : body);
    } else {
      const band = yaw === 1 ? 2 : 3;
      (yaw === 1 ? [1, 5, w - 7, w - 3] : [0, 4, w - 6, w - 2]).forEach((l, i) => { const n = legH - lg[i]; if (n > 0) { L.rect(X + l + ld[i], y + h, 2, n, body); if (!i) L.rect(X + l + ld[i], y + h, yaw === 1 ? 1 : 2, n, shade); } });
      L.rect(X, y, w, h, body); L.rect(X, y, band, h, shade); if (top) L.rect(X, y, w, 1, shade);
      if (tilt) L.rect(X + (w >> 1) - 1, y - 1, w - (w >> 1) + 1, 1, top ? shade : body);
      lh = [X, y + 6];
      if (A !== 'none' && A !== 'front') {
        if (yaw === 2 && ['side', 'mid', 'high', 'low'].includes(A)) { const dy = ARMS[A][0][1]; L.rect(X - 3, y + dy, 3, 4, shade); L.rect(X, y + dy, band, 4, body); lh = [X - 3, y + dy + 2]; }
        else {
          for (const [dx, dy, aw, ah] of ARMS[A]) {
            L.rect(X + dx, y + dy, aw, ah, body);
            if (dx < 0) { const ns = ['up', 'wave', 'down'].includes(A) ? 1 : Math.max(1, Math.min(aw, -dx) - 2); L.rect(X + dx, y + dy, ns, ah, shade); if (dx + aw >= 0 && A !== 'up' && A !== 'wave') L.rect(X, y + dy, band, ah, body); }
          }
          const [dx, dy, aw, ah] = ARMS[A][0]; lh = A === 'up' || A === 'wave' ? [X + dx + aw / 2, y + dy] : [X + dx, y + dy + ah / 2];
        }
      }
      if (B === 'none' || B === 'front') rh = [X + w, y + 6];
      else if (B === 'up' || B === 'wave') { const ax = X + w - 5 + (B === 'wave' ? 1 : 0) - tilt; L.rect(ax, y - 3 - tilt, 4, 3, body); L.rect(ax, y - 1 - tilt, 4, 1, shade); rh = [ax + 2, y - 3 - tilt]; }
      else if (yaw === 1) { const dy = clamp(ARMS[B][0][1], 0, h - 4) + 1; L.rect(X + w, y + dy, 1, 2, body); rh = [X + w + 1, y + dy + 1]; }
      else { const dy = { high: 3, mid: 4, low: 8, down: 8 }[B] ?? 6; L.rect(X + w, y + dy, 3, 3, body); L.rect(X + w + 3, y + dy + 1, 1, 2, shade); rh = [X + w + 4, y + dy + 1]; }
      [[e1, 0], [e2, 1]].forEach(([name, near]) => {
        let [rows, dy] = EYES[name]; if (!rows.length) return; const gw = wid(rows);
        let ox = yaw === 1 ? (near ? X + w - 3 - (gw - (gw >> 1)) + 1 : X + 3 - (gw >> 1) + 2) : (near ? X + w - gw : X + 7 - (gw >> 1)); ox += lk;
        rows = rows.map(r => r.slice(0, Math.max(0, X + w - ox))); L.art(rows, ox, y + dy + lookv - (near ? tilt : 0), { map: mapE });
      });
    }
    if (left) {
      const c2 = 2 * X + w, sh = x - X;
      for (let yy = 0; yy < L.h; yy++) for (let xx = 0; xx < L.w; xx++) { const c = L.px[yy * L.w + xx]; if (c) f.put(c2 - 1 - xx + sh, yy, c); }
      const m = p => [c2 - p[0] + sh, p[1]]; [lh, rh] = [m(rh), m(lh)]; bx = c2 - bx - bw + sh;
    }
    info.lh = lh; info.rh = rh; info.x = bx; info.w = bw; return info;
  }
}

// the cross-legged pose, traced frame by frame from the official zen emoji (24 wide). he folds his legs, sits, closes his eyes, forms the gesture, breathes
const ZENL = ['...OOOoOOOooooOOOoOOO...', '..OOOooOOooooooOOooOOO..', '..OOOOoOOOOooOOOOoOOOO..', '...OOO..OOO..OOO..OOO...'], ZEN = (() => {
  const B = '....OOOOOOOOOOOOOOOO....', W = 'OOOOOOOOOOOOOOOOOOOOOOOO', e1 = '....OKOOKOOOOOOKOOKO....', a1 = '.OOOOKOOKOOOOOOKOOKOOOO.', e2 = '....OOKKOOOOOOOOKKOO....', a2 = '.OOOOOKKOOOOOOOOKKOOOOO.', g = 'O.OOOOOOOOOOOOOOOOOOOO.O', g2 = 'O.OOOOKKOOOOOOOOKKOOOO.O', D = '.OOOOOOOOOOOOOOOOOOOOOO.', L = ZENL;
  return { fold: [B, B, e2, e2, W, W, W, W, B, B, '...OOOoOOOOOOOOOOoOOO...', '...OOooOOooooooOOooOO...', '...OOO.OOO....OOO.OOO...', '....OO..OO....OO..OO....'], sit: [B, B, e1, e2, D, D, D, D, B, B, ...L], h0: [B, B, e1, a2, '..OOOOOOOOOOOOOOOOOOOO..', W, W, B, B, B, ...L], h1: [B, B, a1, g2, W, W, B, B, B, B, ...L],
    rest: [B, B, e1, a2, g, W, W, B, B, B, ...L], up1: [B, B, e1, a2, g, W, W, B, B, B, B, ...L], up2: [B, e1, a2, g, W, W, B, B, B, B, B, ...L], down: [B, e1, a2, g, W, W, B, B, B, B, ...L], slit: [B, B, B, '.OOOOKKKKOOOOOOKKKKOOOO.', g, W, W, B, B, B, ...L], open: [B, B, e2, a2, g, W, W, B, B, B, ...L] };
})();
const ZEN_IN = [[.16, 'fold'], [.18, 'sit'], [.16, 'h0'], [.16, 'h1']], ZEN_BREATH = [[.84, 'rest'], [.26, 'up1'], [.5, 'up2'], [.16, 'down']], ZEN_OUT = [[.08, 'slit'], [.5, 'open'], [.16, 'fold']];   // seconds, as in the original
const zenBreath = t => seqAt(mod(t, 1.76), ZEN_BREATH);
function zenPose(f, x, y, map, k = 'rest') { const a = ZEN[k], top = y + 14 - a.length, e = k === 'up2' || k === 'down' ? 1 : 2, ay = top + e + 3; f.art(a, x - 4, top, { map }); return { x, y: top, w: 16, h: 12, hx: x + 8, top, view: 'front', shade: 'o', lh: [x - 4, ay], rh: [x + 20, ay] }; }

// ---------------------------------------------------------------- hats: [art, rows it sinks onto the head, x nudge]
const HATS = {
  knit: [`
    ....n...............
    .nnnBn..............
    nnBnBBn.............
    .nnBnBn.............
    nnnnnnnnnnnn........
    nnnnnnnnBnBBnn......
    .nnnnnBnBBnBBBn.....
    ...nnnBBnnnnnnnn....
    ...nnnnnBBBBBnBBnn..
    ..nnnBBBnBBBBnBBBnn.
    .nnBnBBBnBBBBnBBBnBn
    .nnBnBBBnBnnnnnnnnBn
    .nnnnnnnnnoooooooonn
    .nnnnooooo.........n
    ..n.................`, 3, -1, { n: 'A', B: 'a' }],
  // everything below follows the official recipe: a crown as wide as his head, a thick brim one pixel wider on each side, 3 tones, not too tall, 'o' = shadow on his forehead
  // traced from the official art, like the knit one: flat red, a white band, a square pom-pom. leave it alone
  santa: [`
    .......RRRRRRR......
    .....RRRRRRRRRRR....
    ....RRRRRRRRRRRRWW..
    ....RRRRRRRRRRR.WW..
    ...RRRRRRRRRRRR.....
    ...RRRRRRRRRRRR.....
    ..RRRRRRRRRRRRRR....
    ..RRRRRRRRRRRRRR....
    .WWWWWWWWWWWWWWWW...
    WWWWWWWWWWWWWWWWWW..
    WWWWWWWWWWWWWWWWWW..`, 1, 1, { R: '#e05a5c' }],
  beanie: [`
    ........WWWW........
    .......WWWWWw.......
    .......WWWwww.......
    ......RRRRRRRm......
    ....RRHRRmRRRmRm....
    ...RHRRRmRRRmRRRm...
    ..RHRRRmRRRmRRRmRm..
    ..RHRRmRRRmRRRmRRm..
    ..RRHmRRRmRRRmRRRm..
    .HRmHRmHRmHRmHRmHRm.
    .HRmHRmHRmHRmHRmHRm.
    ..oooooooooooooooo..`, 2, 0, { H: '#ea6a62' }],
  bobble: [`
    ........TTTT........
    .......TTTTyy.......
    ........yyyy........
    ......lEEEEEEe......
    ....lEEEEEEEEEEe....
    ...lETEEETEEETEEe...
    ..lETTTETTTETTTEEe..
    ..lEETEEETEEETEEee..
    ..lETETETETETETEee..
    .TTyTTyTTyTTyTTyTTy.
    .TTyTTyTTyTTyTTyTTy.
    ..oooooooooooooooo..`, 2, 0, { l: '#8fcb84' }],
  ushanka: [`
    .....qNNNNNNNNn.....
    ...qNNNNNNNNNNNNn...
    ..qNqNNNNNNNNNNNnn..
    ..qNNNNNNNNNNNNNNn..
    ..TqqTqqqqqqqqTqqh..
    .TqqTqqqqRRqqqqTqqh.
    .qqTqqqTRUURqTqqTqh.
    TqqqTqqqqRRqqqTqqqTh
    qTqqqqTqqqqTqqqqTqqh
    qqTooooooooooooooTqh
    qTq..............qTh
    Tqq..............qqh
    qqT..............Tqh
    .qh..............qh.`, 6, 0, { h: '#8f6644' }],
  antlers: [`
    .NN..NN......NN..NN.
    ..NN.NN.N..N.NN.NN..
    ...NNNN.N..N.NNNN...
    ....NNNNN..NNNNN....
    .....qNNn..qNNn.....
    ..qq..qNn..qNn..nn..
    .qNNq.qNn..qNn.qNNn.
    .qNTNqqNn..qNnqNTNn.
    ..qNNRRRRRRRRRRNNn..
    ..RHRRRRRRRRRRRRRm..
    ..oooooooooooooooo..`, 2, 0, { H: '#ea6a62' }],
  elf: [`
    .UU.....lEEEEEe.....
    UUUY..lEEEEEEEEe....
    UUYYEEEEEEEEEEEEe...
    .YY.eeelEEEEEEEEe...
    .....llEEEEEEEEEEe..
    ....llEEEEEEEEEEEe..
    ..llEEEEEEEEEEEEEe..
    .RRRRRRRRRRRRRRRRRm.
    .RHHRRRRRRRRRRRRRmm.
    .RRRmRRRmRRRmRRRmRm.
    ..RmooRmooRmooRmoo..`, 2, 0, { H: '#ea6a62', l: '#8fcb84' }],
  tophat: [`
    ....kkkkkkkkkkkk....
    ....khkkkkkkkkXX....
    ....khhkkkkkkkXX....
    ....khhkkkkkkkXX....
    ....khkkkkkkkkXX....
    ....RHHRRRRREeEm....
    ....RHRRRRRRRZmm....
    ....mmmmmmmmmmmm....
    ..khhkkkkkkkkkkkkX..
    .khkkkkkkkkkkkkkkXX.
    .XXXXXXXXXXXXXXXXXX.
    ..oooooooooooooooo..`, 2, 0, { h: '#6a6470', H: '#ea6a62' }],
  tree: [`
    .........UU.........
    .......UUUUUU.......
    ........UUUU........
    ........lEEe........
    .......lERExe.......
    .....WWEEEEEEee.....
    .......lEEUee.......
    ......lZEEEEee......
    ....WWEEEEEBEEee....
    ......lEEEEEee......
    ....lUEEEEEEEZee....
    ...lEEEEZEEEEEUee...
    ..WWWEEEEEEEEEEeew..
    .WWWWWWWWWWWWWWWWWw.
    .WWWWWWWWWWWWWWWWww.
    ..oooooooooooooooo..`, 2, 0, { x: 'E', l: '#8fcb84' }],
  bow: [`
    ....ZZZ......ZZZ....
    ...ZrrZZ....ZrrZZ...
    ..ZrrZZZZ..ZZrZZZH..
    ..ZrZZHHZrrZHHZZZH..
    ..ZZZHHHZrZZHHHZHH..
    ...HHHHHZHHZHHHHH...
    ......ZZHHHHZH......
    .....ZZH.ZZ.ZZH.....
    .UUUUUUUUUUUUUUUUUY.
    .YYYYYYYYYYYYYYYYYY.
    ..oooooooooooooooo..`, 2, 0, { H: '#b83c5c' }],
  frog: [`
    ...lEEE......lEEE...
    ..lWWWWE....lWWWWE..
    ..EWWKKE....EWWKKe..
    ..EWWKKEEEEEEWWKKe..
    ..lEWWEEEEEEEEWWEe..
    ..lEEEEEEEEEEEEEEe..
    ..lEEEEEEEEEEEEEEe..
    ..lrrEeEEEEEEeErre..
    .EEEEEEeeeeeeEEEEee.
    .EEEEEEEEEEEEEEEEee.
    ..oooooooooooooooo..`, 2, 0, { l: '#8fcb84' }],
  wizard: [`
    .............hbb....
    ...........hbbbbX...
    .........hbbbbbbX...
    ........hbbUbbbX....
    .......hbbbbbbbX....
    ......hbbbbUbbbbX...
    .....hbUbbbbbbbbX...
    .....hbbbbbbbUbbX...
    ....YYYYYYUUYYYyy...
    ....YYYYYYUUYYYyy...
    .hhbbbbbbbbbbbbbbbX.
    hhbbbbbbbbbbbbbbbbXX
    ..XXXXXXXXXXXXXXXX..
    ..oooooooooooooooo..`, 2, 0, { h: '#5f68b8', y: '#b8803a' }],
  mushroom: [`
    ......HHRRRRRR......
    ....HHWWWRRRRRRR....
    ...HRWWWWWRRRWWRR...
    ..HRRWWWWWRRWWWWRm..
    ..HRRRWWWRRRWWWWRm..
    .HRWWRRRRRRRRWWRRRm.
    .RWWWWRRRWWWRRRRWWm.
    .RWWWWRRWWWWWRRWWWm.
    .RRWWRRRRWWWRRRRWmm.
    ..mmmmmmmmmmmmmmmm..
    ...TTyTTyTTyTTyTT...
    ..oooooooooooooooo..`, 2, 0, { H: '#ea6a62', y: '#d8b880' }],
  // spring
  straw: [`
    .....yyyyyyyyyy.....
    ....yYYyYYyYYyYq....
    ....yYYYYYYYYYYq....
    ....yYyYYyYYyYYq....
    ....RHRRRRRRRRRm....
    ....RRRRRRRRRRRm....
    .yyyYYYYYYYYYYYYqqq.
    yYYyYYyYYyYYyYYyYYqq
    .qqqqqqqqqqqqqqqqqq.
    ..oooooooooooooooo..`, 2, 0, { H: '#ea6a62', Y: '#ecc46a', q: '#b98a48', y: '#fbe3a4' }],
  flowercrown: [`
    ..ZZZ..WWW..UU.WWW..
    .ZrrZZWWWWWUFFWWWWW.
    .ZrUZZWWUWWUFFWWUWW.
    .ZZZZEWWWWWEUUWWWWW.
    .EZZEEeWWWeEEEeWWWe.
    .EEeEEEeEEEeEEEeEEe.
    .leEEleEEleEEleEEle.
    ..oooooooooooooooo..`, 2, 0, { l: '#8fcb84' }],
  bucket: [`
    .....SBBBBBBBBV.....
    ....SBBBBWBBBBBV....
    ....SBBBWUWBBBBV....
    ....SBBBBWBBBBBV....
    ...SBBBBBBBBBBBBV...
    ...VVVVVVVVVVVVVV...
    ..SBBBBBBBBBBBBBBV..
    .SBBBBBBBBBBBBBBBVV.
    .VVVVVVVVVVVVVVVVVV.
    ..oooooooooooooooo..`, 2, 0, {}],
  bee: [`
    ...kk..........kk...
    ...kk..........kk...
    .....k........k.....
    .....yUUUUUUUUY.....
    ...yUUUUUUUUUUUUY...
    ..yyUUUUUUUUUUUUUY..
    ..kkkkkkkkkkkkkkkk..
    ..yyUUUUUUUUUUUUYY..
    .yUUUUUUUUUUUUUUUYY.
    .kkkkkkkkkkkkkkkkkk.
    ..oooooooooooooooo..`, 2, 0, { y: '#fff0a0' }],
  flowerpot: [`
    .......rrr.rrr......
    .......rrZUZrr......
    ........ZUUUZ.......
    .......rrZUZrr......
    .......rrreerr......
    .....lE...E..lE.....
    ......EE..E.EE......
    .......eEEEEe.......
    ..hFFFFFFFFFFFFFFn..
    ..hFFFFFFFFFFFFFnn..
    ..nnnnnnnnnnnnnnnn..
    ...hFFFFFFFFFFFFn...
    ...hFFFFFFFFFFFnn...
    ..oooooooooooooooo..`, 2, 0, { F: '#c86a4a', h: '#e28f6a', n: '#94442f', l: '#8fcb84' }],
  // summer. the sunglasses sit on top of his head: nothing goes on his face but his eyes
  shades: [`
    ..RRRRRRR..RRRRRRR..
    ..RkSSkkRRRRkSSkkR..
    ..RkSkkkRHHRkSkkkR..
    ..RkkkkkR..RkkkkkR..
    ...HHHHH....HHHHH...`, 1, 0, { H: '#a8303a', k: '#2a2638' }],
  melon: [`
    ......lEEEEEEe......
    ....lEEeEEEeEEEe....
    ...lEeEEEeEEEeEEe...
    ..lEEeEEEeEEEEeEEe..
    ..lEeEEEEeEEEEeEEe..
    ..lEEeEEEEeEEEeEee..
    .WWWWWWWWWWWWWWWWWw.
    .RRKRRRRKRRRRKRRRHm.
    ..oooooooooooooooo..`, 2, 0, { l: '#8fcb84' }],
  captain: [`
    ......WWWWWWWW......
    ...WWWWWWWWWWWWww...
    ..WWWWWWWWWWWWWwwL..
    ..wWWWWWWWWWWWwwwL..
    ...VbbbbbUUbbbbbX...
    ...VbbbbUYYUbbbbX...
    ...VbbbbbUUbbbbbX...
    .kkkkkkkkkkkkkkkkkX.
    ..oooooooooooooooo..`, 2, 0, { k: '#2a2638' }],
  paperboat: [`
    .........WW.........
    ........WWLL........
    .......WWWLLL.......
    ......WWWWLLLL......
    .WW..WWWWWLLLLL..LL.
    .WWWWWWWWWLLLLLLLLL.
    ..WWWWWWWWWWWWLLLL..
    ..WWWWWWWWWWWWWLLL..
    ..wwwwwwwwwwwwwwgg..
    ..oooooooooooooooo..`, 2, 0, { L: '#d3d8ea', g: '#a9b0c8' }],
  party: [`
    ........UUU.........
    .......UUUUY........
    ........YYY.........
    ........rZH.........
    .......rZBBV........
    .......ZBBYY........
    ......rBBYYZH.......
    ......ZBYYZZH.......
    .....ZYYZZBBYV......
    ....rYYZZBBYYZH.....
    ....ZYZZBBYYZZH.....
    ...WWwWWwWWwWWwWw...
    ..oooooooooooooooo..`, 2, 0, { H: '#b83c5c' }],
};
const HAT_NAMES = {
  knit: 'the good hat', santa: 'santa hat', beanie: 'red beanie', bobble: 'pom-pom hat', ushanka: 'ushanka', antlers: 'antlers', elf: 'elf hat', tophat: 'fancy top hat',
  straw: 'straw hat', flowercrown: 'flower crown', bucket: 'bucket hat', bee: 'bee hat', flowerpot: 'an actual flower pot',
  shades: 'sunglasses, up there', melon: 'half a melon', captain: 'captain hat', paperboat: 'paper boat',
  tree: 'an entire tree', bow: 'gift bow', frog: 'frog hat', wizard: 'wizard hat', mushroom: 'mushroom hat', party: 'party hat', earmuffs: 'earmuffs', headphones: 'headphones',
};
function drawHat(f, info, name, dx, dy) { // no hat ever covers his eyes: they're remembered and put back on top
  if (!name) return; const K = C('K'), eyes = []; if (!info.view.startsWith('b')) for (let y = info.top + 1; y < info.top + 7; y++) for (let x = info.x; x < info.x + info.w; x++) if (f.px[y * f.w + x] === K) eyes.push(y * f.w + x);
  putHat(f, info, name, dx, dy); for (const k of eyes) f.px[k] = K;
}
function putHat(f, info, name, dx = 0, dy = 0) {
  const x = info.x + dx, y = info.top + dy, w = info.w, left = info.view.endsWith('l');
  if (name === 'headphones' || name === 'earmuffs') {
    const fluff = name === 'earmuffs', [hi, c, lo] = fluff ? ['#ffd0da', 'r', 'Z'] : ['B', 'V', '#1b3a66'], [b1, b2] = fluff ? ['#d8d4e2', 'g'] : ['V', '#1b3a66'];
    const side = info.view[0] === 's', far = info.view.startsWith('q2'), cups = side ? [x + (w - 5) / 2] : far ? [left ? x + w - 5 : x] : [x - 4, x + w - 1];   // turned away, one ear is enough. never over his eyes
    if (side) f.rect(cups[0] + 1, y - 3, 3, 3, b1); else { f.rect(x + 2, y - 4, w - 4, 1, b1); f.rect(x + 2, y - 3, w - 4, 1, b2); f.rect(x, y - 3, 2, 2, b1); f.rect(x + w - 2, y - 3, 2, 2, b2); f.rect(x - 1, y - 2, 2, 2, b1); f.rect(x + w - 1, y - 2, 2, 2, b2); }
    for (const X of cups) { f.rect(X + 1, y - 1, 3, 7, c); f.rect(X, y, 5, 5, c); f.rect(X + 1, y, 2, 1, hi); f.put(X + 1, y + 1, hi); f.rect(X + 1, y + 5, 3, 1, lo); f.rect(X + 4, y + 1, 1, 4, lo); if (fluff) { f.put(X, y - 1, c); f.put(X + 4, y - 1, c); f.put(X + 2, y + 3, hi); f.put(X, y + 5, lo); f.put(X + 4, y + 5, lo); } else f.rect(X + 2, y + 2, 1, 2, hi); }
    f.rect(x + 4, y, w - 8, 1, info.shade || null); return;
  }
  const [art, sink, nx, map] = HATS[name]; let rows = rowsOf(art); if (name === 'ushanka' && w < 16) rows = rows.map(r => r.slice(0, 2 + w / 2) + r.slice(18 - w / 2)); const aw = wid(rows);
  f.art(rows, rnd(x + w / 2 - aw / 2) + (left ? -nx : nx), y - rows.length + sink, { flip: left, map: { ...map, o: info.shade || null } });
}
// what he'd pick from behind his back, by season
const WARM = ['straw', 'flowercrown', 'bucket', 'bee', 'flowerpot'], SUNNY = ['shades', 'melon', 'captain', 'paperboat'], XMAS = ['santa', 'elf', 'antlers', 'tree'], COLD = ['santa', 'beanie', 'bobble', 'ushanka', 'antlers', 'elf', 'tree', 'earmuffs', 'knit'];
const hatsNow = () => Object.keys(HAT_NAMES).filter(h => W0.g > .5 ? !COLD.includes(h) && (W0.heat > .5 || !SUNNY.includes(h)) : !WARM.includes(h) && !SUNNY.includes(h));
const hatH = n => n in HATS ? rowsOf(HATS[n][0]).length - HATS[n][1] : 4;
function hatSprite(name) { const s = new Spr(34, 32, 17, 29); drawHat(s, { x: 9, top: 23, w: 16, view: 'front', shade: null }, name); return s; }

// ---------------------------------------------------------------- little props he can hold
const ITEMS = {
  mug: `
    GGGGG..
    GNNNGGG
    GWWWG.G
    GRRRG.G
    GWWWGGG
    .GGG...`,
  tea: `
    GEEEG
    Geeeg
    Geeeg
    .ggg.`,
  cone: `
    .rrr.
    rrrWr
    rrrrr
    qNqNq
    .NqN.
    .qNq.
    ..N..`,
  book: `
    BBBBB
    BWWWB
    BBBBB
    BWWWB
    BBBBB`,
  star: `
    ...U...
    ...U...
    .UUUUU.
    ..UUU..
    ..U.U..`,
  gift: `
    .Z.Z.
    ..Z..
    BBZBB
    BBZBB
    BBZBB`,
  heart: `
    .Z.Z.
    ZZZZZ
    ZZZZZ
    .ZZZ.
    ..Z..`,
  heartS: `
    Z.Z
    ZZZ
    .Z.`,
  note: `
    .B.
    .BB
    .B.
    BB.
    BB.`,
  note2: `
    BBBB
    B..B
    B..B
    BB.BB
    BB.BB`,
  z: `
    BBB
    .B.
    BBB`,
  z2: `
    BBBB
    ..B.
    .B..
    BBBB`,
  bang: `
    .R.
    .R.
    .R.
    ...
    .R.`,
  sparkle: `
    .W.
    WUW
    .W.`,
  puff: `
    .L.
    LWL
    .L.`,
  marsh: `
    WW
    WW`,
};
const item = (f, name, x, y, o) => f.art(ITEMS[name], fl(x), fl(y), o);

// snow settling on whatever is on top of him: one or two pixels over every column's highest pixel
function pileSnow(f, amt, x0, x1) {
  if (amt <= 0) return;
  for (let x = x0; x < x1; x++) {
    let y = 0; while (y < f.h && !f.px[y * f.w + x]) y++; if (y >= f.h - 14) continue;
    const e = 1 - Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)), n = rnd(amt * (1 + 2.6 * e) + h01(x, 5) * amt * .8);
    for (let k = 1; k <= n; k++) f.put(x, y - k, k === 1 && n > 1 ? 'w' : 'W');
  }
}
