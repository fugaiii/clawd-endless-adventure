'use strict';
/* critters and people. All face RIGHT unless flipped. */
const ART = {
  bunny: [`
    .....1.1..
    .....1r1r.
    .....1r1r.
    .....1111.
    ..11111K1Z
    .11111111.
    111111112.
    21111122..
    .112.11...`, `
    ....1.1...
    ....1r1r..
    .....1111.
    .111111K1Z
    111111111.
    21111112..
    .11122....
    11...11...`],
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
  // ---- poses: what they do when they aren't walking
  deerGraze: [`
    ......................
    ......................
    ......................
    ......................
    ......................
    ......................
    ..NNNNNNNNNNNNNN...n..
    .WNNNqNNNqNNNNNNNn.nn.
    .WNNNNNqNNNqNNNNNNnn.n
    ..NNNNNNNNNNNN.NNNNnn.
    ..NN.N......NN.N.NNNN.
    ..N..N......N..N..NKN.
    ..N..N......N..N..NNNN
    ..n..n......n..n....Nk`],
  doe: [`
    ....................
    ....................
    ....................
    ..............N..N..
    ...............NNNN.
    ...............NNKN.
    ...............NNNNk
    ..NNNNNNNNNNNNNNN...
    .WNNNqNNNqNNNNNT....
    .WNNNNNqNNNqNNT.....
    ..NNNNNNNNNNNN......
    ..NN.N......NN.N....
    ..N..N......N..N....
    ..n..n......n..n....`, `
    ....................
    ....................
    ....................
    ..............N..N..
    ...............NNNN.
    ...............NNKN.
    ...............NNNNk
    ..NNNNNNNNNNNNNNN...
    .WNNNqNNNqNNNNNT....
    .WNNNNNqNNNqNNT.....
    ..NNNNNNNNNNNN......
    ..N.NN......N.NN....
    .N....N....N....N...
    .n....n....n....n...`],
  doeGraze: [`
    ....................
    ....................
    ....................
    ....................
    ....................
    ....................
    ....................
    ..NNNNNNNNNNNNNN....
    .WNNNqNNNqNNNNNNN...
    .WNNNNNqNNNqNNNNN...
    ..NNNNNNNNNNNN.NNNN.
    ..NN.N......NN.NNN..
    ..N..N......N..NNKN.
    ..n..n......n..n.NNk`],
  fawn: [`
    ........N..N.
    ........NNNN.
    ........NNKN.
    ........NNNNk
    .WNNNNNNNN...
    .WNWNNWNNT...
    ..NNNWNNN....
    ..N.N..N.N...
    ..N.N..N.N...
    ..n.n..n.n...`, `
    ........N..N.
    ........NNNN.
    ........NNKN.
    ........NNNNk
    .WNNNNNNNN...
    .WNWNNWNNT...
    ..NNNWNNN....
    ..NN...NN....
    .N..N.N..N...
    .n..n.n..n...`],
  moose: [`
    ..................TT..T..TT..
    .................TT.TTTTTT.TT
    .................TTTTTTTTTTTT
    ..................qTTTTTTTTq.
    ....................qqTTqq...
    .........22..........1111....
    .....222222222.....11111111..
    ..11111111111122..1111111K11.
    .1111111111111122111111111111
    .11111111111111111111.1111333
    .1111111111111111111...113333
    .111111111111111111.....1133.
    ..1111111111111111..11.......
    ..111.1111.111111...1........
    ..33...33...33.33............
    ..33...33...33.33............
    ..33...33...33.33............
    ..33...33...33.33............
    ..kk...kk...kk.kk............`, `
    ..................TT..T..TT..
    .................TT.TTTTTT.TT
    .................TTTTTTTTTTTT
    ..................qTTTTTTTTq.
    ....................qqTTqq...
    .........22..........1111....
    .....222222222.....11111111..
    ..11111111111122..1111111K11.
    .1111111111111122111111111111
    .11111111111111111111.1111333
    .1111111111111111111...113333
    .111111111111111111.....1133.
    ..1111111111111111..11.......
    ..111.1111.111111...1........
    ..33...33..33...33...........
    .33.....3333.....33..........
    .33.....3333.....33..........
    .33....33..33....33..........
    .kk....kk..kk....kk..........`],
  wolf: [`
    ..........1..1..
    ..........11.11.
    ..........11111.
    .........111K11.
    .........1111133
    .........1113333
    ........11133...
    .......111133...
    ......1111133...
    .....111111331..
    ....1111111.11..
    22..1111111.11..
    .22211111111.11.
    ..222.1111..133.`],
  wolfHowl: [`
    ...........1k...
    ...........133..
    ...........133..
    ..........1K33..
    .......1.1111...
    .......111113...
    .........1133...
    .......111133...
    ......1111133...
    .....111111331..
    ....1111111.11..
    22..1111111.11..
    .22211111111.11.
    ..222.1111..133.`],
  otter: [`
    ............QQQ..
    ....QQQQQQQQQQKQk
    ..QQQQQQQQQQQTTT.
    QQQ.QQQQQQQQTT...
    ....QQ.QQ.QQ.QQ..`, `
    .............QQQ.
    .....QQQQ.QQQQQKQk
    ...QQQQQQQQQQTTT..
    .QQQQQ..QQQQTT....
    QQ..Q...QQ........`],
  otterSlide: [`
    ..............QQQ.
    .....QQQQQQQQQQQKk
    QQQQQQQQQQQQQQTTT.
    ....TTTTTTTTTTT...`],
  seal: [`
    ............LLLL..
    ...........LLLLLL.
    ...........LKLLKL.
    ...........LWkkWL.
    G.........LLWWWWL.
    GG..LLLLLLLLLLLL..
    .GLLLLgLLLLLLLLL..
    .LLLLLLLLgLLLLWW..
    ..GLLgLLLLLLWWW...
    ...GGGGGGG.GGG....`],
  sealClap: [`
    ............LLLL..
    ...........LLLLLL.
    ...........LGLLGL.
    ...........LWkkWL.
    G.........LLWWWWL.
    GG..LLLLLLLLLLLL..
    .GLLLLgLLLLLLLLLGG
    .LLLLLLLLgLLLLLGG.
    ..GLLgLLLLLLWW....
    ...GGGGGGGGGG.....`],
  raccoon: [`
    ............g...g..
    .kk.........gg.gg..
    kGGk........ggggg..
    kkGGk.ggggggWkkWkk.
    .kkGGgggggggkKkkKk.
    ..kkgggggggggWWWWk.
    ....gggggggggg.....
    ....gggGGGggg......
    ....kk.kk.kk.kk....`, `
    ............g...g..
    ............gg.gg..
    .kkk........ggggg..
    kGGGk.ggggggWkkWkk.
    kkkGGgggggggkKkkKk.
    ..kkgggggggggWWWWk.
    ....gggggggggg.....
    ....gggGGGggg......
    ...kk...kkk...kk...`],
  dog: [`
    ...........1...1.
    ...........11.11.
    11.........11111.
    .11.......1K11K1.
    ..111111111WWkWW.
    ..11111111RRRRR..
    ..1111111WWRWW...
    ..W111111WWWW....
    ..WW.WW..WW.WW...`, `
    ...........1...1.
    .1.........11.11.
    .11........11111.
    ..1.......1K11K1.
    ..111111111WWkWW.
    ..11111111RRRRR..
    ..1111111WWRWW...
    ..W111111WWWW....
    .WW...WWWW...WW..`],
  dogSit: [`
    .......1...1.
    .......11.11.
    .......11111.
    ......1K11K1.
    ......1WWkWW.
    .....1RRRRR..
    ....1111WRW..
    ...11111WWW..
    1.111111WWW..
    11WWWWW.WWWW.`],
  sheep: [`
    ...1111111.....
    .11111111111...
    11112111121kkk.
    1121111211kkkkk
    111111111kkWkkk
    121112111.kkkkk
    11111111211kkk.
    .2112111121....
    ..kk.kk.kk.kk..
    ..kk.kk.kk.kk..`, `
    ...1111111.....
    .11111111111...
    11112111121kkk.
    1121111211kkkkk
    111111111kkWkkk
    121112111.kkkkk
    11111111211kkk.
    .2112111121....
    .kk...kkk...kk.
    .kk...kkk...kk.`],
  capywalk: [`
    ...........FF....
    ..........FFFF...
    ...........FF....
    ..........N.N....
    ...NNNNNNNNNNNN..
    .NNNNNNNNNNKNNNN.
    NNNNNNNNNNNNNNNnn
    NNNNNNNNNNNNNNNnn
    nNNNNNNNNNNNNNNN.
    .nNNNNNNNNNNN....
    ..nn.nn...nn.nn..`, `
    ...........FF....
    ..........FFFF...
    ...........FF....
    ..........N.N....
    ...NNNNNNNNNNNN..
    .NNNNNNNNNNKNNNN.
    NNNNNNNNNNNNNNNnn
    NNNNNNNNNNNNNNNnn
    nNNNNNNNNNNNNNNN.
    .nNNNNNNNNNNN....
    .nn...nn.nn...nn.`],
  mouse: [`
    .....rr..
    .1111rr1.
    11111111K
    1111111.r
    .r..r.r..`, `
    .....rr..
    .1111rr1.
    11111111K
    1111111.r
    ..r.r..r.`],
  crab: [`
    .11..........11.
    11.1..W..W..1.11
    111...K..K...111
    .11.11111111.11.
    ..111111111111..
    .11111111111111.
    .11222222222211.
    ..222222222222..
    .1..1.1..1.1..1.`, `
    11...........11.
    1.11..W..W...1.1
    1111..K..K..1111
    .11.11111111.11.
    ..111111111111..
    .11111111111111.
    .11222222222211.
    ..222222222222..
    ..1.1..11..1.1..`],
  // ---- spring
  hedgehog: [`
    ....2222.....
    ..22122122...
    .2212212212..
    221221221111.
    212212211K11K
    .2212211111..
    ...3..3.3....`, `
    ....2222.....
    ..22122122...
    .2212212212..
    221221221111.
    212212211K11K
    .2212211111..
    ..3..3...3...`],
  hedgehogBall: [`
    ....2222.....
    ..22122122...
    .2212212212..
    .2122122122..
    .2212212212..
    ..22122122...
    ....2222.....`],
  frog: [`
    ......EE..
    .....EWKE.
    ..EEEEEEEE
    .EEEEEEEEe
    EEeEEEEee.
    eEeee.eEe.`, `
    .......EE..
    ......EWKE.
    ...EEEEEEEE
    ..EEEEEEEEe
    .EEEeeee.ee
    ee.........`],
  lamb: [`
    ...11111..k
    .1111111kkk.
    111211121kWk
    112111211kkk
    .21112112...
    ..k.k..k.k..
    ..k.k..k.k..`, `
    ...11111..k
    .1111111kkk.
    111211121kWk
    112111211kkk
    .21112112...
    .k..k.k..k..
    .k..k.k..k..`],
  snail: [`
    ...QQQ....1.1
    ..QqqqQ...1.1
    .QqQQqqQ..11.
    .QqqqQqQ.111.
    .QQqqqQQ111..
    11111111111..`, `
    ...QQQ....1.1
    ..QqqqQ...1.1
    .QqQQqqQ..11.
    .QqqqQqQ.111.
    .QQqqqQQ111..
    .1111111111..`],
  manul: [`
    ............1....1..
    ............11..11..
    ..11111111.11111111.
    .1121121121111221111
    11211211211W1KW1KW1.
    112112112111WWrrWW..
    1121121121111WWWW1..
    .11211211211111111..
    22.1111111111111111.
    222.33.333..33.333..`],
  mum: [`
    ........EEE.
    ........EKEFF
    ........WWW..
    ..1111111QQ..
    .1122221QQQ..
    ..11111111...`],
  duckling: [`
    ..YY.
    ..YKF
    YYYY.
    .YYY.`],
  pigeon: [`
    .....11.
    .....1K1
    .....3E.
    ..1111P.
    21112211
    ..11111.
    ...r.r..`, `
    ......11.
    ......1K1
    .....3E..
    ..1111P.
    21112211
    ..11111.
    ..r...r.`],
  pigeonPeck: [`
    ........
    ........
    ..1111..
    2111221E
    ..11111P
    ...r.r11
    .......K`],
  pigeonFly: [`
    ..22.....
    ..122..1.
    ...122P1K
    2.111111.
    ...111...`, `
    .......1.
    ......P1K
    2.111111.
    ..1221...
    .122.....`],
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
// digits are colours that belong to one animal
const COATS = {
  bunny: { 1: '#cbb193', 2: '#a3866a' }, goat: { W: '#efe3d0', w: '#cdbda5' },
  fox: { 1: '#c8502a' }, panda: { 1: '#c0502c', 2: '#7a2e20' }, monkey: { f: '#b9ab98', e: '#8f8272', P: '#dc8272' }, yeti: { a: '#8fb0d8' }, moose: { 1: '#5e4032', 2: '#76533f', 3: '#9a7c62' }, wolf: { 1: '#7b8399', 2: '#5d6478', 3: '#dfe3ee' },
  hedgehog: { 1: '#d8b48c', 2: '#7a5a48', 3: '#5a4038' }, lamb: { 1: '#fbf4e8', 2: '#e2d6c0' }, snail: { 1: '#e8c88a' }, manul: { 1: '#a89a8a', 2: '#7d7064', 3: '#8f8274' }, mum: { 1: '#a8876a', 2: '#7d6350' }, pigeon: { 1: '#9aa3bc', 2: '#6d7690', 3: '#7ab098' },
  dog: { 1: '#d99a52' }, sheep: { 1: '#f1e6d2', 2: '#d2c1a4' }, mouse: { 1: '#a39cab' }, crab: { 1: '#e2492f', 2: '#a92e2a' },
};
for (const k in ART) { const m = COATS[Object.keys(COATS).find(q => k.startsWith(q))]; CR[k] = ART[k].map(a => sprOf(a, { map: m || {} })); }
CR.snowfox = ART.fox.map(a => sprOf(a, { map: { 1: '#e6ecf7', W: '#ffffff', k: '#8f9bb8' } })); CR.pinksheep = ART.sheep.map(a => sprOf(a, { map: { 1: '#ffb3cf', 2: '#ee8bb2' } })); CR.blacksheep = ART.sheep.map(a => sprOf(a, { map: { 1: '#4a4450', 2: '#363240' } }));

// bundled-up townsfolk, about 24 tall. opts can pin a look for the regulars
function villager(r, o = {}) {
  const coat = o.coat || r.pick(['#3f6fae', '#a8434a', '#4a7d5a', '#7a5aa8', '#c98a3e', '#3e6e78', '#8a5a48', '#5a5f86']), skin = o.skin || r.pick(['#f2c9a4', '#e0ac82', '#b97f58', '#8a5a40', '#f6d7bd']);
  const hair = o.hair || r.pick(['#3a2a26', '#6b4030', '#a8713e', '#1f1b24', '#c7c3cc', '#b5532e']), scarf = o.scarf || r.pick(['#d64a4a', '#f0c050', '#e8e2ee', '#5ab07a', '#ec8ab0']), warm = W0.g > .5, hat = o.hat ?? (warm ? [0, 0, 2, 0][r.i(0, 3)] : r.i(0, 3)), kid = o.kid;   // no bobble hats or scarves in spring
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
    if (!o.beard && !warm) { s.rect(4, hy + 6, 9, 2, scarf); s.rect(4, hy + 8, 2, 4, mixc(scarf, '#000000', .15)); }
    if (hat === 1) { s.rect(3, hy - 2, 10, 3, hatC); s.rect(4, hy - 3, 8, 1, hatC); s.rect(7, hy - 5, 2, 2, '#fff'); s.rect(3, hy, 10, 1, '#fff'); } else if (hat === 2) { s.rect(4, hy - 3, 8, 3, hatC); s.rect(3, hy - 1, 11, 1, mixc(hatC, '#000000', .3)); } else if (hat === 3) { s.rect(3, hy - 1, 9, 2, hatC); s.rect(5, hy - 3, 7, 2, hatC); s.rect(3, hy + 1, 2, 4, hatC); }
    out.push(s);
  }
  return out;
}
const FOLK = {
  rms: () => villager(new Rng(1), { hair: '#5d4535', long: 1, beard: 1, hat: 0, coat: '#a8434a', skin: '#f2c9a4' }),
  linus: () => villager(new Rng(2), { hair: '#b98a55', glasses: 1, hat: 0, coat: '#3e6e78', scarf: '#ffd34e', skin: '#f6d7bd' }),
};
