// Малюнки: загарбники й будівлі замку. Рядки — пікселі, літери — кольори з FP або з pal ворога.

const FP = {
  k:'#0b0d10', d:'#242b30', D:'#3b454b', s:'#8d9ea2', S:'#56666b', h:'#d3dedb', b:'#ddd4b9', B:'#a0967c',
  r:'#bd352c', R:'#701c1c', n:'#7d5d40', N:'#4c3725', y:'#e2a94b', Y:'#936829', f:'#ffe3a0', a:'#bf9680', A:'#8a6554'
};

// ax — стовпчик, на якому стоїть постать; legs — два кадри ходи
const FOE_ART = {
  peas: {ax: 12, pal: {c:'#8b7553', C:'#574832'}, rows: [ // мішок на голові, вила
    '..s.s.s.............','..s.s.s....bbbb.....','..s.s.s...bbbbbB....','..sssss..bbbbbbBB...','...SnS...bkkbkkBB...','....n....bkrbkrBB...','....n....bbbbbBBB...','....n....bkbkbkB....','....n.....BnnnnN....','....n....cccnnCCC...','....n...cccccccCCC..','...aaccccccccCCcCC..','...aancc.cccCCC.CC..','....n....ccccCC.CC..','....n....nnnnNN.aA..','....n....cccCCC.....','....n....cccCCC.....','....n...ccccCCCC....','....n...cc.cCC.C....'],
    legs: [['....n....NN..NN.....','....n....NN..NN.....','........kkk.kkk.....'],['....n...NN....NN....','....n...NN....NN....','.......kkk...kkk....']]},
  arch: {ax: 11, pal: {c:'#5c7a50', C:'#374f38'}, rows: [ // каптур без обличчя, довгий лук
    '...........ccC......','...nn.....ccccC.....','..nh.....ccccccC....','.n.h.....cckkkcCC...','.n.h....cckkkkkcC...','n..h....ckykkykcC...','n..h....cckkkkkcC...','n..h.....cckkkcCCs..','n..h......cccCCCsns.','n..h....ccccccCCNnN.','naahaaacccccccCCNnN.','naah.aacccnccCCCNnN.','n..h....ccccnCCCNN..','n..h....cccccnCCC...','n..h....NNNNNNNN....','.n.h....cccccCCCC...','.n.h...cccccCCCCC...','..nh...cc.cccC.CC...','...nn..c..cc.C..C...'],
    legs: [['.........NN..NN.....','.........NN..NN.....','........kkk.kkk.....'],['........NN....NN....','........NN....NN....','.......kkk...kkk....']]},
  thf: {ax: 11, pal: {c:'#66727b', C:'#3a444b'}, rows: [ // різник у кривавій хустці, два кинджали
    '','','.........cccC.......','........cccccC......','.......ccccccCC.....','.......kkkkkkCC.....','.......kyykyyCC.....','.......rrrrrrrR.....','........rrrrrRRrr...','.........rrrR.RRrrr.','h......cccccCC..RRrr','hs....ccccccCCC....R','.hs..aacncccCCCC....','..hsnaa.ccnccC.CC...','...n....cccnCC.aa...','........NNNNNN.n....','........cccCCC.sh...','.......cccc.CCC.sh..','.......ccc...CCC.h..'],
    legs: [['.......NN.....NN....','......NN......NN....','.....kkk.....kkk....'],['.........NN.NN......','.........NN.NN......','........kkkkkk......']]},
  kni: {ax: 11, pal: {c:'#4f739f', C:'#2f486a'}, rows: [ // глухий шолом, щит із хрестом
    '..h.................','..hs......ssss......','..hs.....shsssS.....','..hs....shhsssSS....','..hs....shssssSS....','..hs....kkkkkkSS....','..hs....krkkrkSS....','..hs....shkskSSS....','..hs....sshksSSS....','..hs.....sssSSS.....','.yyyy..ssScccCCSSs..','..nssssshSccCCCSSSS.','..n.ssssSccccCCSSSS.','..y....Sccccccdddddd','.......NcccccCdshhSd','.......cccccCCdsrrSd','.......ccccCCCdrrrrd','.......cccCCCCdsrrSd','.......cc.cCCCdsrrSd'],
    legs: [['........SS..SS.dsSd.','........sS..sS..dd..','.......kkk.kkk......'],['.......SS....SSdsSd.','.......sS....sS.dd..','......kkk...kkk.....']]},
  mage: {ax: 11, pal: {c:'#81589f', C:'#4d3465', m:'#e3adff', H:'#4a4157', G:'#2f2839'}, rows: [ // чумний лікар
    '.............HHH....','.yyy........HHHGG...','.ymy........HHHGG...','ymmmy......HHHHGG...','.ymy.......rrrrRR...','.yyy....HHHHHHHHHGGG','..n.......bbbbbG....','..n.....bbbkmkbG....','..n...bbbbbkkkbG....','..n..bbBBBbbbBGG....','..n..B....BBBGGG....','..n......cccccCC....','..n.....cccyccCCC...','.aaccccccccccCCCCC..','.aacccccccyccCCCCC..','..n..CC.cccccCC.CC..','..n.....ccyccCC.aa..','..n.....cccccCCC....','..n....ccccccCCCC...'],
    legs: [['..n....ccccccCCCC...','..n...cccccccCCCCC..','..n...CcCccCcCCCCC..'],['..n....ccccccCCCC...','..n....ccccccCCCCC..','..n....cCccCcCCCC...']]},
  pri: {ax: 11, pal: {c:'#cdc3a6', C:'#8b826a'}, rows: [ // кістяна маска, німб із шипів
    '........y..y..y.....','.........yyyyy......','..y.....y.....y.....','..y....yy.ccC.yy....','yyyyy...ycccccCy....','..y.....ccbbbbCC....','..y.....cbkkbkkC....','..y.....cbkrbkrC....','..n.....cbbkbbBC....','..n.....ccbkbkBC....','..n......ccBBBCC....','..n.....cccrrrCCC...','.aacccccccrrrrCCCC..','.aacccccccrccrCCCC..','..n.....cccrccrCCC..','..n.....ccrcccrC.CC.','..n.....ccrcccrC.aa.','..n.....ccrcccrCC...','..n....cccrcccrCCC..'],
    legs: [['..n....cccrcccrCCC..','..n...ccccrcccrCCCC.','..n...CcCcRcCcRCCCC.'],['..n....cccrcccrCCC..','..n....cccrcccrCCCC.','..n....cCcRcCcRCCC..']]}
};

