// ---------- нові загарбники зі своїми хитрощами й погода, що змінює бій ----------
Object.assign(FOES, {
  shld:{n:'Щитоносець', x:'n',X:'S',Y:'s', hp:1.5, sp:14, dmg:3, arm:1, w:4, from:11, guard:1},
  bomb:{n:'Підривник',  x:'n',X:'N',Y:'o', hp:.9,  sp:25, dmg:4, w:4, from:12, bomb:1},
  rid: {n:'Вершник',    x:'s',X:'S',Y:'r', hp:1.4, sp:58, dmg:5, w:3.5, from:14, rush:1},
  ram: {n:'Таран',      x:'n',X:'N',Y:'s', hp:3.2, sp:9,  dmg:14, w:1.8, from:17, ram:1},
  necr:{n:'Некромант',  x:'g',X:'G',Y:'c', hp:1.3, sp:13, dmg:4, range:200, mag:1, robe:1, w:2.2, from:21, raise:1},
  skel:{n:'Кістяк',     x:'w',X:'W',Y:'g', hp:.45, sp:24, dmg:2, w:0, from:999}
});
const FOE_TIP = {
  peas:'найслабший, бере числом', arch:'стріляє по брамі здалеку', thf:'швидкий, але крихкий', kni:'у броні: беріть списи або жезли', mage:'б’є чарами здалеку, жезли на нього майже не діють', pri:'лікує інших',
  shld:'тих, хто йде за ним, прикриває від 40% шкоди', bomb:'вибухає там, де впаде: убийте його серед своїх', rid:'мчить через усе поле, перший удар подвійний', ram:'повільний, зате лупить браму з розгону', necr:'піднімає полеглих кістяками', skel:'піднятий некромантом, золота не дає'
};
// що робить погода: sp — швидкість ворогів, dmg — їхня шкода, gold, xp — нагорода, fire — сила горіння, crit — шанс криту, rl — перезарядка, sight — звідки герої бачать ворогів, zap — блискавки
const WX = {
  rain:  {n:'Дощ',           i:'rain',  d:'горіння слабше на 30%, зате вороги грузнуть і йдуть на 6% повільніше', fire:.7, sp:.94},
  mist:  {n:'Імла',          i:'mist',  d:'герої самі бачать лише ближніх ворогів, зате золота на 15% більше', sight:.68, gold:1.15},
  moon:  {n:'Ясна ніч',      i:'moon',  d:'герої частіше влучають у слабке місце: +8% шансу криту', crit:.08},
  storm: {n:'Гроза',         i:'storm', d:'блискавки б’ють по ворогах, але ті біжать на 8% швидше', zap:1, sp:1.08},
  blood: {n:'Криваве небо',  i:'blood', d:'вороги б’ють на 10% сильніше, зате золота на 25% більше', dmg:1.1, gold:1.25},
  snow:  {n:'Снігопад',      i:'snow',  d:'вороги йдуть на 12% повільніше, а герої перезаряджаються на 12% довше', sp:.88, rl:1.12},
  dusk:  {n:'Захід сонця',   i:'dusk',  d:'герої дістають на 25% більше досвіду', xp:1.25}
};
const mixK = d => 1 - .2 * clamp((d - 9) / 12, 0, 1); // нові вороги хитріші, тож кожен трохи слабший: загальна складність лишається колишньою
const COVER = .4, NOWX = {n:'', d:''};
const wxOf = d => WX[MOODS[d % 10]] || NOWX, freshFoe = d => Object.keys(FOES).find(k => FOES[k].from === d && d > 1);
const wavePool = d => Object.entries(FOES).filter(([, f]) => !f.boss && d >= f.from);
// стрій: від 10-го дня в кожній хвилі когось більше за решту; новачок обов'язково приходить у свій перший день
function waveLead(d, wave) { if (d < 10) return ''; const n = freshFoe(d); if (n && wave <= 2) return n; const L = wavePool(d).map(q => q[0]).filter(k => !['ram', 'necr', 'pri'].includes(k)); return Math.random() < .6 ? pick(L) : ''; }

