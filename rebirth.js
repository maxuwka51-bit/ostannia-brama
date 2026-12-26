// Переродження: камені, постійні підсилення, довгі завдання. Усе в G.re переживає нове життя.

const RE_DAY = 100; // скільки днів треба прожити, щоб переродитися
const pct = v => Math.round(v * 100) + '%';
// g — розділ, c — ціна першого рівня, s — на скільки дорожчає кожен наступний
const RE = {
  dmg:  {n:'Пам’ять клинків', g:0, max:999, c:3, s:1, d:l=>`+${fmt(Math.round((1.04 ** l - 1) * 100))}% шкоди всій зграї`},
  boss: {n:'Ловець корон',    g:0, max:200, c:4, s:2, d:l=>`+${l*10}% шкоди по великих ворогах і ватажках`},
  rate: {n:'Невтомні руки',   g:0, max:15, c:6, s:3, d:l=>`+${l*3}% темпу атаки`},
  rl:   {n:'Звичні рухи',     g:0, max:10, c:4, s:2, d:l=>`перезарядка на ${l*3}% швидша`},
  crit: {n:'Око з минулого',  g:0, max:10, c:8, s:4, d:l=>`+${l*2}% шансу криту`},
  critd:{n:'Смертельна наука', g:0, max:200, c:4, s:2, d:l=>`+${l*10}% шкоди криту`},
  spec: {n:'Відлуння чарів',  g:0, max:200, c:4, s:2, d:l=>`+${l*5}% сили вмінь`},
  dot:  {n:'Довга агонія',    g:0, max:200, c:4, s:2, d:l=>`+${l*6}% шкоди отрути, вогню й ран`},
  rage: {n:'Давня лють',      g:0, max:100, c:4, s:2, d:l=>`+${l*4}% шкоди під час люті зграї`},
  cd:   {n:'Завчені закляття', g:0, max:15, c:6, s:3, d:l=>`уміння готові на ${l*2}% швидше`},
  hp:   {n:'Кам’яна кров',    g:1, max:300, c:3, s:2, d:l=>`+${l*8}% міцності брами`},
  arm:  {n:'Загартовані стулки', g:1, max:15, c:6, s:3, d:l=>`брама отримує на ${l*2}% менше шкоди`},
  heal: {n:'Живий мур підземелля', g:1, max:10, c:3, s:2, d:l=>`після кожного дня брама загоює ${l*5}% міцності`},
  spike:{n:'Голодні шипи',    g:1, max:100, c:3, s:2, d:l=>`шипи біля брами б’ють на ${l*10}% сильніше`},
  shield:{n:'Оберіг предків', g:1, max:15, c:6, s:4, d:l=>`щохвилі браму вкриває щит на ${l}% її міцності`},
  rep:  {n:'Нічна варта',     g:1, max:20, c:4, s:2, d:l=>`після кожної хвилі брама загоює ${fxv(l*.3)}% міцності`},
  weak: {n:'Страх перед брамою', g:1, max:20, c:6, s:3, d:l=>`вороги б’ють на ${l}% слабше`},
  lv:   {n:'Досвід предків',  g:2, max:25, c:5, s:4, d:l=>`монстри починають життя з рівня ${1+l*2}`},
  pal:  {n:'Вірні слуги',     g:2, max:3, c:15, s:15, d:l=>`за вами йдуть монстри з минулої команди: ${l}. Місце в казармі для них уже є`},
  gold: {n:'Схований скарб',  g:2, max:50, c:3, s:2, d:l=>`+${l*300} золота на початку життя`},
  loot: {n:'Жадібність',      g:2, max:200, c:4, s:2, d:l=>`+${l*10}% золота з бою`},
  xp:   {n:'Швидке навчання', g:2, max:200, c:4, s:2, d:l=>`+${l*10}% досвіду`},
  rar:  {n:'Чуття на рідкісне', g:2, max:10, c:6, s:4, d:l=>`рідкісна зброя трапляється на ${l*8}% частіше`},
  lab:  {n:'Записи алхіміка', g:2, max:20, c:10, s:6, d:l=>`дослідження йдуть на ${l*5}% швидше`},
  bag:  {n:'Глибока торба',   g:2, max:5, c:3, s:2, d:l=>`+${l*10} місць у торбі`},
  wall: {n:'Старий фундамент', g:2, max:25, c:4, s:3, d:l=>`життя починається з мурами ${l*2}-го рівня`},
  med:  {n:'Таємна карбівня', g:2, max:40, c:8, s:5, d:l=>`+${l*5}% медалей від вартових`},
  stone:{n:'Кам’яний урожай', g:2, max:25, c:20, s:15, d:l=>`+${l}% каменів за переродження`},
  seal: {n:'Збережені печаті', g:2, max:10, c:25, s:20, d:l=>`печатей на початку життя: ${l}`},
  // дальні яруси дерева
  lance:{n:'Слабке місце',    g:0, max:50, c:8, s:3, d:l=>`+${l*2}% шкоди по ворогах у броні й магах`},
  exec: {n:'Без пощади',      g:0, max:25, c:8, s:4, d:l=>`+${l*4}% шкоди по ворогах, у яких менше 30% здоров’я`},
  ammo: {n:'Повні сагайдаки', g:0, max:15, c:6, s:3, d:l=>`+${l*4}% набоїв`},
  long: {n:'Довга лють',      g:0, max:15, c:6, s:4, d:l=>`лють зграї триває на ${fxv(l*.3)} с довше`},
  first:{n:'Перша кров',      g:0, max:25, c:8, s:4, d:l=>`+${l*4}% шкоди по ворогах, яких ще не поранено`},
  mercy:{n:'Бий лежачого',    g:0, max:25, c:8, s:4, d:l=>`+${l*3}% шкоди по сповільнених і приголомшених`},
  lead: {n:'Слово ватага',    g:0, max:25, c:12, s:6, d:l=>`+${l*4}% шкоди героя, який веде зграю`},
  twin: {n:'Рука минулого',   g:0, max:15, c:15, s:10, d:l=>`${l}% шанс, що герой одразу вдарить ще раз`},
  rico: {n:'Живий метал',     g:0, max:10, c:12, s:8, d:l=>`+${l*2}% шансу, що постріл відскочить до ще одного ворога`},
  blast:{n:'Ланцюг смертей',  g:0, max:20, c:15, s:8, d:l=>`${l}% шанс, що вбитий ворог вибухне й забере в сусідів 12% свого здоров’я`},
  block:{n:'Міцні засуви',    g:1, max:15, c:6, s:4, d:l=>`${l}% шанс, що брама відіб’є удар повністю`},
  mud:  {n:'Багно під мурами', g:1, max:20, c:5, s:3, d:l=>`вороги йдуть на ${l}% повільніше`},
  mend: {n:'Свої каменярі',   g:1, max:20, c:3, s:2, d:l=>`ремонт брами на ${l*4}% дешевший`},
  arrow:{n:'Дах від стріл',   g:1, max:20, c:5, s:3, d:l=>`стріли й чари б’ють браму на ${l*2}% слабше`},
  last: {n:'Останній рубіж',  g:1, max:20, c:8, s:4, d:l=>`коли в брами менше 30% міцності, вона отримує на ${l*2}% менше шкоди`},
  kneel:{n:'На коліна',       g:1, max:20, c:8, s:4, d:l=>`великі вороги й ватажки б’ють браму на ${l*2}% слабше`},
  tired:{n:'Важкі руки',      g:1, max:15, c:8, s:4, d:l=>`вороги б’ють на ${l*2}% рідше`},
  regen:{n:'Живий камінь',    g:1, max:25, c:8, s:5, d:l=>`брама щосекунди загоює ${fxv(l*.02)}% міцності`},
  fort: {n:'Глибокі підвалини', g:1, max:40, c:6, s:3, d:l=>`мури дають на ${l*5}% більше міцності`},
  wrath:{n:'Гнів каменю',     g:1, max:20, c:10, s:5, d:l=>`лють зграї росте на ${l*3}% швидше`},
  thorn:{n:'Помста брами',    g:1, max:10, c:15, s:10, d:l=>`хто б’є браму зблизька, втрачає ${fxv(l*.5)}% свого здоров’я, великі вдесятеро менше`},
  dusk: {n:'Пізні сутінки',   g:1, max:10, c:12, s:8, d:l=>`вороги лютішають на ${l*3} с пізніше`},
  feast:{n:'Данина кров’ю',   g:1, max:20, c:12, s:6, d:l=>`смерть великого ворога загоює браму на ${fxv(l*.5)}%`},
  drop: {n:'Щедра здобич',    g:2, max:50, c:4, s:2, d:l=>`зброя випадає на ${l*4}% частіше`},
  stall:{n:'Жвавий торг',     g:2, max:3, c:20, s:20, d:l=>`товарів у крамниці більше на ${l}`},
  temper:{n:'Пам’ять ковадла', g:2, max:20, c:5, s:3, d:l=>`гартування на ${l*2}% дешевше`},
  born: {n:'Вроджений хист',  g:2, max:20, c:10, s:6, d:l=>`нові герої приходять із зайвими очками перків: ${l}`},
  sell: {n:'Добра ціна',      g:2, max:40, c:4, s:2, d:l=>`зброя продається на ${l*5}% дорожче`},
  cost: {n:'Будівельна грамота', g:2, max:20, c:8, s:4, d:l=>`споруди на ${fxv(l*1.5)}% дешевші`},
  hire: {n:'Гучна слава',     g:2, max:20, c:6, s:4, d:l=>`наймати героїв на ${l*3}% дешевше`},
  pay:  {n:'Вірність',        g:2, max:25, c:5, s:3, d:l=>`платня героям менша на ${l*3}%`}
};
const RE_G = [['Бій', '#d2553f'], ['Брама', '#7fa9b0'], ['Нове життя', '#d2a04a']];
// дерево: вузол → той, що його відкриває; корені гілок (dmg, hp, gold) відкриті завжди
const RE_UP = {crit:'dmg', rate:'dmg', spec:'dmg', boss:'crit', critd:'crit', rl:'rate', rage:'rate', cd:'spec', dot:'spec', arm:'hp', spike:'hp', heal:'hp', shield:'arm', weak:'spike', rep:'heal', loot:'gold', wall:'gold', lv:'gold', rar:'loot', stone:'loot', bag:'wall', lab:'wall', xp:'lv', pal:'lv', med:'rar', seal:'pal',
  lance:'boss', exec:'critd', ammo:'rl', long:'rage', first:'cd', mercy:'dot', lead:'lance', twin:'ammo', rico:'long', blast:'mercy',
  block:'arm', mud:'spike', mend:'heal', arrow:'shield', last:'block', kneel:'weak', tired:'mud', regen:'rep', fort:'mend', wrath:'last', thorn:'kneel', dusk:'tired', feast:'regen',
  drop:'stone', stall:'bag', temper:'lab', born:'xp', sell:'drop', cost:'stall', hire:'temper', pay:'born'};