// ватажки: ліва половина, права — її тінь
const BOSS_ART = {
  chief: {pal: {r:'#93291f', R:'#561715', q:'#ff5a3c', y:'#b98a45', Y:'#6d4c24', a:'#a88571', A:'#765645'}, half: [
    '.........y...y','......y..y..yy','......yy.yy.yy','......yyyyyyyy','......YYrYYYrY','......nAAAAAAA','......naaaaaaa','......nakkkaaA','......nakqqaaA','......nnaaaaAA','.....nnnnnkkkk','.....NnnnnnBkb','..NNN.NnnnnnNn','.NnnNNNNnnnnnn','NnnNnNnNNnnnnn','NnNnnNnNnNNnnn','NNnNNnNaaNNnnn','.aaNNNaaaaaNNn','.aaa.saaaaaaaA','.aaaA.saaAaaaA','.aaaA.AsaaaAaA','.aaaA.AAsaaaaA','.NNNN..AAsaaAA','.NnnN..NNNNNyy','.aaa...NnnnNyk','.aa....rrrrrNN','.......rrrRrrr','......rrRrrRrr','......rRrrRrrr','......r.rR.rrR','.......NNN.r..'],
    leg: ['......NNNN....','......NNNN....','.....kkkkk....']},
  pala: {pal: {}, cape: 1, half: [
    '...h.........r','...hh.......rr','....hh......rr','....hhs...ssrr','.....hhs.sssss','.....shhssshhh','......shsshhss','.......ssshsss','.......syyyyyy','.......skkkkks','.......skffkks','.......ssssksy','.......SsskksY','........SsskSY','..sssss..SSSSS','.shhhsss.yyyyy','shhssssSyyYYYr','shsssssSsssshr','ssyyyySSsshhrr','.SSSSSSSsshrrr','.sss.SSsssssrr','.ssS..SssssSsr','.yyy..SSssSSsr','.ssS..SSSSSSSr','.sss..NyyNNNyy','.SSS..ssSbbbrr','......shsSbbrr','......sssSbrrr','......SssSbbrr','......SSS.bbrr','.......ss.BbrR'],
    leg: ['......shsS....','......yssS....','.....kkkkk....']},
  archm: {pal: {c:'#a02c2e', C:'#5c181c', m:'#8ff0e0'}, half: [
    '.............y','........y...yy','........yy..yr','........yyy.yr','........yyyyyy','.......cYYrYYY','......ccbbbbbb','......cbbbbbbb','......cbkkkbbb','......cbkmmkbb','......cbkkkkbk','......ccbbbbbk','.......cBbkbkb','.......ccBkBkB','.....ccccckkkk','...cccccyycckk','..cccccccyyccc','.ccccCccccyycc','.cccC.Ccccccyy','cccC..Cccccccy','cccC..CcccCccy','cccc..CcccCccy','.ccccc.CccCccy','..bbbC.CccCccy','..b.b..CccCccy','......CcccCccy','......CccCcccy','.....CcccCcccy','.....CccccCccy','....CcccCcCccy','....CccCcccCcy'],
    leg: ['....Ccc.CccCcC','.....Cc..Cc.Cc','......C...C..C']}
};

function edge(c) { // темний контур навколо силуету
  const w = c.width, h = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, w, h), s = d.data.slice(), A = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!A(x, y) && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1))) { const i = (y * w + x) * 4; d.data[i] = 8; d.data[i + 1] = 9; d.data[i + 2] = 12; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
}
const dim = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

function foeArt(k, pal) {
  if (FOE_ART[k]) {
    const A = FOE_ART[k], P = {...FP, ...A.pal};
    if (A.draw) { const w = A.w || 22, h = A.h || 25; return {ax: A.ax + 1, w, h, fr: [0, 1].map(f => { const c = canvas(w, h), g = c.getContext('2d'); A.draw((x, y, a, b, q) => { g.fillStyle = q; g.fillRect(x + 1, y + 1, a, b); }, f); return edge(c); })}; }
    return {ax: A.ax + 1, w: 22, h: 24, fr: A.legs.map(l => { const c = canvas(22, 24), g = c.getContext('2d'); [...A.rows, ...l].forEach((r, y) => [...r].forEach((q, x) => { if (P[q]) { g.fillStyle = P[q]; g.fillRect(x + 1, y + 1, 1, 1); } })); return edge(c); })};
  }
  const A = BOSS_ART[k], P = {...FP, ...A.pal, ...pal}, X0 = 13, w = 44, h = 38;
  return {ax: X0 + 14, w, h, fr: [0, 1].map(f => {
    const c = canvas(w, h), g = c.getContext('2d'), R = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(x, y, a, b); };
    if (A.cape) for (let y = 15; y < 35; y++) { const e = y > 31 ? y % 2 : 0, q = 9 + (y - 15) * .22 | 0; R(X0 + 14 - q, y, q, 1, dim(P.r, e ? .5 : .62)); R(X0 + 14, y, q + 1, 1, dim(P.r, .4)); }
    const row = (r, y, dx = 0, side = 0) => [...r].forEach((q, x) => { if (!P[q]) return; if (side <= 0) { g.fillStyle = P[q]; g.fillRect(X0 + x - dx, y + 1, 1, 1); } if (side >= 0) { g.fillStyle = dim(P[q], .72); g.fillRect(X0 + 27 - x + dx, y + 1, 1, 1); } });
    A.half.forEach((r, y) => row(r, y));
    A.leg.forEach((r, i) => { const y = A.half.length + i; if (k === 'archm') row(r, y, f); else { row(r, y - (f ? 1 : 0), 0, -1); row(r, y - (f ? 0 : 1), 0, 1); } });
    if (k === 'chief') { // сокира ката
      R(13, 5, 2, 31, '#5d4530'); R(13, 5, 1, 31, '#8a6a48');
      for (let i = 0; i < 9; i++) { const y = 5 + i, a = 5 + (i < 5 ? i : 8 - i); R(12 - a, y, a, 1, '#75868a'); R(12 - a, y, 2, 1, '#e3ece9'); } R(8, 8, 3, 3, '#4d5c61'); R(3, 9, 3, 4, '#a02a24'); R(12, 24, 4, 4, FP.a);
    }
    if (k === 'pala') { // молот
      R(12, 9, 2, 27, '#5d4530'); R(1, 2, 15, 9, '#5d6d72'); R(1, 2, 15, 2, '#d3dedb'); R(1, 4, 3, 7, '#93a4a8'); R(13, 4, 3, 7, '#3d4a4f'); R(7, 2, 3, 9, '#b98a45'); R(8, 5, 1, 3, '#bd352c'); R(11, 24, 4, 4, FP.s);
    }
    if (k === 'archm') { // посох із черепом-ліхтарем
      R(9, 8, 2, 28, '#4c3725'); R(9, 8, 1, 28, '#7d5d40'); R(5, 0, 10, 9, '#1b5f5c'); R(6, 1, 8, 7, '#4fc4b6'); R(8, 2, 4, 4, '#dcfff8'); R(3, 7, 3, 4, '#936829'); R(14, 7, 3, 4, '#936829'); R(5, 9, 10, 2, '#e2a94b'); R(9, 23, 5, 3, FP.b);
    }
    return edge(c);
  })};
}

