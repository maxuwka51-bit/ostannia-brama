// Довгий забіг: криві росту, складності, вартові, медалі, пробудження, довгі перки, лабораторія, автоматизація.

// ---------- криві росту ----------
// Перші 20–30 днів ростуть швидко, далі все сповільнюється, тож числа й гра витримують 3000 днів.
const LONG = {days: 3000, k: 4.97, m: 4.7, k2: 5.3, k3: 9, k4: 13.2, dk: 1.3, cc: .4, rage: 120, fury: 180, gw: 1.7, wf: 210, st0: 80}; // k, m, k2, k3, k4 — як швидко ворожа міць обганяє зброю до 100-го дня, до 200-го, до 500-го, до 1000-го й далі (підібрано симуляцією); dk — ріст шкоди по брамі; cc — межа витривалості до приголомшення; rage — з якої секунди вороги лютішають, fury — з якої їх уже не відкинути й не приголомшити; gw — у скільки разів міцніші вартові-стіни від 100-го дня, wf — до якого дня це сходить нанівець, st0 — камені за найкоротше життя (менше — і друге життя застрягає там само)
const span = (d, a, b) => clamp(d, a, b) / a;
const wallK = d => d < RE_DAY ? 1 : 1 + (LONG.gw - 1) * clamp((LONG.wf - d) / 75, 0, 1); // стіни, які змушують переродитися; далі стримує вже сама крива
const tough = d => clamp(60 / d, LONG.cc, 1); // з часом вороги швидше отямлюються від приголомшення й сповільнення
const tm = d => d <= 30 ? d : 30 + 60 * Math.log(1 + (d - 30) / 60); // «час росту» для зброї, золота й цін
const foeHp = d => BAL.hp0 * BAL.item ** (tm(d) - 1) * (d <= 20 ? 1.1448 ** (d - 1) : 1.1448 ** 19 * span(d, 20, 100) ** LONG.k * span(d, 100, 200) ** LONG.m * span(d, 200, 500) ** LONG.k2 * span(d, 500, 1000) ** LONG.k3 * span(d, 1000, 1e9) ** LONG.k4);
const foeDmg = d => d <= 20 ? BAL.dmgG ** (d - 1) : BAL.dmgG ** 19 * (d / 20) ** LONG.dk;
const goldK = d => BAL.goldG ** (tm(d) - 1);
const waveSize = d => d <= 60 ? 34 : Math.min(90, 34 + (d - 60) * .05); // натовп росте, а кожен у ньому відповідно слабший

// ---------- складності ----------
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
const DF = [
  {n:'Легка',      hp:.6,  dmg:.6,  st:.5,  c:'#7fd06a'},
  {n:'Звичайна',   hp:1,   dmg:1,   st:1,   c:'#f0d27a'},
  {n:'Важка',      hp:5, dmg:1.3, st:1.6, c:'#f0964a'},
  {n:'Божевільна', hp:36,  dmg:1.8, st:2.5, c:'#d27af0'},
  {n:'Кінець',     hp:220, dmg:2.6, st:4,   c:'#6fe3e0'},
  {n:'Бог',        hp:1600, dmg:3.8, st:7,   c:'#ffffff'},
  ...ROM.map((r, i) => ({n:'Пекло ' + r, hp: 6000 * 2.6 ** i, dmg: 5.5 * 1.25 ** i, st: 12 * 1.4 ** i, c:'#ff5a4a'}))
];
const DF_DAY = 1000; // до якого дня дійти, щоб відкрити наступну
const dfOpen = i => i <= 1 || (G.re.best[i - 1] || 0) >= DF_DAY;
const df = () => DF[G.df] || DF[1];