const reLock = k => !re(k) && RE_UP[k] && !re(RE_UP[k]) ? RE_UP[k] : ''; // куплене раніше лишається відкритим

const DFQ = [[2, 'Важка'], [3, 'Божевільна'], [4, 'Кінець'], [5, 'Бог'], [6, 'Пекло I'], [10, 'Пекло V'], [15, 'Пекло X'], [20, 'Пекло XV']];
const ordeal = (id, n, d, f, need, st) => ({id, n, d, f, need, st});
const QUESTS = [
  ...[[50, 5], [100, 15], [150, 20], [200, 30], [300, 50], [500, 100], [750, 160], [1000, 250], [1500, 400], [2000, 600], [3000, 1000]].map(([d, s]) => ordeal('t' + d, `Життя на ${d} днів`, `Прожити ${d} днів за одне життя`, r => r.top, d, s)),
  ...[[300, 20], [1000, 60], [3000, 150], [10000, 400], [30000, 1000]].map(([d, s]) => ordeal('a' + d, `Разом ${d} днів`, `Прожити ${d} днів за всі життя разом`, r => r.days, d, s)),
  ...[[50, 15], [200, 50], [1000, 200], [4000, 600]].map(([d, s]) => ordeal('b' + d, `Зламані корони: ${d}`, `Здолати ${d} ватажків за всі життя`, r => r.boss, d, s)),
  ...[[4, 10], [20, 50], [60, 150], [120, 400], [300, 1000]].map(([d, s]) => ordeal('g' + d, `Реліквії: ${d}`, `Уперше здолати вартових: ${d}`, r => Object.keys(r.gd).length, d, s)),
  ...[[1, 10], [5, 40], [15, 120], [40, 300]].map(([d, s]) => ordeal('r' + d, `Крізь смерть: ${d}`, `Переродитися: ${d}`, r => r.n, d, s)),
  ...DFQ.map(([i, n], q) => ordeal('d' + i, `Підкорення: ${n}`, `Прожити 1000 днів на складності «${n}»`, r => r.best[i] || 0, 1000, 300 * (q + 1)))
];