// ---------- вартові: тіло ватажка у своїх кольорах, за спиною й над головою — власна ознака ----------
function guardArt(D) {
  const base = foeArt(D.b, D.p), U = 12, w = 60, h = base.h + U, X = 8, c0 = D.p.r || D.p.c || '#8a2be2', c1 = D.p.R || D.p.C || '#3a1a5a', g1 = D.p.y || '#e2a94b', lt = D.p.h || D.p.m || '#fff0bd';
  return {ax: base.ax + X, w, h, fr: base.fr.map((im, f) => {
    const c = canvas(w, h), g = c.getContext('2d'), R = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(x, y, a, b); }, M = (dx, y, a, b, q) => { R(35 + dx, y, a, b, q); R(35 - dx - a, y, a, b, q); }; // M — дзеркально від осі
    const k = D.c, back = {
      wings() { for (let i = 0; i < 9; i++) M(6 + i * 2, 20 - i * 1.6 + (f ? 1 : 0) | 0, 3, 17 - i, i % 2 ? lt : dim(lt, .8)); M(22, 6 + f, 3, 6, lt); },
      flames() { for (let i = 0; i < 7; i++) { const y = [2, 6, 0, 8, 3, 10, 7][(i + f) % 7]; M(i * 3, 9 + y, 3, 26 - y, i % 2 ? '#f98f2b' : '#c8362b'); M(i * 3 + 1, 15 + y, 1, 12, '#ffe08a'); } },
      smoke() { for (let i = 0; i < 9; i++) M((i * 7 + f * 2) % 22, i * 4 + 2, 6 - i % 3, 5, i % 2 ? '#4a4648' : '#6b6365'); },
      legs() { for (const [y, L] of [[16, 0], [22, 3], [28, 1]]) { M(6, y, 13 + L, 2, '#2a3036'); M(17 + L, y - 6 + f, 2, 7, '#56646b'); M(19 + L, y - 6 + f, 2, 14, '#2a3036'); } },
      veil() { M(0, 7, 9, 34, '#54718a'); M(9, 13, 3, 28, '#3c556c'); M(12, 20, 2, 20 + f, '#2b3f52'); },
      moon() { g.fillStyle = '#d9d0f0'; g.beginPath(); g.arc(35, 18, 17, 0, 7); g.fill(); g.fillStyle = '#4b3a72'; g.beginPath(); g.arc(35, 21, 15, 0, 7); g.fill(); },
      throne() { M(0, 3, 14, 40, '#2a1f42'); M(12, 0, 4, 43, '#4b3a72'); M(12, 0, 4, 3, lt); R(33, 0, 4, 5, lt); M(3, 7, 7, 2, '#4b3a72'); },
      graves() { for (const [x, y] of [[13, 27], [20, 33]]) { M(x, y, 7, 15, '#6f8184'); M(x + 1, y - 2, 5, 2, '#8fa3a5'); M(x + 3, y + 3, 1, 6, '#2c383b'); M(x + 2, y + 5, 3, 1, '#2c383b'); } },
      bats() { for (const [x, y] of [[13, 5], [20, 13], [16, 24], [23, 31]]) { const o = f ? 1 : -1; M(x, y, 2, 3, '#1a0a10'); M(x - 3, y + o, 3, 2, '#7a0f28'); M(x + 2, y + o, 3, 2, '#7a0f28'); } },
      flies() { for (let i = 0; i < 16; i++) { const a = i * 1.9 + f * .5, r = 14 + i % 5 * 3; R(35 + Math.cos(a) * r | 0, 22 + Math.sin(a) * r | 0, 2, 2, i % 3 ? '#1c2110' : '#ff4a3a'); } }
    }, front = {
      halo() { for (const [x, y] of [[0, 1], [3, 1], [6, 2], [9, 4], [11, 7]]) M(x, y, 3, 2, lt); for (const x of [0, 6, 12]) M(x, x ? x / 3 | 0 : 0, 1, 2, '#fff'); },
      crown() { M(0, 9, 8, 3, g1); for (const x of [0, 3, 6]) M(x, 4 + x / 3, 2, 6, g1); M(0, 3, 1, 2, '#ff5a4a'); M(6, 5, 1, 1, '#ff5a4a'); },
      antlers() { for (const [x, y, a, b] of [[4, 6, 2, 7], [6, 3, 2, 5], [8, 0, 2, 5], [8, 5, 5, 2], [12, 2, 2, 4], [4, 1, 2, 4]]) M(x, y, a, b, '#b9a678'); },
      bones() { M(5, 5, 3, 9, '#fff6dc'); M(7, 2, 2, 5, '#dccfa8'); M(0, 5, 3, 4, '#fff6dc'); },
      cross() { M(0, 0, 2, 12, '#b98a45'); M(2, 3, 4, 3, '#b98a45'); },
      bell() { M(0, 0, 5, 7, '#dba23f'); M(5, 5, 2, 4, '#b57f2a'); M(0, 8, 2, 3, '#694312'); M(0, 1, 2, 4, '#fff1c0'); },
      rocks() { for (const [x, y, a, b] of [[3, 3, 5, 7], [9, 10, 6, 6], [0, 6, 4, 5], [15, 15, 5, 7]]) { M(x, y, a, b, '#6f8184'); M(x, y, a, 1, '#a9b6b6'); } M(10, 12, 2, 2, '#6fe3d6'); }
    };
    if (back[k]) back[k](); g.drawImage(im, X, U); if (front[k]) front[k](); if (['smoke', 'legs', 'graves', 'throne', 'moon'].includes(k)) { M(0, 9, 6, 3, c1); M(4, 5, 2, 5, c0); M(0, 6, 1, 4, lt); }
    return edge(c);
  })};
}