// ---------- вартові, медалі, печаті ----------
// b — тіло, t і d — особливе вміння, p — кольори, c — що на голові й за спиною (малює guardArt)
const GUARDS = [
  {n:'Кістяний маршал',     b:'pala',  p:{h:'#fff6dc', s:'#c9bd98', S:'#7f7558', r:'#4b5c6b', R:'#2c3843'}, c:'bones'},
  {n:'Плакальниця',         b:'chief', p:{r:'#39506b', R:'#1e2d40', a:'#a9c0c6', A:'#6f868e', n:'#4a5a66', N:'#2b3740', q:'#9fe8ff', y:'#c8d6da', Y:'#7d8f96'}, c:'veil'},
  {n:'Кривавий інквізитор', b:'archm', p:{c:'#c21f26', C:'#6d0f17', m:'#ffd24a'}, c:'flames'},
  {n:'Чорний абат',         b:'pala',  p:{h:'#7a8590', s:'#434c56', S:'#22282f', r:'#5a2f7a', R:'#331a48', f:'#ff5a3c'}, c:'cross'},
  {n:'Залізна вдова',       b:'chief', p:{a:'#8d9aa0', A:'#56646b', n:'#39424a', N:'#20272d', r:'#2a2f36', R:'#15191e', q:'#ff3b4d'}, c:'legs'},
  {n:'Кат королів',         b:'archm', p:{c:'#3a3036', C:'#1c161b', b:'#c9a184', B:'#8a6554', m:'#ff4a3a'}, c:'crown'},
  {n:'Попелястий герцог',   b:'pala',  p:{h:'#e6dcd4', s:'#9a8c88', S:'#5b4f4e', r:'#8a4a28', R:'#54290f', f:'#ff9a3a'}, c:'smoke'},
  {n:'Сліпий пророк',       b:'chief', p:{r:'#c9b98a', R:'#8b7a4c', q:'#ffffff', a:'#cbb59b', A:'#927c66', n:'#6d6248', N:'#443c2b'}, c:'halo'},
  {n:'Повелитель чуми',     b:'archm', p:{c:'#5f7a2c', C:'#324417', m:'#d7ff5a', b:'#b9c48c', B:'#77844f'}, c:'antlers'},
  {n:'Останній паладин',    b:'pala',  p:{h:'#fff7d8', s:'#d9b45c', S:'#8b6524', r:'#e9e4d2', R:'#a89f86', y:'#fff0bd', Y:'#c98a2c'}, c:'wings'},
  {n:'Гробар Еребус',       b:'chief', t:'rise',   d:'частина вбитих підводиться знову', p:{r:'#4a5a36', R:'#2a3520', a:'#9fae8a', A:'#65734f', q:'#b6ff6a', n:'#4d4334', N:'#2b251c'}, c:'graves'},
  {n:'Матір мороку',        b:'archm', t:'blind',  d:'раз на 9 с засліплює одного з героїв на 3 с', p:{c:'#2c2140', C:'#150e22', m:'#c88cf0', b:'#cfc4de', B:'#85789b'}, c:'moon'},
  {n:'Дзвонар безодні',     b:'pala',  t:'bell',   d:'його дзвін пришвидшує ворогів на 40%', p:{h:'#e8cf8c', s:'#a8863e', S:'#5f4818', r:'#2c5a66', R:'#17343c'}, c:'bell'},
  {n:'Іржавий король',      b:'chief', t:'rust',   d:'зброя героїв іржавіє: вони б’ють на 20% рідше', p:{r:'#b0592a', R:'#6b3113', a:'#b98a6a', A:'#7d5638', y:'#d98a4a', Y:'#8b4a20', q:'#ffb14a'}, c:'crown'},
  {n:'Кривава графиня',     b:'archm', t:'blood',  d:'кожен її удар повертає їй здоров’я', p:{c:'#e0304a', C:'#7a0f28', m:'#ff8aa0', b:'#f3e2da', B:'#b99a92', y:'#ffd9a0'}, c:'bats'},
  {n:'Скляний серафим',     b:'pala',  t:'glass',  d:'кожен шостий удар розбивається об нього', p:{h:'#ffffff', s:'#a9e6f0', S:'#4d9db4', r:'#8fd0ff', R:'#4a7fb0', f:'#ffffff'}, c:'wings'},
  {n:'Володар мух',         b:'chief', t:'flies',  d:'його рій невпинно точить браму', p:{r:'#6b6a1c', R:'#3b3b0e', a:'#8e9a4a', A:'#57602a', q:'#ff4a3a', n:'#3c4020', N:'#222511'}, c:'flies'},
  {n:'Безголовий вершник',  b:'pala',  t:'charge', d:'мчить щодуху, доки не поранений', p:{h:'#c7b8e0', s:'#6a5a8c', S:'#372c52', r:'#ff7a2a', R:'#a33a10', f:'#ffb14a'}, c:'flames'},
  {n:'Останній дракон',     b:'archm', t:'fire',   d:'дихає вогнем по брамі через усе поле', p:{c:'#d2571c', C:'#7a240b', m:'#ffe08a', b:'#e8b06a', B:'#a5632a'}, c:'wings'},
  {n:'Кам’яний титан',      b:'chief', t:'titan',  d:'доки не втратить половину здоров’я, отримує на 30% менше шкоди', p:{r:'#6f8184', R:'#46565a', a:'#a9b6b6', A:'#6b7a7c', n:'#5c6a6c', N:'#38454a', q:'#6fe3d6', y:'#8fa3a5', Y:'#56686b'}, c:'rocks'},
  {n:'Ткаля снів',          b:'archm', t:'sleep',  d:'уміння героїв готуються на третину повільніше', p:{c:'#6a7af0', C:'#2f3a94', m:'#ffd0f4', b:'#e6dcf6', B:'#9a8cc0', y:'#d6c8ff'}, c:'halo'},
  {n:'Порожній престол',    b:'pala',  t:'void',   d:'загинувши, підводиться ще раз', p:{h:'#5a4a7a', s:'#2f2547', S:'#171026', r:'#8a2be2', R:'#4a1480', f:'#e6b0ff', y:'#c88cf0', Y:'#7a3fb0'}, c:'throne'}
];
const guardAt = d => d % 100 === 0 ? 3 : d % 50 === 0 ? 2 : d % 25 === 0 ? 1 : 0;
const guardIx = d => (d / 25 - 1) % GUARDS.length;
const guardName = d => `${GUARDS[guardIx(d)].n}${d > GUARDS.length * 25 ? ' ' + (ROM[(d / 25 - 1) / GUARDS.length | 0] || '') : ''}`;
const GHP = [0, 1.3, 1.6, 2];
const medalsAt = d => guardAt(d) < 2 ? 0 : Math.max(1, Math.round((1 + (d / 200 | 0)) * (1 + .3 * (G.df - 1))));
const sealsAt = d => guardAt(d) < 2 ? 0 : guardAt(d) < 3 ? 1 : 1 + (d / 400 | 0); // печаті потрібні лише на пробудження
const gKey = d => G.df + ':' + d;
const relicAt = d => guardAt(d) && d <= LONG.days && !G.re.gd[gKey(d)];
function mkRelic(d) { // реліквія вартового: завжди та сама для цього дня й складності
  const ks = Object.keys(JEW), n = d / 25 - 1 + G.df * 3, i = mkJewel(d, 5, ks[n * 3 % ks.length]);
  i.g = d; i.df = G.df; i.ex = [];
  for (let q = 0; q < (d >= 1500 ? 3 : d >= 500 ? 2 : 1); q++) i.ex.push(ks[(n * 3 + 1 + q * 2 + (n / ks.length | 0)) % ks.length]);
  i.ex = i.ex.filter((k, q, a) => k !== i.j && a.indexOf(k) === q); return i;
}