const newRe = () => ({n: 0, st: 0, up: {}, q: {}, days: 0, top: 0, hard: 0, boss: 0, md: 0, best: {}, gd: {}, df: 1, isk: 0, au: {}}); // md — медалі, best — рекорд на кожній складності, gd — уже здолані вартові
function fixRe(g) { // старі збереження: зараховуємо вже прожите
  const o = g.re && typeof g.re === 'object' ? g.re : {days: g.day - 1, top: Math.max(g.stats.best, g.day - 1), hard: g.stats.hard, boss: g.stats.boss}, r = newRe();
  g.stats.best = Math.max(g.stats.best, +o.top || 0);
  if (o.au && typeof o.au === 'object') for (const k in AUTO) if (o.au[k]) r.au[k] = 1;
  for (const k of ['n', 'st', 'days', 'top', 'hard', 'boss', 'md', 'isk']) r[k] = Math.max(0, Math.floor(+o[k] || 0));
  for (const k in RE) if (o.up && +o.up[k] > 0) r.up[k] = Math.min(RE[k].max, Math.floor(+o.up[k]));
  for (const q of QUESTS) if (o.q && o.q[q.id]) r.q[q.id] = 1;
  if (o.best) for (const k in o.best) r.best[k] = Math.max(0, +o.best[k] || 0); else r.best[1] = r.top;
  if (o.gd) for (const k in o.gd) r.gd[k] = 1;
  r.df = DF[o.df] ? +o.df : 1; g.re = r;
}
const re = k => G.re.up[k] || 0;
const reCost = (k, l = re(k)) => k === 'dmg' && l > 60 ? Math.round(153 * 1.025 ** (l - 60)) : RE[k].c + RE[k].s * l + Math.floor(l ** 2 / 40); // шкода росте степенево, тож і ціна її після 60-го рівня теж
const reBase = d => { const n = Math.floor(Math.min(d, 3000) / 10) - 10; return n < 0 ? 0 : LONG.st0 + 8 * n + .12 * n * (n + 1); }; // кожні 10 днів дають більше за попередні
const reGain = (d = G.day) => Math.round(reBase(d) * df().st * (1 + re('stone') * .01));
const reBoost = st => { const l0 = re('dmg'); let l = l0, s = G.re.st + st, c; while (l < RE.dmg.max && (c = reCost('dmg', l)) <= s) { s -= c; l++; } return Math.round((1.04 ** (l - l0) - 1) * 100); }; // на скільки % виросте шкода, якщо вкласти все в «Пам’ять клинків»
const canRe = () => G.day >= RE_DAY;
const questOk = q => !G.re.q[q.id] && q.f(G.re) >= q.need;
const bagMax = () => 60 + (re('bag') + dun('store')) * 10;