// ---------- будівлі ----------
const LOOK = [1, 4, 8, 14]; // з яких рівнів будівля змінює вигляд
const tierOf = (k, l = dun(k)) => k === 'slot' ? l : LOOK.filter(x => l >= x).length;
const nextLook = (k, l) => k === 'slot' ? (l < 4 ? l + 1 : 0) : LOOK.find(x => x > l) || 0;
const INK = '#070c0e', STN = ['#90a4a5', '#64777a', '#3f4f52'], BRK = ['#927566', '#664f47', '#40302d'], SLT = ['#5c6f86', '#3d4d62', '#262f40'], GLD = ['#f3cd7c', '#b98438', '#6d4a1e'], RED = ['#a33a34', '#701f1f', '#421214'], WUD = ['#8d6a47', '#5f4630', '#3a2a1d'], SIL = ['#2c3e42', '#223235', '#1a2729'];

function pen(g, seed) {
  const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const box = (x, y, w, h, p = STN) => {
    R(x - 1, y - 1, w + 2, h + 1, INK); R(x, y, w, h, p[1]); R(x, y, Math.max(1, w * .2), h, p[0]); R(x + w - w * .3, y, w * .3, h, p[2]); R(x, y, w, 1, p[0]);
    if (p !== SIL) for (let Y = y + 3; Y < y + h - 1; Y += 4) for (let X = x + 1 + r() * 4; X < x + w - 3; X += 6 + r() * 5) R(X, Y, 3, 1, p[2]);
  };
  const batt = (x, y, w, p = STN) => { R(x - 3, y - 2, w + 6, 4, INK); R(x - 2, y - 1, w + 4, 2, p[1]); R(x - 2, y - 1, w + 4, 1, p[0]); for (let X = x - 2; X < x + w + 1; X += 5) { R(X - 1, y - 5, 5, 4, INK); R(X, y - 4, 3, 4, p[1]); R(X, y - 4, 3, 1, p[0]); } };
  const cone = (x, y, w, h, p = SLT) => {
    const row = (i, o) => Math.max(1, Math.round((w + 4) * (1 - i / h))) + o, m = x + w / 2;
    for (let i = 0; i < h; i++) R(m - row(i, 2) / 2, y - i - 1, row(i, 2), 2, INK);
    for (let i = 0; i < h; i++) { const q = row(i, 0), l = Math.round(m - q / 2); R(l, y - i, q, 1, p[i % 4 === 3 ? 2 : 1]); R(l, y - i, Math.max(1, q * .3), 1, p[0]); R(l + q * .7, y - i, q * .3, 1, p[2]); }
    R(m - .5, y - h - 3, 1, 4, p === SIL ? p[1] : '#b7c4c2');
  };
  const gable = (x, y, w, h, p = SLT) => { for (let i = 0; i < h; i++) { const q = w + 6 - i * 1.6; R(x + w / 2 - q / 2 - 1, y - i - 1, q + 2, 2, INK); } for (let i = 0; i < h; i++) { const q = w + 6 - i * 1.6; R(x + w / 2 - q / 2, y - i, q, 1, p[i % 3 === 2 ? 2 : 1]); if (i === h - 1) R(x + w / 2 - q / 2, y - i, q, 1, p[0]); } };
  const win = (x, y, lit) => { R(x - 1, y - 1, 4, 6, INK); R(x, y, 2, 4, lit ? '#e79a3f' : '#141d20'); if (lit) R(x, y + 1, 1, 2, '#ffe3a0'); };
  const tower = (x, b, w, h, roof, p = STN, q = SLT) => { box(x, b - h, w, h, p); roof ? cone(x, b - h, w, roof, q) : batt(x, b - h, w, p); };
  const arch = (x, b, w, h, c = '#0c1315') => { R(x - 1, b - h + 1, w + 2, h - 1, '#a9b8b6'); R(x, b - h, w, 1, '#a9b8b6'); R(x, b - h + 2, w, h - 2, c); R(x + 1, b - h + 1, w - 2, 1, c); };
  const flag = (x, y, h, w = 5) => { R(x - 1, y - 1, w + 2, 1, '#8c7440'); for (let i = 0; i < w; i++) R(x + i, y, 1, h - (i * 3 % 4), i < 2 ? '#a8302a' : '#701c1c'); R(x + (w >> 1), y + 2, 1, 3, '#d9c89a'); };
  const skull = (x, y) => { R(x - 1, y - 1, 7, 7, INK); R(x, y, 5, 4, '#d5cdb2'); R(x + 1, y + 4, 3, 1, '#a0967c'); R(x + 1, y + 1, 1, 2, INK); R(x + 3, y + 1, 1, 2, INK); };
  const spike = (x, y, h, blood) => { R(x - 1, y - h * .5, 5, h * .5, INK); R(x, y - h, 3, h, INK); R(x, y - h * .6, 3, h * .6, '#7d8f93'); R(x + 1, y - h - 1, 1, h, '#dfe9e6'); R(x + 2, y - h * .6, 1, h * .6, '#435155'); if (blood) R(x + 1, y - h - 1, 1, h * .4, '#b3312a'); };
  const beam = (x, y, X, Y, w = 2, p = WUD) => { const n = Math.max(Math.abs(X - x), Math.abs(Y - y)) || 1; for (const o of [1, 0]) for (let i = 0; i <= n; i++) { const a = x + (X - x) * i / n, b = y + (Y - y) * i / n; o ? R(a - 1, b - 1, w + 2, w + 2, INK) : (R(a, b, w, w, p[1]), R(a, b, 1, 1, p[0])); } };
  const tree = (x, y, s) => { const br = (x, y, a, l, w) => { for (let i = 0; i < l; i++) { x += Math.cos(a); y += Math.sin(a); a += (r() - .5) * .3; R(x, y, w, 1, '#0b1214'); if (l > 5 && i > 2 && r() < .22) br(x, y, a + (r() < .5 ? -.8 : .8), l * .5, 1); } }; br(x, y, -1.57, s, 2); br(x, y - s * .4, -1, s * .6, 1); br(x, y - s * .5, -2.1, s * .6, 1); };
  const idol = (x, b, gold) => { // крилатий страж на постаменті, 14 на 27
    const q = gold ? GLD : STN; box(x + 1, b - 6, 12, 6, STN); R(x, b - 8, 14, 3, INK); R(x + 1, b - 7, 12, 1, STN[0]);
    R(x + 3, b - 21, 8, 14, INK); R(x + 4, b - 26, 6, 6, INK); for (const [X, o] of [[x, 0], [x + 11, 1]]) { R(X, b - 22, 3, 10, INK); R(X + 1 - o * .5, b - 21, 1.4, 8, q[2]); }
    R(x + 4, b - 20, 6, 12, q[1]); R(x + 4, b - 20, 2, 12, q[0]); R(x + 8, b - 20, 2, 12, q[2]); R(x + 5, b - 25, 4, 4, q[1]); R(x + 5, b - 25, 1, 4, q[0]); R(x + 4, b - 27, 1, 3, q[0]); R(x + 9, b - 27, 1, 3, q[2]);
    R(x + 5, b - 24, 1, 1, gold ? '#fff0bd' : '#e79a3f'); R(x + 8, b - 24, 1, 1, gold ? '#fff0bd' : '#e79a3f'); R(x + 6, b - 19, 2, 11, '#e3ece9'); R(x + 7, b - 19, 1, 11, '#7d8f93'); R(x + 5, b - 18, 4, 1, '#b98438');
  };
  const rack = (x, b, n) => { // стійка зі зброєю
    R(x - 1, b - 12, 3, 12, INK); R(x + n * 4, b - 12, 3, 12, INK); R(x, b - 11, 1, 11, WUD[0]); R(x + n * 4 + 1, b - 11, 1, 11, WUD[1]);
    for (let i = 0; i < n; i++) { const X = x + 3 + i * 4; R(X - 1, b - 16, 3, 15, INK); R(X, b - 15, 1, 13, i % 2 ? WUD[0] : '#d3dedb'); if (i % 2) R(X - 1, b - 16, 3, 4, '#93a4a8'); else R(X - 1, b - 5, 3, 1, '#b98438'); } R(x, b - 9, n * 4 + 2, 1, WUD[1]);
  };
  return {idol, rack, r, R, box, batt, cone, gable, win, tower, arch, flag, skull, spike, beam, tree};
}