// ---------- пробудження ----------
const AW = {
  gob:  {n:'Гнів предків',    cd:7, d:'кожні 7 секунд удар об землю: 300% шкоди всім поблизу брами, і їх відкидає'},
  mush: {n:'Чумний вітер',    cd:8, d:'кожні 8 секунд труїть усе поле втричі сильнішою отрутою'},
  garg: {n:'Кам’яний дощ',    cd:9, d:'кожні 9 секунд 6 брил падають на ворогів, по 300% шкоди'},
  guts: {n:'Буря мечів',      cd:7, d:'кожні 7 секунд три великі мечі прошивають усе поле'},
  ghost:{n:'Жнива',           cd:6, d:'кожні 6 секунд забирає всіх, у кого менше 20% здоров’я, решту сповільнює (ватажків не забирає)'},
  imp:  {n:'Вогняне кільце',    cd:8, d:'кожні 8 секунд перед брамою спалахує вогняна стіна'},
  mad:  {n:'Зорепад',    cd:9, d:'кожні 9 секунд два метеорити по 500% шкоди'},
  bat:  {n:'Нічні лови',      cd:7, d:'кожні 7 секунд б’є 10 ворогів по 250% шкоди й лікує браму на 2%'},
  eye:  {n:'Промінь безодні', cd:6, d:'кожні 6 секунд 1200% шкоди найміцнішому ворогу'}
};
const AWD = .5; // шкода за кожен ступінь
const awCost = n => [10, 15, 25][n] || 25 + (n - 2) * 15; // печатей
const awNeed = n => [300, 600, 1000][n] || 1000 + (n - 2) * 400; // рівень героя
const awLv = u => u.aw || 0;
const classPerk = k => Object.keys(PERKS[k]).find(p => PERKS[k][p].c === 'class');
const awText = (k, n) => n === 1 ? `<b>${AW[k].n}.</b> Сам, без кнопки: ${AW[k].d}` : n === 2 ? `<b>Справжня сутність.</b> «${SKILLS[classPerk(k)].n}» діє так, ніби має ще 5 рівнів` : n === 3 ? `<b>Подвійне вміння.</b> «${UNITS[k].sn}» одразу спрацьовує вдруге` : '<b>Безмежна міць.</b> Лише шкода, зате без кінця';
function awaken(u) { const c = awCost(awLv(u)); if (G.seal < c || u.lv < awNeed(awLv(u))) return false; G.seal -= c; u.aw = awLv(u) + 1; G.stats.aw++; return true; }
const effU = u => ({...u, sk: awLv(u) >= 2 ? {...u.sk, [classPerk(u.k)]: (u.sk[classPerk(u.k)] || 0) + 5} : u.sk}); // герой у бою
function awakeTick(b, dt) {
  if (!awLv(b.u) || (b.awT = (b.awT == null ? 3 : b.awT) - dt) > 0) return;
  const all = live(); if (!all.length) { b.awT = .5; return; }
  const k = b.u.k, D = b.s.dmg * Math.max(1, b.s.rate * .8), zap = (e, y = -20) => B.bolts.push({x: e.x, y, X: e.x, Y: foeC(e), t: .2});
  b.awT = AW[k].cd; b.flash = .4;
  if (k === 'gob') { fx.shake(5); fx.sound('boom'); for (const e of all) if (e.x < GATE + 200) { if (!e.big) e.x = Math.min(W, e.x + 30); burst(e.x, e.y, 5, ['s', 'S', 'w']); hurtFoe(e, D * 3, b, {c: 'g'}); } }
  if (k === 'mush') { fx.sound('spit'); for (const e of all) { dot(e, 'psn', psnDps(b) * 3, 5, b); burst(e.x, foeC(e), 3, ['v', 'p']); } }
  if (k === 'garg') for (const e of all.sort(() => Math.random() - .5).slice(0, 6)) B.shots.push({b, rk: 1, e, x: e.x, y: e.y, vx: 0, vy: 0, d: D * 3, r: e.big ? 13 : 8, t: rnd(.35, .7)});
  if (k === 'guts') { fx.sound('swing'); for (const y of [92, 150, 212]) B.shots.push({b, x: b.x + 8, y, vx: b.s.sp, vy: 0, d: b.s.dmg * 1.5, L: Math.min(84, bladeLen(b)), rb: 1, hit: new Set(), k: 'great', t: 4, a: 0}); }
  if (k === 'ghost') { fx.sound('grave'); for (const e of all) { if (!e.f.boss && e.hp < e.max * .2) { B.bolts.push({hand: 1, e, x: e.x, y: e.y, z: 1, t: .9}); hurtFoe(e, e.hp * 9, b, {c: 'c'}); } else e.slow = Math.max(e.slow, 3); } }
  if (k === 'imp') { fx.sound('bike'); for (let y = TOP + 10; y < BOT; y += 19) for (const x of [GATE + 34, GATE + 62]) B.zones.push({x, y, r: 17, t: 4, fire: 1, b, n: 0}); }
  if (k === 'mad') for (let i = 0; i < 2; i++) { const e = i ? pick(all) : crowd(60); if (e) B.shots.push({b, met: 1, x: e.x, y: e.y, vx: 0, vy: 0, d: D * 5, t: .9 + i * .3}); }
  if (k === 'bat') { for (const e of all.sort(() => Math.random() - .5).slice(0, 10)) { zap(e, b.y); hurtFoe(e, D * 2.5, b, {c: 'r'}); } G.hp = Math.min(maxHp(), G.hp + maxHp() * .02); }
  if (k === 'eye') { const e = all.sort((x, y) => y.hp - x.hp)[0]; B.bolts.push({x: b.x + 4, y: b.y - 4, X: e.x, Y: foeC(e), t: .35}); hurtFoe(e, D * 12, b, {c: 'm', hv: 1}); fx.sound('zap'); }
}

