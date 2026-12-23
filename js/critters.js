'use strict';
/* critters and people. All face RIGHT unless flipped. */
const ART = {
  bunny: [`
    .....W.W..
    .....WrWr.
    .....WrWr.
    .....WWWW.
    ..WWWWWKWZ
    .WWWWWWWW.
    WWWWWWWWw.
    wWWWWWww..
    .WWw.WW...`, `
    ....W.W...
    ....WrWr..
    .....WWWW.
    .WWWWWWKWZ
    WWWWWWWWW.
    wWWWWWWw..
    .WWWww....
    WW...WW...`],
  squirrel: [`
    .QQ.......
    QqqQ......
    QqqqQ..Q..
    .QqqQ.QQQ.
    ..QqQQQKQQ
    ...QQQQQQ.
    ...QQQTT..
    ..QQQQTT..
    ...QQ.QQ..`, `
    ..QQ......
    .QqqQ.....
    .QqqqQ.Q..
    ..QqqQQQQ.
    ...QqQQKQQ
    ...QQQQQQ.
    ..QQQQTT..
    ..QQ...QQ.`],
  fox: [`
    ............1...1...
    ............11.11...
    W...........11111...
    WW11.......1111K111K
    .W1111111111111WWWW.
    ..111111111111WWW...
    ....11111111111.....
    ....11.11..11.11....
    ....k...k..k...k....`, `
    ............1...1...
    ............11.11...
    ............11111...
    WW11.......1111K111K
    WW1111111111111WWWW.
    ..111111111111WWW...
    ....11111111111.....
    .....11.1..1.11.....
    .....k..k..k.k......`],
  penguin: [`
    ....kkkk....
    ...kkkkkk...
    ..kkWkkWkk..
    ..kWKWWKWk..
    ..kWWFFWWk..
    ...kWFFWk...
    ..kkWWWWkk..
    .kkWWWWWWkk.
    kkWWWWWWWWkk
    kkWWWWWWWWkk
    k.WWWWWWWW.k
    ..WWWWWWWW..
    ..kWWWWWWk..
    ..FFF..FFF..`, `
    ....kkkk....
    ...kkkkkk...
    ..kkWkkWkk..
    ..kWKWWKWk..
    ..kWWFFWWk..
    ...kWFFWk...
    ..kkWWWWkk..
    kkkWWWWWWkkk
    k.WWWWWWWW.k
    ..WWWWWWWW..
    ..WWWWWWWW..
    ..WWWWWWWW..
    ..kWWWWWWk..
    .FFF....FFF.`],
  deer: [`
    ...............n.n.n
    ...............nnn.n
    .................nnn
    ..............N.nNn.
    ...............NNKN.
    ...............NNNNk
    ..NNNNNNNNNNNNNNN...
    .WNNNqNNNqNNNNNNT...
    .WNNNNNqNNNqNNNT....
    ..NNNNNNNNNNNNT.....
    ..NN.N......NN.N....
    ..N..N......N..N....
    ..N..N......N..N....
    ..n..n......n..n....`, `
    ...............n.n.n
    ...............nnn.n
    .................nnn
    ..............N.nNn.
    ...............NNKN.
    ...............NNNNk
    ..NNNNNNNNNNNNNNN...
    .WNNNqNNNqNNNNNNT...
    .WNNNNNqNNNqNNNT....
    ..NNNNNNNNNNNNT.....
    ..N.NN......N.NN....
    ..N..N......N..N....
    .N....N....N....N...
    .n....n....n....n...`],
  gnu: [`
    ...............T....T.
    ..............T.....T.
    ..............TT...TT.
    ...ggggggg....nTTTTTn.
    ..ggggggggggggnggggnn.
    .ggggggggggggngggKggg.
    .gggggggggggnngggggggg
    .gggggggggggnnggggggkk
    .n.ggggggggggnngggggg.
    .n.gggggggggg.nTTTT...
    .n.ggg....ggg..TTTT...
    ...g.g....g.g...TT....
    ...g.g....g.g...T.....
    ...k.k....k.k.........`, `
    ...............T....T.
    ..............T.....T.
    ..............TT...TT.
    ...ggggggg....nTTTTTn.
    ..ggggggggggggnggggnn.
    .ggggggggggggngggKggg.
    .gggggggggggnngggggggg
    .gggggggggggnnggggggkk
    n..ggggggggggnngggggg.
    n..gggggggggg.nTTTT...
    ...ggg....ggg..TTTT...
    ..g..g...g..g...TT....
    ..g...g..g...g..T.....
    ..k...k..k...k........`],
  bird: [`
    ...RR..
    ..RRKFF
    RRRRR..
    .RRTT..
    ..k.k..`, `
    .RR.RR.
    ..RRKFF
    RRRRR..
    ..TT...`, `
    ...RR..
    ..RRKFF
    RRRRR..
    RR.TT..`],
  cat: [`
    k.......k..k
    k.......kkkk
    .k......kUkU
    .kkkkkkkkkkk
    ..kkkkkkkkk.
    ..kkkkkkkk..
    ..k.k..k.k..
    ..k.k..k.k..`, `
    .k......k..k
    k.......kkkk
    k.......kUkU
    .kkkkkkkkkkk
    ..kkkkkkkkk.
    ..kkkkkkkk..
    ..kk...kk...
    .k..k.k..k..`],
  owl: [`
    .Q....Q.
    .QQQQQQ.
    .QUKQUK.
    .QUUQUU.
    .QQFFQQ.
    QQTQTQQQ
    QQQTQTQQ
    .QTQTQQ.
    ..k..k..`],
  goat: [`
    ............g.g...
    ............gg.g..
    ...........WWWW...
    ...........WKWWW..
    ..WWWWWWWWWWWWWr..
    .WWWWWWWWWWWWT....
    .wWWWWWWWWWWWT....
    ..wWWWWWWWWw......
    ..WW.W...WW.W.....
    ..W..W...W..W.....
    ..k..k...k..k.....`],
  capy: [`
    ...N.N.......
    .NNNNNN......
    NNKNNNNNNNNN.
    nNNNNNNNNNNNN
    NNNNNNNNNNNNN
    .NNNNNNNNNNNN`],
  panda: [`
    ..............W...W.
    ..............11111.
    .212.........1W1K1WK
    21212..1111111WW1WWk
    .21211111111111WWW..
    ..2111111111111111..
    ...11111111111111...
    ...222.22..22.222...
    ...22..22..22..22...`, `
    ..............W...W.
    .21...........11111.
    2121.........1W1K1WK
    .2121..1111111WW1WWk
    ..212111111111WWW...
    ..2111111111111111..
    ...11111111111111...
    ....2222....2222....
    ....2..2....2..2....`],
  monkey: [`
    ...ffffff...
    ..ffffffff..
    ..fPPPPPPf..
    ..fPKPPKPf..
    ..fPPPPPPf..
    ...fPPPPf...
    ..ffffffff..
    .ffffffffff.
    .ffeffffeff.
    .ffeffffeff.
    ..ffffffff..
    ..ff....ff..`],
  duck: [`
    ..YYY..
    .YYKYFF
    .YYYYY.
    Y.YYYYY
    YYYYYYY
    .YYYYY.`],
  yeti: [`
    .....WWWWWWWW.....
    ...WWWWWWWWWWWW...
    ..WWWaaaaaaaaWWW..
    ..WWaaWaaaaWaaWW..
    ..WWaaKaaaaKaaWW..
    ..WWaaaaaaaaaaWW..
    ..WWWaaKKKKaaWWW..
    .WWWWWWaaaaWWWWWW.
    WWWWWWWWWWWWWWWWWW
    WWWWWWWWWWWWWWWWWW
    WWWWWWWWWWWWWWWWWW
    WWwWWWWWWWWWWWWwWW
    WWwWWWWWWWWWWWWwWW
    WWwWWWWWWWWWWWWwWW
    aawWWWWWWWWWWWWwaa
    aawWWWWWWWWWWWWwaa
    ..wWWWWWWWWWWWWw..
    ..WWWWWWWWWWWWWW..
    ..WWWWWWwwWWWWWW..
    ..WWWWWw..wWWWWW..
    ..WWWWWw..wWWWWW..
    ..WWWWWw..wWWWWW..
    .aaaaaaw..waaaaaa.`],
};
const BEAR = `
  ................nnnnnnnnnn..............
  ............nnnnNNNNNNNNNNnnnn..........
  ..........nnNNNNNNNNNNNNNNNNNNnn........
  ........nnNNNNNNNNNNNNNNNNNNNNNNnn......
  .nn.nn.nNNNNNNNNNNNNNNNNNNNNNNNNNNn.....
  nNNnNNnNNNNNNNNNNNNNNNNNNNNNNNNNNNNn....
  nNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNn...
  nNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNn..
  nNKKKNKKKNNNNNNNNNNNNNNNNNNNNNNNNNNNNn..
  NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNn.
  qqqqNNNNNNNnNNNNNNNNNNNNNNnNNNNNNNNNNNn.
  kkqqqNNNNNNNnnNNNNNNNNNNNNNnNNNNNNNNNNn.
  qqqqqNNNNNNNNNnnnNNNNNNNNNNNnnNNNNNNNNn.
  .qqqNNNNNNNNNNNNNnNNNNNNNNNNNNnnNNNNNn..
  ..nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn..`;