const BW = 68, BH = 60;
const RAISE = { // p — пензель, t — вигляд 1..4, l — рівень (скільки вікон світиться), b — земля
  slot(p, t, l, b) {
    if (t > 3) { p.tower(26, b, 16, 36, 15); p.win(30, b - 32, 1); p.win(36, b - 32, 1); }
    if (t > 1) { p.tower(4, b, 12, 26, 12); p.win(9, b - 20, 1); }
    if (t > 2) { p.tower(52, b, 12, 26, 12); p.win(57, b - 20, 1); p.flag(56, b - 13, 9); }
    p.box(18, b - 15, 32, 15); p.gable(18, b - 15, 32, 9); p.win(22, b - 10, 1); p.win(44, b - 10, l > 1); p.arch(30, b, 8, 11, '#33231a'); p.R(33, b - 8, 1, 8, '#120c08'); p.R(31, b - 5, 6, 1, '#7d8f93');
    if (t > 1) p.flag(8, b - 13, 9); if (t > 3) p.flag(32, b - 28, 11);
  },
  forge(p, t, l, b) {
    if (t > 2) p.tower(26, b, 13, 44, 0, BRK);
    p.box(43, b - 36, 7, 36, BRK); p.R(42, b - 37, 9, 3, INK); p.R(43, b - 37, 7, 2, BRK[0]);
    if (t > 1) { p.box(14, b - 31, 6, 31, BRK); p.R(13, b - 32, 8, 3, INK); p.R(14, b - 32, 6, 2, BRK[0]); }
    if (t > 3) { p.box(2, b - 14, 11, 14, BRK); p.batt(2, b - 14, 11, BRK); p.win(6, b - 9, 1); p.box(55, b - 18, 10, 18, BRK); p.cone(55, b - 18, 10, 9, RED); p.win(59, b - 12, 1); }
    p.box(14, b - 17, 34, 17, BRK); p.gable(14, b - 17, 34, 7, RED);
    p.arch(24, b, 14, 13, '#c8501f'); p.R(26, b - 8, 10, 8, '#f3a03c'); p.R(29, b - 5, 5, 5, '#fff0bd'); p.R(17, b - 11, 4, 5, '#e79a3f'); p.R(42, b - 11, 4, 5, '#e79a3f');
    p.R(50, b - 5, 9, 3, INK); p.R(51, b - 5, 8, 2, '#8d9ea2'); p.R(53, b - 3, 4, 3, '#56666b');
    if (t > 2) { p.win(29, b - 36, 1); p.win(34, b - 36, 1); }
  },
  bank(p, t, l, b) {
    if (t > 3) for (const x of [2, 54]) { p.tower(x, b, 11, 30, 13, STN, GLD); p.win(x + 4, b - 24, 1); }
    if (t > 2) { p.box(24, b - 36, 20, 8); p.cone(24, b - 36, 20, 12, GLD); p.win(29, b - 34, 1); p.win(37, b - 34, 1); }
    p.box(14, b - 21, 40, 21); p.gable(14, b - 21, 40, 8, t > 1 ? GLD : SLT);
    for (const x of [15, 21, 44, 50]) { p.R(x, b - 20, 3, 20, INK); p.R(x, b - 20, 2, 20, '#b7c4c2'); }
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const q = Math.hypot(x, y); if (q < 8.4) p.R(34 + x, b - 10 + y, 1, 1, q > 7.3 ? INK : q > 5.6 ? '#93a4a8' : x + y < -2 ? '#6d7f84' : '#465559'); }
    p.R(30, b - 10, 9, 1, '#e2a94b'); p.R(34, b - 14, 1, 9, '#e2a94b'); p.R(33, b - 11, 3, 3, '#ffe3a0');
    if (t > 1) for (const [x, n] of [[8, 5], [58, t > 2 ? 6 : 4]]) for (let i = 0; i < n; i++) { const w = (n - i) * 2; p.R(x - w / 2 - 1, b - i - 2, w + 2, 2, INK); } if (t > 1) for (const [x, n] of [[8, 5], [58, t > 2 ? 6 : 4]]) for (let i = 0; i < n; i++) { const w = (n - i) * 2; p.R(x - w / 2, b - i - 1, w, 1, '#d6993c'); p.R(x - w / 2 + p.r() * w * .7, b - i - 1, 1, 1, '#ffe9b0'); }
  },
  train(p, t, l, b) {
    const n = t > 3 ? 3 : t > 1 ? 2 : 1, X = t > 1 ? 3 : 10, Wd = t > 1 ? 62 : 48;
    for (let i = n - 1; i >= 0; i--) { const x = X + i * 4, w = i === 2 ? Wd - 24 : Wd - i * 8, y = b - 14 - i * 12; p.box(x, y, w, 14); p.R(x, y + 1, w, 1, STN[2]); for (let a = x + 3; a < x + w - 6; a += 9) p.arch(a, y + 13, 5, 9, i ? '#141d20' : p.r() < .5 ? '#8a3a1c' : '#0c1315'); }
    const T = b - 14 - (n - 1) * 12; if (n < 3) p.batt(X + (n - 1) * 4, T, Wd - (n - 1) * 8); else p.batt(X + 8, T, Wd - 24);
    p.arch(29, b, 10, 13, '#3a1210'); for (let i = 30; i < 39; i += 3) p.R(i, b - 11, 1, 11, '#8d9ea2');
    if (t > 2) { p.flag(16, b - 24, 11); p.flag(48, b - 24, 11); for (const x of [8, 58]) { p.R(x + 2, b - 36, 1, 12, '#5f4630'); p.skull(x, b - 40); } }
  },
  rep(p, t, l, b) {
    if (t > 3) { p.tower(50, b, 13, 36, 14); p.win(54, b - 30, 1); p.win(59, b - 20, 1); }
    if (t > 1) { const h = t > 2 ? 34 : 20; p.tower(8, b, 20, h, 0); p.win(13, b - h + 6, t > 2); p.win(21, b - h + 6, t > 2); p.arch(14, b, 7, 9); for (const x of [4, 31]) p.beam(x, b - h - 2, x, b, 1); for (let y = b - 7; y > b - h; y -= 9) { p.beam(3, y, 32, y, 1); p.beam(4, y, 10, y - 7, 1); } }
    p.beam(44, b - 38, 44, b, 2); p.beam(28, b - 45, 52, b - 34, 2); p.beam(44, b - 14, 38, b, 1); p.beam(45, b - 14, 51, b, 1); p.R(28, b - 43, 1, t > 1 ? 9 : 20, '#a0967c'); const y = b - (t > 1 ? 34 : 23) - (t > 2 ? 0 : t > 1 ? -5 : 0); if (t !== 3 && t !== 4) p.box(25, y, 7, 6);
    for (const [x, h, w] of [[34, 6, 8], [53, 6, 8], [t > 1 ? 58 : 14, 6, 8], [t > 1 ? 36 : 17, 11, 7]]) if (!(t > 3 && x > 50)) p.box(x, b - h, w, 5);
  },
  wall(p, t, l, b) {
    const h = 17 + t * 4; p.box(14, b - h, 40, h); p.batt(14, b - h, 40);
    for (const x of [2, 52]) { p.tower(x, b, 14, h + 8, t > 2 ? 14 : 0); p.win(x + 6, b - h - 2, t > 1); if (t > 1) p.flag(x + 4, b - h + 8, 10); }
    p.arch(25, b, 18, 18, '#33241a'); for (let x = 27; x < 43; x += 4) p.R(x, b - 16, 1, 16, '#160e0a'); for (const y of t > 1 ? [13, 8, 3] : [10, 4]) p.R(25, b - y, 18, 2, '#8d9ea2');
    if (t > 1) for (const x of [28, 33, 38]) p.R(x, b - 8, 2, 2, '#e3ece9'); if (t > 3) { p.R(28, b - h + 4, 12, 9, INK); p.R(29, b - h + 5, 10, 7, '#b98438'); p.skull(32, b - h + 6); }
  },
  trap(p, t, l, b) {
    p.box(4, b - 6, 60, 6); const n = [0, 4, 5, 6, 7][t], h = 12 + t * 5;
    if (t > 2) for (let i = 0; i < n - 1; i++) p.spike(12 + i * 52 / n + 26 / n, b - 5, h * .75, 0);
    for (let i = 0; i < n; i++) p.spike(8 + i * 52 / (n - .3), b - 3, h - (i % 2) * 4, t > 1 && i % 2 === 0);
    if (t > 2) p.skull(27, b - h - 3); if (t > 3) { p.skull(46, b - h + 2); p.R(4, b - 9, 60, 2, INK); for (let x = 4; x < 63; x += 4) p.R(x, b - 9, 3, 1, '#8d9ea2'); }
    for (let i = 0; i < 9 * t; i++) p.R(5 + p.r() * 57, b - 6 + p.r() * 5, 2, 1, '#701c1c');
  },
  drill(p, t, l, b) { // стоїть на подвір'ї, тож не вища за 34
    if (t > 2) { p.tower(2, b, 12, 24, t > 3 ? 9 : 0); p.win(7, b - 19, 1); }
    if (t > 1) { p.box(15, b - 17, 28, 17); p.batt(15, b - 17, 28); p.arch(18, b, 8, 11, '#33241a'); p.win(31, b - 12, 1); p.win(37, b - 12, l > 1); }
    if (t > 3) { p.flag(28, b - 14, 11); p.R(17, b - 15, 9, 3, GLD[1]); p.R(17, b - 15, 9, 1, GLD[0]); }
    if (t < 2) p.rack(4, b, 7); p.rack(46, b, t > 2 ? 4 : 3);
    if (t < 2) { p.R(36, b - 15, 6, 15, INK); p.R(38, b - 6, 2, 6, WUD[1]); p.R(37, b - 14, 4, 8, '#c2a56a'); p.R(33, b - 11, 12, 3, INK); p.R(34, b - 10, 10, 1, '#c2a56a'); p.R(38, b - 11, 2, 2, '#a8302a'); }
  },
  statue(p, t, l, b) {
    const X = [0, [27], [15, 39], [6, 27, 48], [6, 27, 48]][t]; p.R(X[0] - 3, b - 2, X[X.length - 1] - X[0] + 20, 3, INK); p.R(X[0] - 2, b - 1, X[X.length - 1] - X[0] + 18, 1, STN[2]); for (const x of X) p.idol(x, b - 2, t > 3);
  },
  store(p, t, l, b) { // на полі видно лише середину, 26 завширшки
    const h = 10 + t * 7, q = t > 2 ? STN : WUD; p.box(25, b - h, 18, h, q); p.cone(25, b - h, 18, 9 + t * 2, t > 3 ? GLD : RED); p.arch(29, b, 10, 10, '#33241a'); p.R(33, b - 8, 1, 8, '#120c08');
    if (t > 1) { p.win(33, b - h + 4, 1); p.beam(34, b - h + 1, 45, b - h + 1, 1); p.R(45, b - h + 2, 1, 6, '#a0967c'); p.box(43, b - h + 8, 4, 4, WUD); } if (t > 2) { p.win(28, b - h + 11, 1); p.win(38, b - h + 11, 1); }
    for (const [x, y] of [[8, 0], [15, 0], [50, 0], [57, 0], [11, 6], [54, 6]].slice(0, 2 + t)) { p.box(x, b - y - 6, 6, 6, WUD); p.R(x, b - y - 4, 6, 1, WUD[0]); }
  }
};
const BCACHE = {};
function buildArt(k, l) { // l = 0 — лише руїни на місці майбутньої будівлі
  const t = tierOf(k, l), id = k + t + (l > 1); if (BCACHE[id]) return BCACHE[id];
  const c = canvas(BW, BH), p = pen(c.getContext('2d'), 11 + k.length * 7 + k.charCodeAt(0) * 3), b = BH - 2;
  if (t) RAISE[k](p, t, l, b);
  else { p.tree(18 + p.r() * 30, b, 24 + p.r() * 8); const x = 6 + p.r() * 8; p.box(x, b - 11, 6, 11, SIL); p.box(x + 6, b - 6, 9, 6, SIL); p.box(x + 38, b - 8, 7, 8, SIL); for (let i = 0; i < 9; i++) p.R(4 + p.r() * 58, b - 1 - p.r() * 3, 3, 2, i % 2 ? '#3f4f52' : '#2c3b3e'); }
  return BCACHE[id] = c;
}