function boomFoe(e, own) { // вибух підривника; own — об браму, своїх тоді не зачіпає
  const x = e.x, y = e.y, r = e.big ? 74 : 46, d = B.hpk * B.den * (e.big ? 3 : 1.3); B.later.push({t: .09, f: () => {
    B.booms.push({x, y: y - 6, r, t: .35}); burst(x, y - 8, e.big ? 26 : 14, ['o', 'y', 'r', 'k']); fx.sound('boom'); if (e.big) fx.shake(4);
    if (!own) for (const q of [...B.foes]) if (!q.dead && Math.hypot(q.x - x, (q.y - y) * 1.2) < r) hurtFoe(q, d * (q.big ? .5 : 1), null, {c: 'o'});
  }});
}
function foeTick(dt) { // щити, некроманти, блискавки
  for (const b of B.booms) b.t -= dt; B.booms = B.booms.filter(b => b.t > 0);
  if ((B.covT -= dt) <= 0) {
    B.covT = .2; const S = B.foes.filter(e => e.f.guard && !e.dead);
    for (const e of B.foes) { e.cov = 0; if (S.length && !e.f.guard && !e.f.boss) for (const s of S) if (e.x > s.x && e.x - s.x < 66 && Math.abs(e.y - s.y) < 26) { e.cov = 1; break; } }
  }
  for (const e of B.foes) if (e.f.raise && !e.dead && !(e.stun > 0) && e.x < W - 16 && (e.rz = (e.rz === undefined ? 2.5 : e.rz) - dt) <= 0) {
    const i = B.bones.findIndex(q => Math.hypot(q.x - e.x, q.y - e.y) < 170); if (i < 0 || (e.rn || 0) >= 4) { e.rz = 1; continue; }
    const q = B.bones.splice(i, 1)[0]; e.rz = 4; e.rn = (e.rn || 0) + 1; e.cast = .7; const s = addFoe('skel', {x: q.x, y: q.y}); s.nog = 1; s.rise = .6; burst(q.x, q.y - 4, 10, ['g', 'c', 'w']); fx.sound('grave');
  }
  if (B.wf.zap && B.wave && (B.zapT -= dt) <= 0) {
    const L = B.foes.filter(e => !e.dead && e.x < W - 10 && e.x > GATE + 40); if (!L.length) { B.zapT = .5; return; }
    B.zapT = rnd(4, 7); const zd = B.us.reduce((s, b) => s + b.s.dps, 0), e = pick(L), x = e.x, y = e.y; B.zapN = (B.zapN || 0) + 1; B.bolts.push({x: x + rnd(-14, 14), y: 26, X: x, Y: foeC(e), t: .22}); burst(x, foeC(e), 14, ['c', 'w', 'y']); fx.shake(2);
    for (const q of [...B.foes]) if (!q.dead && Math.hypot(q.x - x, q.y - y) < 34) hurtFoe(q, zd * (q === e ? 1 : .4), null, {c: 'c', hv: q === e});
  }
}