// ---------- довгі перки ----------
// [назва, тип, ярус, межа, на що діє, % за рівень]; hp, gold, xp діють на всю зграю
const FXT = {dmg:'шкоди', rate:'темпу атаки', critd:'шкоди криту', crit:'шансу криту', big:'шкоди по великих ворогах і ватажках', spec:'сили вміння', dot:'шкоди отрути, вогню й ран', hp:'міцності брами', gold:'золота з бою', xp:'досвіду всій зграї', arm:'захисту брами', rep:'міцності брами після кожної хвилі', cd:'швидкості перезарядки вмінь', cost:'знижки на споруди', rar:'шансу на рідкісну зброю', rage:'шкоди під час люті', weak:'до послаблення ворогів'};
const fxv = v => String(+v.toFixed(2)).replace('.', ',');
const LP = {
  gob:  [['Грубі м’язи', 'atk', 1, 20, 'dmg', 3], ['Влучний кидок', 'atk', 2, 150, 'critd', 1.5], ['Велетенський зріст', 'team', 2, 200, 'hp', .6], ['Ламати великих', 'atk', 2, 150, 'big', 1.2], ['Уроки ватажка', 'eco', 2, 20, 'xp', 2], ['Міць предків', 'atk', 2, 9999, 'dmg', 1]],
  mush: [['Їдка кров', 'atk', 1, 20, 'dot', 4], ['Чорний туман', 'atk', 2, 150, 'dot', 1.6], ['Оберіг на ґанку', 'team', 2, 200, 'hp', .6], ['Гадюча мудрість', 'atk', 2, 150, 'spec', 1.5], ['Плата за ліки', 'eco', 2, 20, 'gold', 2], ['Нескінченна отрута', 'atk', 2, 9999, 'dmg', 1]],
  garg: [['Важкі крила', 'atk', 1, 20, 'dmg', 3], ['Шпилі собору', 'atk', 2, 150, 'spec', 1.5], ['Кам’яна варта', 'team', 2, 200, 'hp', .8], ['Дробити щити', 'atk', 2, 150, 'big', 1.2], ['Гострі уламки', 'atk', 2, 20, 'critd', 4], ['Вічний граніт', 'atk', 2, 9999, 'dmg', 1]],
  guts: [['Важкий замах', 'atk', 1, 20, 'dmg', 3], ['Чистий зріз', 'atk', 2, 150, 'critd', 1.5], ['Мисливець на ватажків', 'atk', 2, 200, 'big', 1.2], ['Не падати', 'team', 2, 150, 'hp', .6], ['Безсонні ночі', 'atk', 2, 20, 'rate', 1], ['Останній вирок', 'atk', 2, 9999, 'dmg', 1]],
  ghost:[['Холодна коса', 'atk', 1, 20, 'dmg', 3], ['Дзвін по мертвих', 'atk', 2, 150, 'spec', 1.5], ['Плата перевізнику', 'eco', 2, 150, 'gold', .4], ['Останній подих', 'atk', 2, 200, 'big', 1.1], ['Тінь між стінами', 'team', 2, 20, 'hp', 3], ['Вічне жниво', 'atk', 2, 9999, 'dmg', 1]],
  imp:  [['Розпечена ланка', 'atk', 1, 20, 'dmg', 3], ['Сухе вугілля', 'atk', 2, 200, 'dot', 1.4], ['Гуркіт коліс', 'atk', 2, 150, 'spec', 1.5], ['Молот по великих', 'atk', 2, 150, 'big', 1.2], ['Швидка ковадлина', 'atk', 2, 20, 'rate', 1], ['Вічний жар', 'atk', 2, 9999, 'dmg', 1]],
  mad:  [['Відточена сталь', 'atk', 1, 20, 'dmg', 3], ['Погляд із висоти', 'atk', 2, 150, 'critd', 1.5], ['Сила птаства', 'atk', 2, 200, 'spec', 1.4], ['Полювання на звірів', 'atk', 2, 150, 'big', 1.2], ['Легка рука', 'atk', 2, 20, 'rate', 1], ['Останнє перо', 'atk', 2, 9999, 'dmg', 1]],
  bat:  [['Срібні кулі', 'atk', 1, 20, 'dmg', 3], ['У саме серце', 'atk', 2, 200, 'critd', 1.4], ['Вірність зграї', 'team', 2, 150, 'hp', .6], ['Мисливський азарт', 'atk', 2, 150, 'big', 1.2], ['Голос хорта', 'atk', 2, 20, 'spec', 4], ['Останній ловчий', 'atk', 2, 9999, 'dmg', 1]],
  eye:  [['Тугі м’язи', 'atk', 1, 20, 'dmg', 3], ['Тисяча зубів', 'atk', 2, 150, 'critd', 1.5], ['Шлунок без дна', 'atk', 2, 200, 'spec', 1.4], ['Жага до великих', 'atk', 2, 150, 'big', 1.3], ['Пам’ять безодні', 'eco', 2, 20, 'xp', 2], ['Голод без кінця', 'atk', 2, 9999, 'dmg', 1]]
};
const LONGP = {}; // id → [ключ, % за рівень]
const addLong = (id, o, key, v, u) => { LONGP[id] = [key, v]; const p = {...o, d: l => `+${fxv(l * v)}% ${FXT[key]}`, lg: 1}; if (u) PERKS[u][id] = p; SKILLS[id] = u ? {...p, u} : p; };
for (const u in LP) LP[u].forEach(([n, c, t, max, key, v], i) => addLong(u + (i + 1), {n, c, t, max}, key, v, u));
addLong('mast', {n:'Володіння зброєю', c:'atk', max:9999}, 'dmg', 1);
addLong('body', {n:'Загартоване тіло', c:'team', max:9999}, 'hp', .1);
addLong('nerv', {n:'Холодні нерви', c:'atk', max:200}, 'critd', 1);
addLong('soul9', {n:'Глибина духу', c:'atk', max:150}, 'spec', 1);
const lp = (u, key) => { let s = 0; for (const k in u.sk) { const p = LONGP[k]; if (p && p[0] === key) s += p[1] * u.sk[k]; } return s / 100; };
const lpAll = key => G.units.reduce((s, u) => s + (u.on ? lp(u, key) : 0), 0);