// усе, що змінюється з рівнями: донжон, обрій, будівлі вздовж муру, укріплення брами
const PLOT = {slot: 98, forge: 170, bank: 242, train: 314, rep: 386};
let castleC = null, castleK = '';
function castle() {
  const key = Object.keys(DUN).map(dun).join(); if (key === castleK) return castleC; castleK = key;
  const c = castleC = canvas(W, H), p = pen(c.getContext('2d'), 23), all = Object.keys(DUN).reduce((s, k) => s + dun(k), 0), st = [1, 4, 9, 16, 26, 40, 60].filter(x => all >= x).length;
  // шпилі за муром: що більше збудовано, то далі тягнеться замок
  [[158, 11, 26, 18], [232, 9, 24, 16], [304, 12, 27, 19], [376, 10, 24, 17], [448, 12, 28, 18], [196, 8, 32, 17], [462, 9, 20, 14]].forEach(([x, w, h, q], i) => { if (i < st) { p.tower(x, 45, w, h, q, SIL, SIL); p.R(x + w / 2 - 1, 45 - h + 4, 2, 3, '#d9933f'); if (i < st - 2) p.R(x + w / 2 - 1, 45 - h + 11, 2, 3, '#d9933f'); } });
  for (const k in PLOT) { const l = dun(k); p.R(PLOT[k] + 2, 57, BW - 4, 3, 'rgba(4,8,10,.55)'); c.getContext('2d').drawImage(buildArt(k, l), PLOT[k], 0); }
  // склад на краю поля, статуї й зброярня на подвір'ї за муром
  if (dun('store')) { p.R(455, 57, 25, 3, 'rgba(4,8,10,.55)'); c.getContext('2d').drawImage(buildArt('store', dun('store')), 21, 0, 26, BH, 454, 0, 26, BH); }
  const ts = tierOf('statue'); [152, 104, 200].slice(0, ts).forEach(y => p.idol(0, y, ts > 3));
  if (dun('drill')) { p.R(3, 265, 66, 3, 'rgba(4,8,10,.55)'); c.getContext('2d').drawImage(buildArt('drill', dun('drill')), 2, 208); }
  // донжон у кутку
  const b = 61; [[41, 13, 36, 20, 5], [2, 10, 33, 15, 4], [68, 10, 30, 14, 3], [22, 28, 32, 0, 2], [55, 12, 24, 12, 1], [8, 13, 22, 11, 0]].forEach(([x, w, h, q, need]) => { if (st > need) { p.tower(x, b, w, h, q, STN, st > 6 ? GLD : SLT); p.win(x + w / 2 - 1, b - h + 5, 1); if (w > 20) { p.win(x + 5, b - h + 5, 1); p.win(x + 21, b - h + 5, 1); p.flag(x + 12, b - h + 13, 10); } } });
  p.box(0, b - 11, 78, 11); p.batt(1, b - 11, 74); if (st) p.arch(34, b, 9, 9, '#33241a'); p.R(0, b, 78, 2, 'rgba(4,8,10,.6)');
  // мури й брама
  const t = tierOf('wall');
  if (t) for (let y = 66; y < H; y += 17) if (y < 108 || y > 188) { p.R(GATE, y - 1, 7, 11, INK); p.R(GATE - 1, y, 7, 9, STN[1]); p.R(GATE - 1, y, 7, 2, STN[0]); p.R(GATE + 4, y, 2, 9, STN[2]); }
  if (t > 1) for (const y of [68, 228]) { p.R(GATE - 21, y - 1, 32, 26, INK); p.R(GATE - 20, y, 30, 24, STN[1]); p.R(GATE - 15, y + 5, 20, 14, '#2c393c'); for (let i = 0; i < 4; i++) for (const Y of [0, 19]) { p.R(GATE - 20 + i * 8, y + Y, 6, 5, STN[0]); p.R(GATE - 20 + i * 8, y + Y + 4, 6, 1, STN[2]); } p.R(GATE - 20, y + 9, 5, 6, STN[0]); p.R(GATE + 5, y + 9, 5, 6, STN[2]); p.R(GATE - 7, y + 10, 4, 4, '#c8501f'); p.R(GATE - 6, y + 11, 2, 2, '#ffe3a0'); }
  if (t > 1) for (const y of [118, 134, 160, 178]) { p.R(GATE - 15, y, 19, 3, '#1b2427'); p.R(GATE - 15, y, 19, 1, '#8d9ea2'); }
  if (t > 2) for (let y = 100; y < 204; y += 8) if (y < 112 || y > 188 || y % 16 < 8) { p.R(GATE + 4, y - 1, 11, 4, INK); p.R(GATE + 4, y, 7, 2, '#7d8f93'); p.R(GATE + 9, y, 5, 1, '#e3ece9'); }
  if (t > 3) { for (const y of [111, 184]) { p.R(GATE - 19, y - 1, 26, 8, INK); p.R(GATE - 18, y, 24, 6, GLD[1]); p.R(GATE - 18, y, 24, 1, GLD[0]); } p.skull(GATE - 8, 111); p.skull(GATE - 8, 184); }
  return c;
}
function drawTraps(g, up) {
  const t = tierOf('trap'); if (!t) return; const X = [0, [10, 24], [8, 18, 28], [6, 15, 24, 33], [6, 15, 24, 33]][t], h = 3 + t * 1.5;
  for (let y = 66; y < 256; y += 13) X.forEach((o, i) => { const x = GATE + o + 2, Y = y + i % 2 * 6; g.fillStyle = INK; g.fillRect(x - 2, Y, 5, 2); if (up) { g.fillRect(x - 1, Math.round(Y - h * .6), 3, Math.round(h * .6)); g.fillStyle = '#56666b'; g.fillRect(x + 1, Math.round(Y - h * .5), 1, Math.round(h * .5) + 1); g.fillStyle = '#93a4a8'; g.fillRect(x, Math.round(Y - h), 1, Math.round(h) + 1); g.fillRect(x - 1, Math.round(Y - h * .4), 1, Math.round(h * .4) + 1); g.fillStyle = t > 2 && (y + i) % 3 === 0 ? '#c23a30' : '#e3ece9'; g.fillRect(x, Math.round(Y - h), 1, 2); } });
}
function smoke() { // дим над кузнею
  const t = tierOf('forge'); if (!t) return; const X = PLOT.forge, src = [[46, 21], [17, 26], [32, 12]].slice(0, t);
  if (!calm) src.forEach(([x, y], j) => { for (let i = 0; i < 5; i++) { const q = (clock * .28 + i / 5 + j * .13) % 1, z = 2 + q * 6; cx.fillStyle = `rgba(150,160,165,${.4 * (1 - q)})`; cx.fillRect(Math.round(X + x + Math.sin(q * 5 + i) * 2 + q * 9 - z / 2), Math.round(y - q * 20 - z / 2), Math.round(z), Math.round(z)); } });
  cx.globalCompositeOperation = 'lighter'; const g = cx.createRadialGradient(X + 31, 53, 1, X + 31, 53, 34); g.addColorStop(0, `rgba(255,120,40,${.34 + (calm ? 0 : Math.sin(clock * 8) * .07)})`); g.addColorStop(1, 'rgba(255,120,40,0)'); cx.fillStyle = g; cx.fillRect(X - 4, 18, 72, 72); cx.globalCompositeOperation = 'source-over';
}
function castlePic() { const c = canvas(W, 104), g = c.getContext('2d'); g.drawImage(bg, 0, 0); drawTraps(g, 1); g.drawImage(castle(), 0, 0); return c.toDataURL(); }