// ---------- малюнки: f — кадр ходи, ноги стоять на рядку h − 2 ----------
const legs2 = (R, x, y, f, c = '#4c3725') => { const a = f ? 2 : 0; R(x - a, y, 3, 4, c); R(x + 5 + a, y, 3, 4, c); R(x - 1 - a, y + 3, 4, 1, '#0b0d10'); R(x + 4 + a, y + 3, 4, 1, '#0b0d10'); };
Object.assign(FOE_ART, {
  shld: {ax: 11, draw(R, f) { // вежовий щит на весь зріст
    legs2(R, 9, 19, f, '#56666b'); R(9, 9, 9, 10, '#4f6b73'); R(14, 9, 4, 10, '#30454c'); R(9, 14, 9, 1, '#e2a94b'); R(16, 9, 3, 4, '#8d9ea2'); R(18, 10, 1, 3, '#56666b');
    R(9, 3, 7, 7, '#8d9ea2'); R(13, 3, 3, 7, '#56666b'); R(10, 2, 5, 1, '#d3dedb'); R(9, 6, 5, 1, '#0b0d10'); R(10, 7, 1, 2, '#0b0d10'); R(12, 0, 4, 2, '#bd352c'); R(15, 1, 2, 4, '#701c1c');
    R(1, 6, 9, 15, '#7a5a3c'); R(7, 6, 3, 15, '#543a26'); for (const y of [9, 13, 17]) R(2, y, 7, 1, '#4c3725'); R(1, 6, 9, 1, '#d3dedb'); R(1, 20, 9, 1, '#56666b'); R(1, 6, 1, 15, '#d3dedb'); R(9, 6, 1, 15, '#56666b'); R(3, 10, 5, 6, '#8d9ea2'); R(4, 11, 3, 4, '#bd352c'); R(5, 9, 1, 8, '#e2a94b'); R(4, 12, 1, 1, '#ffe3a0'); }},
  bomb: {ax: 10, draw(R, f) { // діжка пороху на спині
    legs2(R, 6, 19, f); R(6, 10, 7, 9, '#7a3f2b'); R(10, 10, 3, 9, '#542718'); R(6, 15, 7, 1, '#0b0d10');
    R(5, 3, 7, 7, '#8b7553'); R(9, 3, 3, 7, '#574832'); R(5, 5, 5, 2, '#0b0d10'); R(6, 5, 1, 1, '#ffb14a'); R(8, 5, 1, 1, '#ffb14a'); R(5, 8, 5, 2, '#701c1c');
    R(12, 5, 8, 14, '#8a5630'); R(12, 5, 2, 14, '#b87a48'); R(17, 5, 3, 14, '#543018'); R(11, 7, 10, 1, '#8d9ea2'); R(11, 15, 10, 1, '#56666b'); R(14, 9, 4, 3, '#ddd4b9'); R(15, 12, 2, 1, '#ddd4b9'); R(14, 10, 1, 1, '#0b0d10'); R(17, 10, 1, 1, '#0b0d10'); R(15, 3, 1, 2, '#d3dedb'); R(16, 2, 1, 1, '#d3dedb'); R(f ? 16 : 17, 0, 2, 2, '#ffe3a0'); R(f ? 18 : 16, 0, 1, 1, '#ff7a2a');
    R(2, 11, 5, 2, '#bf9680'); R(2, 6, 1, 7, '#7d5d40'); R(1, 3, 3, 3, '#ff7a2a'); R(f ? 1 : 2, 2, 2, 3, '#ffe3a0'); }},
  necr: {ax: 12, draw(R, f) { // череп під каптуром, посох із зеленим вогнем
    for (let y = 8; y < 23; y++) { const a = 3 + (y - 8) * .32 | 0; R(12 - a, y, a * 2 + 1, 1, '#2f4a3c'); R(13, y, a, 1, '#1c2f27'); } R(8 - f, 22, 3, 1, '#0b0d10'); R(14 + f, 22, 3, 1, '#0b0d10');
    R(8, 2, 9, 8, '#3f6350'); R(13, 2, 4, 8, '#1c2f27'); R(10, 1, 5, 1, '#3f6350'); R(8, 4, 6, 5, '#0b0d10'); R(8, 4, 5, 4, '#ddd4b9'); R(9, 8, 3, 1, '#a0967c'); R(8, 5, 1, 2, '#0b0d10'); R(11, 5, 1, 2, '#0b0d10'); R(8, 5, 1, 1, '#7dff9a'); R(11, 5, 1, 1, '#7dff9a');
    R(9, 11, 6, 1, '#ddd4b9'); R(10, 13, 4, 1, '#a0967c'); R(11, 10, 1, 6, '#ddd4b9'); R(9, 17, 6, 1, '#936829'); R(4, 12, 6, 2, '#3f6350'); R(3, 12, 2, 2, '#ddd4b9');
    R(3, 5, 1, 18, '#7d5d40'); R(1, 4, 5, 3, '#ddd4b9'); R(2, 5, 1, 1, '#0b0d10'); R(4, 5, 1, 1, '#0b0d10'); R(2, 1 + f, 3, 3 - f, '#3fd878'); R(3, 0 + f, 1, 3, '#d8ffe0'); }},
  skel: {ax: 10, draw(R, f) {
    const b = '#ddd4b9', B0 = '#a0967c'; R(6, 3, 7, 5, b); R(11, 3, 2, 5, B0); R(7, 8, 5, 1, B0); R(7, 5, 2, 2, '#0b0d10'); R(10, 5, 2, 2, '#0b0d10'); R(7, 5, 1, 1, '#7dff9a'); R(10, 5, 1, 1, '#7dff9a'); R(9, 9, 2, 8, B0); R(6, 10, 8, 1, b); R(7, 12, 6, 1, b); R(7, 14, 6, 1, b); R(7, 17, 6, 1, b);
    R(4, 10, 2, 1, b); R(3, 11, 1, 3, b); R(3, 14, 3, 1, B0); R(2, 3, 1, 11, '#8b5a3a'); R(1, 3, 1, 9, '#c0a08a'); R(0, 13, 4, 1, '#4c3725'); R(14, 11, 1, 4, B0);
    const a = f ? 2 : 0; R(7 - a, 18, 1, 4, b); R(12 + a, 18, 1, 4, b); R(6 - a, 22, 2, 1, B0); R(11 + a, 22, 2, 1, B0); }},
  rid: {ax: 16, w: 34, h: 30, draw(R, f) { // чорний кінь у червоній попоні
    const K = '#2f2a30', K1 = '#17131a', K2 = '#4d4650', a = f ? 3 : 0; for (const [x, s] of [[9, -1], [13, 1], [22, -1], [26, 1]]) { R(x + s * a * .6 | 0, 22, 2, 5, s < 0 ? K : K1); R((x + s * a) - 1, 27, 3, 1, '#0b0d10'); }
    R(8, 15, 20, 8, K); R(8, 15, 20, 1, K2); R(8, 21, 20, 2, K1); R(6, 9, 6, 9, K); R(1, 9, 7, 5, K); R(1, 9, 7, 1, K2); R(1, 13, 3, 1, K1); R(6, 6, 2, 3, K); R(4, 10, 1, 1, '#ff5a3c'); R(10, 7, 3, 9, K1); R(0, 11, 8, 1, '#936829'); R(27, 16, 2, 4, K1); R(28, 18, 3, 6 + f, K1);
    R(13, 15, 11, 9, '#8f2a26'); R(20, 15, 4, 9, '#5e1716'); R(13, 23, 11, 1, '#e2a94b'); R(15, 7, 7, 9, '#7c8d92'); R(19, 7, 3, 9, '#4a585d'); R(15, 12, 7, 1, '#936829'); R(15, 1, 6, 6, '#a5b4b7'); R(18, 1, 3, 6, '#56666b'); R(15, 3, 4, 1, '#0b0d10'); R(19, 0, 4, 2, '#bd352c'); R(21, 1, 3, 4, '#701c1c'); R(16, 15, 3, 6, '#56666b');
    R(3, 11, 18, 1, '#a57b52'); R(0, 10, 5, 1, '#d3dedb'); R(0, 11, 3, 1, '#8d9ea2'); R(12, 9, 4, 3, '#8d9ea2'); }},
  ram: {ax: 20, w: 42, h: 26, draw(R, f) { // троє несуть колоду із залізною головою
    for (const x of [10, 21, 32]) { const o = f ? 1 : 0; legs2(R, x - 1, 21, (f + x) % 2, '#4c3725'); R(x - 1, 9 + o, 7, 12, '#6d5c44'); R(x + 3, 9 + o, 3, 12, '#463a2a'); R(x - 1, 2 + o, 7, 7, '#ddd4b9'); R(x + 3, 2 + o, 3, 7, '#a0967c'); R(x, 4 + o, 1, 2, '#0b0d10'); R(x + 2, 4 + o, 1, 2, '#0b0d10'); R(x, 7 + o, 4, 1, '#4c3725'); }
    R(5, 12, 35, 7, '#7a5535'); R(5, 12, 35, 2, '#a3764c'); R(5, 17, 35, 2, '#4a301c'); R(39, 12, 1, 7, '#c49a6a'); for (const x of [14, 26, 36]) { R(x, 11, 2, 9, '#56666b'); R(x, 11, 2, 2, '#d3dedb'); }
    R(1, 10, 8, 11, '#6f8084'); R(1, 10, 8, 2, '#d3dedb'); R(1, 19, 8, 2, '#3d4a4f'); R(0, 13, 1, 5, '#d3dedb'); R(3, 13, 1, 2, '#0b0d10'); R(6, 13, 1, 2, '#0b0d10'); R(2, 16, 5, 1, '#0b0d10'); R(4, 7, 1, 3, '#d3dedb'); R(7, 7, 1, 3, '#8d9ea2'); }}
});
for (const k in FOE_ART) if (FOE_ART[k].draw) FOE_ART[k].draw = FOE_ART[k].draw.bind(null);