function rebirth(gain = reGain(), lead = G.units[0].k) {
  const isk = sparkGain();
  const r = G.re, opt = G.opt, nid = G.nid, S = G.stats, ach = G.ach, av = G.av, jew = [...G.jew, ...G.units.flatMap(u => [u.nk, u.rg]).filter(Boolean)], old = [...team(), ...G.units].map(u => u.k).filter((k, i, a) => a.indexOf(k) === i && k !== lead);
  newGame(lead); G.nid += nid; G.units.forEach(u => { u.w.id += nid; }); G.re = r; G.opt = opt; G.jew = jew; G.stats = S; S.led[lead] = 1; G.ach = ach; G.av = av; G.df = dfOpen(r.df) ? r.df : 1; r.n++; r.st += gain; r.isk += isk;
  startLife(old); return gain;
}
function startLife(old = []) { // підсилення, що діють лише на старті життя
  const lv = 1 + re('lv') * 2, pals = old.slice(0, re('pal'));
  G.gold += re('gold') * 300; G.seal += re('seal'); if (re('wall')) G.dun.wall = re('wall') * 2;
  G.units.forEach(u => { u.lv = lv; u.bs = re('born'); u.sp = lv - 1 + u.bs; });
  if (pals.length) G.dun.slot = pals.length;
  for (const k of pals) { const u = mkUnit(k, lv, mkItem(1, 0, SOLO[k])); u.w.nw = 0; G.units.push(u); }
  G.hp = maxHp();
}