// ---------- лабораторія ----------
const LDAY = [2, 5, 10, 18], KDAY = [8, 25, 60, 130], LMUL = [1, 2, 4, 7], LMAX = 5; // днів на рівень вузла й на ключовий вузол
const LAB = {
  war:  {n:'Зброя', c:'#d2553f', a:[['Гострі леза', 'dmg', 3], ['Уроки ката', 'critd', 6], ['Ловля велетнів', 'big', 4]],
    k:[['Перша кров', 'Вороги з повним здоров’ям отримують +50% шкоди'], ['Без пощади', 'Ворогам, у яких менше 30% здоров’я, +60% шкоди'], ['Подвійний розтин', '15% критів утричі сильніші'], ['Апокаліпсис', 'Уся шкода зграї подвоюється']]},
  wall: {n:'Брама', c:'#7fa9b0', a:[['Товсті стіни', 'hp', 4], ['Кута броня', 'arm', .4], ['Нічні муляри', 'rep', .1]],
    k:[['Рунічний щит', 'Щохвилі браму вкриває щит на 10% міцності'], ['Ліс шипів', 'Шипи дістають удвічі далі й б’ють удвічі сильніше'], ['Друге дихання', 'Раз за бій проламана брама встає з половиною міцності'], ['Неприступність', 'Брама отримує вдвічі менше шкоди']]},
  mag:  {n:'Чари', c:'#9a7af0', a:[['Сила слова', 'spec', 4], ['Плин часу', 'cd', 1], ['Довгі муки', 'dot', 4]],
    k:[['Заздалегідь', 'Уміння готові на самому початку бою'], ['Натхнення', 'Кожне вміння на 3 с дає зграї +50% темпу атаки'], ['Поживна душа', 'Смерть великого ворога скорочує всі перезарядки на 3 с'], ['Архімагія', 'Уміння вдвічі сильніші']]},
  gold: {n:'Скарбниця', c:'#dcae5c', a:[['Глибокі кишені', 'gold', 3], ['Дешевий камінь', 'cost', .25], ['Око торговця', 'rar', 2]],
    k:[['Чорний ринок', 'У крамниці на 3 товари більше'], ['Без сміття', 'Звичайна зброя більше не випадає'], ['Золота лихоманка', 'У півтора раза більше золота з бою'], ['Мародерство', 'Зброя випадає вдвічі частіше']]},
  wis:  {n:'Знання', c:'#7fd06a', a:[['Сувій бою', 'xp', 1.5], ['Муштра', 'rate', .6], ['Анатомія', 'crit', .3]],
    k:[['Навчання в тилу', 'Хто відпочиває, отримує повний досвід'], ['Ясний розум', 'Дослідження йдуть на 25% швидше'], ['Друге я', 'Кожен 5-й новий рівень дає зайве очко перків'], ['Просвітлення', 'У півтора раза більше досвіду']]},
  dark: {n:'Темрява', c:'#c45a9a', a:[['Чорна міць', 'dmg', 2], ['Гнів зграї', 'rage', 4], ['Прокляті руки', 'weak', .3]],
    k:[['В’язкий туман', 'Вороги йдуть на 12% повільніше'], ['Довга лють', 'Лють триває в півтора раза довше'], ['Прокляті тіла', 'Мертві вибухають: 10% їхнього здоров’я шкодою по сусідах'], ['Зламана воля', 'У ватажків і вартових на 20% менше здоров’я']]}
};
const LNODE = {}; // id → {b, g, i | key, max, days, need}
for (const b in LAB) for (let g = 0; g < 4; g++) {
  LAB[b].a.forEach(([n, fx, v], i) => { LNODE[b + g + i] = {b, g, i, n: `${n} ${ROM[g]}`, fx, v: v * LMUL[g], max: LMAX, days: LDAY[g]}; });
  LNODE[b + g + 'k'] = {b, g, key: 1, n: LAB[b].k[g][0], d: LAB[b].k[g][1], max: 1, days: KDAY[g]};
}
LNODE.inf = {n:'Безмежне знання', d:'+3% шкоди й міцності брами за кожен рівень, без межі', max: 99999, days: 6, inf: 1};
const newLab = () => ({lv: {}, cur: null, p: 0});
const labLv = id => G.lab.lv[id] || 0;
const key = (b, g) => labLv(b + g + 'k') > 0; // чи вивчено ключовий вузол
let labC = null, labS = null, labL = null; // сума бонусів, перерахунок лише коли щось вивчено
function lab(fx) {
  if (labC !== G.lab || labL !== G.lab.n) { labC = G.lab; labL = G.lab.n; labS = {}; for (const id in G.lab.lv) { const N = LNODE[id]; if (N && N.fx) labS[N.fx] = (labS[N.fx] || 0) + N.v * G.lab.lv[id] / 100; } const q = labLv('inf') * .03; labS.dmg = (labS.dmg || 0) + q; labS.hp = (labS.hp || 0) + q; }
  return labS[fx] || 0;
}
function labLock(id) { // чого бракує; '' — можна вивчати
  const N = LNODE[id]; if (N.inf) return Object.keys(LAB).every(b => key(b, 3)) ? '' : 'після всіх ключових вузлів';
  if (N.g && !key(N.b, N.g - 1)) return `спершу «${LAB[N.b].k[N.g - 1][0]}»`;
  if (N.key && ![0, 1, 2].every(i => labLv(N.b + N.g + i) >= 3)) return 'по 3 рівні в трьох вузлах ряду';
  return '';
}
const labOpen = id => labLv(id) < LNODE[id].max && !labLock(id);
const labSpeed = () => (1 + re('lab') * .05) * (key('wis', 1) ? 1.25 : 1);
const labPick = () => Object.keys(LNODE).filter(labOpen).sort((a, b) => LNODE[a].days * (LNODE[a].key ? .3 : 1) - LNODE[b].days * (LNODE[b].key ? .3 : 1))[0] || null;
function labDay() { // минув день: повертає назви вивченого
  const L = G.lab, got = []; if (!L.cur && G.opt.lab) L.cur = labPick(); if (!L.cur) return got;
  L.p += labSpeed();
  while (L.cur && L.p >= LNODE[L.cur].days) { const N = LNODE[L.cur]; L.p -= N.days; L.lv[L.cur] = labLv(L.cur) + 1; L.n = (L.n || 0) + 1; G.stats.lab++; got.push(N.n); if (L.lv[L.cur] >= N.max) L.cur = G.opt.lab ? labPick() : null; }
  if (!L.cur) L.p = 0; return got;
}