const CR = {};
const FOX = { 1: '#c8502a' };
for (const k in ART) CR[k] = ART[k].map(a => sprOf(a, { map: k === 'fox' ? FOX : k === 'panda' ? { 1: '#c0502c', 2: '#7a2e20' } : k === 'monkey' ? { f: '#b9ab98', e: '#8f8272', P: '#dc8272' } : k === 'yeti' ? { a: '#8fb0d8' } : {} }));

// bundled-up townsfolk, about 24 tall. opts can pin a look for the regulars
function villager(r, o = {}) {
  const coat = o.coat || r.pick(['#3f6fae', '#a8434a', '#4a7d5a', '#7a5aa8', '#c98a3e', '#3e6e78', '#8a5a48', '#5a5f86']), skin = o.skin || r.pick(['#f2c9a4', '#e0ac82', '#b97f58', '#8a5a40', '#f6d7bd']);
  const hair = o.hair || r.pick(['#3a2a26', '#6b4030', '#a8713e', '#1f1b24', '#c7c3cc', '#b5532e']), scarf = o.scarf || r.pick(['#d64a4a', '#f0c050', '#e8e2ee', '#5ab07a', '#ec8ab0']), hat = o.hat ?? r.i(0, 3), kid = o.kid;
  const cd = mixc(coat, '#000000', .25), hatC = o.hatC || r.pick([scarf, coat, '#d64a4a', '#e8e2ee', '#4a5a8a']), out = [];
  for (let f = 0; f < 2; f++) {
    const s = new Spr(16, 27, 8, 27), bh = kid ? 6 : 10, y0 = kid ? 6 : 2;
    // legs
    const lt = 27 - 4; s.rect(f ? 4 : 5, lt, 3, 3, '#3a3648'); s.rect(f ? 9 : 8, lt, 3, 3, '#3a3648'); s.rect(f ? 4 : 5, 26, 4, 1, '#231f2c'); s.rect(f ? 9 : 8, 26, 4, 1, '#231f2c');
    s.rect(3, lt - bh, 10, bh, coat); s.rect(3, lt - bh, 2, bh, cd); s.rect(2, lt - bh + 2, 2, bh - 4, cd); s.rect(12, lt - bh + 2, 2, bh - 4, coat); s.rect(13, lt - 3, 2, 2, skin); s.rect(8, lt - bh + 3, 1, 1, '#ffd34e'); s.rect(8, lt - bh + 6, 1, 1, '#ffd34e');
    const hy = lt - bh - 7; s.rect(4, hy, 8, 7, skin); s.put(8, hy + 3, 'K'); s.put(11, hy + 3, 'K');
    s.rect(4, hy, 8, 2, hair); s.rect(4, hy, 2, 5, hair);
    if (o.long) { s.rect(2, hy + 1, 3, 11, hair); s.rect(3, hy, 9, 2, hair); }
    if (o.beard) { s.rect(6, hy + 5, 6, 4, hair); s.rect(7, hy + 8, 5, 3, hair); s.rect(8, hy + 11, 3, 1, hair); s.rect(8, hy + 5, 2, 1, mixc(hair, '#000000', .3)); }
    if (o.glasses) { s.rect(7, hy + 2, 6, 1, '#5a6180'); s.rect(7, hy + 3, 6, 1, '#eaf4ff'); s.put(8, hy + 3, 'K'); s.put(11, hy + 3, 'K'); s.rect(7, hy + 4, 2, 1, '#eaf4ff'); s.rect(10, hy + 4, 3, 1, '#eaf4ff'); }
    if (!o.beard) { s.rect(4, hy + 6, 9, 2, scarf); s.rect(4, hy + 8, 2, 4, mixc(scarf, '#000000', .15)); }
    if (hat === 1) { s.rect(3, hy - 2, 10, 3, hatC); s.rect(4, hy - 3, 8, 1, hatC); s.rect(7, hy - 5, 2, 2, '#fff'); s.rect(3, hy, 10, 1, '#fff'); } else if (hat === 2) { s.rect(4, hy - 3, 8, 3, hatC); s.rect(3, hy - 1, 11, 1, mixc(hatC, '#000000', .3)); } else if (hat === 3) { s.rect(3, hy - 1, 9, 2, hatC); s.rect(5, hy - 3, 7, 2, hatC); s.rect(3, hy + 1, 2, 4, hatC); }
    out.push(s);
  }
  return out;
}
const FOLK = {
  rms: () => villager(new Rng(1), { hair: '#5d4535', long: 1, beard: 1, hat: 0, coat: '#a8434a', skin: '#f2c9a4' }),
  linus: () => villager(new Rng(2), { hair: '#b98a55', glasses: 1, hat: 0, coat: '#3e6e78', scarf: '#ffd34e', skin: '#f6d7bd' }),
};
