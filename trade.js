// Прикраси й крамниця.

// v — відсоток звичайної прикраси; s — гніздо: nk намисто, rg перстень; all — діє на всю зграю, доки власник у команді
const JEW = {
  fang: {n:'Намисто з ікол',    s:'nk', v:5,   c:['#efe6cd', '#b3a37f'], d:'шкоди'},
  owl:  {n:'Око сови',          s:'nk', v:2.5, c:['#ffd66b', '#b9781f'], d:'шансу криту'},
  heart:{n:'Серце чаклуна',     s:'nk', v:10,  c:['#e0584a', '#7d1d1d'], d:'сили вміння'},
  hour: {n:'Пісковий годинник', s:'nk', v:4,   c:['#8fd8cc', '#2f7f78'], d:'швидкості перезарядки вміння'},
  wind: {n:'Перстень вітру',    s:'rg', v:4,   c:['#b8ecff', '#4a9cc4'], d:'темпу атаки'},
  blood:{n:'Кривавий перстень', s:'rg', v:12,  c:['#ff6a5a', '#8d1a1f'], d:'шкоди криту'},
  crown:{n:'Перстень царевбивці', s:'rg', v:7, c:['#d49bff', '#6b2fa0'], d:'шкоди по великих ворогах і ватажках'},
  guard:{n:'Перстень варти',    s:'rg', v:4,   c:['#a9b8bb', '#566a70'], d:'міцності брами', all:1},
  coin: {n:'Перстень жадоби',   s:'rg', v:5,   c:['#ffe08a', '#c08a2a'], d:'золота з бою', all:1},
  sage: {n:'Перстень мудреця',  s:'rg', v:5,   c:['#9be08a', '#3d8a3a'], d:'досвіду', all:1}
};
const SLOTS = {nk: 'намисто', rg: 'перстень'}, JMAX = 40, JENH = 20, SOFT = ['owl', 'wind', 'hour'];
const jPow = i => (4 + i.g / 100) * (1 + .15 * (i.df - 1)); // міць реліквії: від дня й складності вартового

const mkJewel = (l, r, j) => ({id: G.nid++, j: j || pick(Object.keys(JEW)), l: Math.max(1, l), r, e: 0, nw: 1});
const jVal = (i, k = i.j) => JEW[k].v * (i.g ? jPow(i) ** (SOFT.includes(k) ? .6 : 1) * (k === i.j ? 1 : .6) : 1 + i.r * .8) * (1 + i.e * .12);
const jHas = (i, k) => i.j === k || i.g && i.ex.includes(k);
const jTxt = (i, k = i.j) => `+${jVal(i, k).toFixed(1).replace('.0', '').replace('.', ',')}% ${JEW[k].d}`;
const jOn = (u, k) => ['nk', 'rg'].reduce((s, q) => s + (u[q] && jHas(u[q], k) ? jVal(u[q], k) : 0), 0) / 100;
const jAll = k => G.units.reduce((s, u) => s + (u.on ? jOn(u, k) : 0), 0);
const jBase = i => 14 * 1.1 ** tm(i.l) * (1 + i.r);
const jBag = () => G.jew.filter(i => !i.g).length; // реліквії місця не займають
const jSell = i => Math.round(jBase(i) * (1 + i.e * .3));
const jEnh = i => 1 + i.e; // медалей

function wear(u, i) { // те, що було в гнізді, повертається до скриньки
  const s = JEW[i.j].s, o = G.units.find(x => x[s] === i), was = u[s];
  if (o === u) return;
  if (o) { if (was) o[s] = was; else delete o[s]; } else { G.jew.splice(G.jew.indexOf(i), 1); if (was) G.jew.push(was); }
  u[s] = i; i.nw = 0;
}
function takeOff(u, s) { G.jew.push(u[s]); delete u[s]; }
const JW = {fang: 1, wind: 1, owl: .9, crown: .9, blood: .7, heart: .6, hour: .6, guard: .5, sage: .4, coin: .4}, jScore = i => jVal(i) / JEW[i.j].v * JW[i.j] * (1 + (i.g ? i.ex.length * .4 : 0));
function autoWear() { // порожні гнізда й те, що відчутно сильніше
  let n = 0;
  for (const u of team()) for (const s in SLOTS) {
    const c = G.jew.filter(i => JEW[i.j].s === s && (!u[s] || jScore(i) > jScore(u[s]) * 1.25)).sort((a, b) => jScore(b) - jScore(a))[0];
    if (c) { wear(u, c); n++; }
  }
  return n;
}

// ---------- крамниця: 6 товарів, новий завіз щодня; замкнене (keep) лишається, доки не куплять ----------
const KEEP = 6;
function stock(n) {
  const it = [], old = G.shop ? G.shop.it.filter(i => i.keep) : [];
  for (let i = 0; i < (key('gold', 0) ? 9 : 6) + re('stall'); i++) it.push(mkItem(G.day + pick([0, 1, 1, 2]), rollR(1.5)));
  it.forEach(i => i.nw = 0); it.unshift(...old);
  G.shop = {d: G.day, n, it, seen: n ? 1 : 0};
}
function shop() { if (!G.shop || G.shop.d !== G.day) stock(0); return G.shop; }
const price = i => i.j ? Math.round(jBase(i) * 5 * (1 + i.r * .6)) : Math.round(sellPrice(i) / (1 + aura('trophy') * .12) / (1 + re('sell') * .05) * 5 * (1 + i.r * .6));
const rerollCost = () => Math.round(40 * goldK(G.day) * 2 ** shop().n);
function keepItem(i) { if (!i.keep && shop().it.filter(x => x.keep).length >= KEEP) return false; i.keep = i.keep ? 0 : 1; return true; }
const roomFor = i => i.j ? jBag() < JMAX : G.inv.length < bagMax();
function buyItem(i) {
  const p = price(i); if (G.gold < p || !roomFor(i)) return false;
  G.gold -= p; G.shop.it.splice(G.shop.it.indexOf(i), 1); delete i.keep; G.stats.buy++; i.nw = 1; (i.j ? G.jew : G.inv).push(i); return true;
}
const bestFor = w => team().filter(u => canUse(u, w)).map(u => [u, stat(u, w).dps / stat(u).dps - 1]).sort((a, b) => b[1] - a[1])[0]; // кому зброя дасть найбільше

const okJewel = i => i && JEW[i.j] && RAR[i.r] && i.l >= 1 && i.e >= 0 && (!i.g || Array.isArray(i.ex) && i.ex.every(k => JEW[k]) && DF[i.df] && i.g > 0);
function fixTrade(g) {
  g.jew = Array.isArray(g.jew) ? g.jew.filter(okJewel) : [];
  for (const u of g.units) for (const s in SLOTS) if (u[s] && !(okJewel(u[s]) && JEW[u[s].j].s === s)) delete u[s];
  if (!(g.shop && Array.isArray(g.shop.it) && g.shop.it.every(i => i.j ? okJewel(i) : WEAP[i.t] && RAR[i.r] && Array.isArray(i.mods) && i.mods.every(m => MODS[m[0]])))) g.shop = null;
  if (g.shop) g.shop.it = g.shop.it.filter(i => !i.j); // прикрас у крамниці більше немає
}