// ---------- грейд зброї ----------
const gradeCost = w => Math.round(60 * 1.11 ** tm(w.l) * [3, 8, 20, 50][w.r]);
function gradeUp(w) { // вищий грейд — ще одна властивість
  if (w.r >= 4) return false; const has = w.mods.map(m => m[0]), k = pick(Object.keys(MODS).filter(q => !has.includes(q)));
  w.r++; w.mods.push([k, Math.round(rnd(MODS[k].a, MODS[k].b) * (1 + w.r * .1))]); return true;
}

// ---------- помічники: автоматизація за іскри пекла ----------
const HELL = 6, SPARK = 2; // «Пекло I»; з якої складності переродження дає іскри («Важка»)
const AUTO = { // c — ціна в іскрах, i — значок; куплене лишається назавжди, вмикають і вимикають у «Ще»
  rep:   {n:'Муляр', c:10, i:'hammer coin', d:'лагодить браму після перемоги', o:'Лагодити браму після бою'},
  learn: {n:'Наставник', c:20, i:'book arm', d:'розподіляє перки за вас', o:'Самому розподіляти перки'},
  lab:   {n:'Алхімік', c:20, i:'potion book', d:'обирає дослідження в лабораторії', o:'Самому обирати дослідження'},
  gear:  {n:'Зброяр', c:40, i:'anvil', d:'міняє й гартує зброю, зайве продає', o:'Самому міняти й гартувати зброю, зайве продавати'},
  next:  {n:'Вістовий', c:40, i:'hour bolt', d:'починає наступний бій без зупинок', o:'Самому починати наступний бій'},
  build: {n:'Управитель', c:50, i:'trowel crown', d:'будує споруди й наймає героїв', o:'Самому будувати й наймати'}
};
const au = k => !!G.re.au[k];
const sparks = n => plur(n, 'іскра', 'іскри', 'іскор');
const sparkK = f => f < SPARK ? 0 : f < HELL ? f - SPARK + 1 : (f - HELL + 1) * 5; // іскор за 50 прожитих днів: Важка 1 … Бог 4, Пекло I 5, Пекло II 10…
const sparkGain = (d = G.day, f = G.df) => d < RE_DAY ? 0 : f < HELL ? sparkK(f) * Math.floor(Math.min(d, LONG.days) / 50) : sparkK(f) / 5 * Math.floor(Math.min(d, LONG.days) / 10); // за переродження: що важче й довше життя, то більше
function auFix() { for (const k in AUTO) if (!au(k)) G.opt[k] = false; } // некуплене не працює, хоч би звідки взялося налаштування
function autoBuild() {
  const w = {slot: .3, drill: .5, wall: .8, store: 3, trap: 1.5};
  for (let i = 0; i < 150; i++) {
    const nx = HIRE_AS.find(k => !has(k) && !G.units.some(u => u.k === k));
    if (nx && team().length < slots()) { if (G.gold < hireCost()) return; G.gold -= hireCost(); G.units.push(newHire(nx)); continue; }
    if (dun('slot') < DUN.slot.max && G.gold < dunCost('slot') && dunCost('slot') < G.gold * 2.5) return;
    const k = Object.keys(DUN).filter(q => dun(q) < DUN[q].max && dunCost(q) <= G.gold).sort((a, b) => dunCost(a) * (w[a] || 1) - dunCost(b) * (w[b] || 1))[0];
    if (!k) return; const h = maxHp(); G.gold -= dunCost(k); G.dun[k] = dun(k) + 1; G.stats.bld++; G.hp += maxHp() - h;
  }
}
function autoManage() {
  const o = G.opt, h = maxHp();
  if (o.learn) G.units.forEach(autoLearn);
  if (o.gear) {
    autoEquip(); G.inv = G.inv.filter(w => { if (w.lk) return true; G.gold += sellPrice(w); return false; });
    G.jew = G.jew.filter(i => { if (i.lk || i.g) return true; G.gold += jSell(i); return false; });
    for (const u of team()) while (u.w.e < 10 && enhCost(u.w) < G.gold * .08) { G.gold -= enhCost(u.w); u.w.e++; G.stats.enh++; }
    for (const u of team()) while (u.w.r < 4 && gradeCost(u.w) < G.gold * .15) { G.gold -= gradeCost(u.w); gradeUp(u.w); }
  }
  if (o.build) autoBuild();
  G.hp = Math.min(maxHp(), G.hp + Math.max(0, maxHp() - h));
}