// ---------- що видно на полі ----------
function drawBooms() { for (const b of B.booms) { const q = 1 - b.t / .35, r = b.r * (.4 + q * .7); cx.globalAlpha = .8 * (1 - q); for (const [k, c] of [[1, '#c8361f'], [.78, '#f98f2b'], [.5, '#ffe9a8']]) { cx.fillStyle = c; cx.beginPath(); cx.ellipse(b.x, b.y, r * k, r * k * .7, 0, 0, 7); cx.fill(); } cx.globalAlpha = 1; } }
function foeMarks(e, top) { // щиток над прикритим, коло під некромантом, що чаклує
  if (e.cov) { const x = Math.round(e.x + 6), y = Math.round(top - 1); cx.fillStyle = '#0b0d10'; cx.fillRect(x - 1, y - 1, 7, 7); cx.fillStyle = '#a9c4cc'; cx.fillRect(x, y, 5, 4); cx.fillRect(x + 1, y + 4, 3, 1); cx.fillStyle = '#bd352c'; cx.fillRect(x + 2, y + 1, 1, 3); }
  if (e.cast > 0) { e.cast -= 1 / 60; cx.fillStyle = `rgba(90,240,140,${e.cast * .6})`; cx.beginPath(); cx.ellipse(e.x, e.y, 16, 6, 0, 0, 7); cx.fill(); }
}
function mistVeil() { // далі за межу бачення лише тіні
  if (!B.wf.sight) return; const x = GATE + (W - GATE) * B.wf.sight, g = cx.createLinearGradient(x - 26, 0, x + 60, 0); g.addColorStop(0, 'rgba(126,150,122,0)'); g.addColorStop(.5, 'rgba(116,140,114,.5)'); g.addColorStop(1, 'rgba(98,122,98,.8)'); cx.fillStyle = g; cx.fillRect(x - 26, 45, W - x + 26, H - 45);
}
// піктограми погоди й список загарбників у меню
const WXI = {}; for (const [k, rows] of Object.entries({
  rain: ['...wwww...', '.wwwwwwww.', 'wwwwwwwwww', 'ssssssssss', '..........', '.b..b..b..', 'b..b..b..b', '..........', '..b..b..b.', '.b..b..b..'], mist: ['..........', '.wwwwww...', '..........', 'gggggggggg', '..........', '..wwwwwwww', '..........', 'ggggggg...', '..........', '...wwwwww.'],
  moon: ['...yyyy...', '..yyyy....', '.yyyy.....', '.yyyy...w.', '.yyyy.....', '.yyyyy....', '..yyyyy..y', '...yyyyyy.', '....yyyy..', '..........'], storm: ['...pppp...', '.pppppppp.', 'pppppppppp', 'ssssysssss', '...yy.....', '..yyy.....', '.yyyyyy...', '....yy....', '...yy.....', '...y......'],
  blood: ['...rrrr...', '..rrrrrr..', '.rrRRrrrr.', '.rrRRrrrr.', '.rrrrrrRr.', '.rrrrrrrr.', '..rRrrrr..', '...rrrr...', '..........', '....r..r..'], snow: ['....w.....', '.w..w..w..', '..w.w.w...', '...www....', 'wwwwwwwww.', '...www....', '..w.w.w...', '.w..w..w..', '....w.....', '..........'],
  dusk: ['....o.....', '.o..o..o..', '..o...o...', '...oooo...', '..oyyyyo..', 'o.oyyyyo.o', '..oyyyyo..', 'nnnnnnnnnn', '.nnnnnnnn.', '..........']
})) WXI[k] = pixArt(rows, {w: '#e4eef0', s: '#7d9296', b: '#6fb6e0', g: '#8fae88', y: '#ffe08a', p: '#a08fd0', r: '#d9402f', R: '#8a1c18', o: '#ff9a4a', n: '#7a4a5e'}).toDataURL();
const wxChip = d => { const x = wxOf(d); return `<p class="wx"><img class="px" alt="" src="${WXI[x.i]}" width="20" height="20"><span><b>${x.n}</b>: ${x.d}</span></p>`; };
const foeList = () => `<h3>Загарбники</h3><div class="list wide foel">${Object.keys(FOES).filter(k => !FOES[k].boss).map(k => { const f = FOES[k], ok = G.re.top >= f.from || G.day >= f.from || k === 'skel' && Math.max(G.day, G.re.top) >= FOES.necr.from; return `<div class="line${ok ? '' : ' un'}"><img class="px" alt="" src="${IMG.foe[k]}"><div><strong>${ok ? f.n : 'Ще не приходив'}</strong><p>${ok ? FOE_TIP[k] : `З’явиться на ${k === 'skel' ? FOES.necr.from : f.from}-й день`}</p></div></div>`; }).join('')}</div>`;