// прожити день без бою: для тестової кнопки й перевірки балансу
function skipDay() {
  const s = fx.sound, q = fx.shake; fx.sound = fx.shake = () => {}; startBattle();
  while (B.wave < B.waves) { spawnWave(); for (const x of B.queue) { const e = addFoe(x.k, {big: x.big, gd: x.gd}); killFoe(e, pick(B.us)); B.foes = []; B.shots = []; B.parts = []; } B.queue = []; }
  B.over = 'win'; const r = settle(); fx.sound = s; fx.shake = q; return r;
}

function fixLong(g) { // старі збереження
  const n = v => Math.max(0, Math.floor(+v || 0));
  g.df = DF[g.df] ? +g.df : 1; delete g.hard; g.seal = n(g.seal);
  const L = g.lab && typeof g.lab === 'object' && g.lab.lv ? g.lab : newLab(); g.lab = newLab();
  for (const id in L.lv) if (LNODE[id]) g.lab.lv[id] = Math.min(LNODE[id].max, n(L.lv[id]));
  g.lab.cur = LNODE[L.cur] ? L.cur : null; g.lab.p = Math.max(0, +L.p || 0); g.lab.n = n(L.n);
  g.units.forEach(u => { u.aw = n(u.aw); u.bs = n(u.bs); });
}
