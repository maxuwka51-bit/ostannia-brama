// Рушій: стан гри, формули, симуляція бою. Нічого не малює.

const W = 480, H = 270, GATE = 92, TOP = 58, BOT = 250;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Головні важелі балансу: hp* — здоров'я ворогів, dmg* — їхня шкода, gold* — золото, xp* — досвід на рівень
const BAL = {hp0: 37, hpG: 1.265, dmgG: 1.075, goldG: 1.1, xp0: 14, xpG: 13, item: 1.105, lv: .04, speed: 1.3, late: 1.045, lateFrom: 22}; // late — додатковий ріст ворогів після дня lateFrom

let G, B = null; // G — збереження, B — поточний бій
const fx = {sound(){}, shake(){}}; // підключає view.js

function mkItem(l, r, t) {
  l = Math.max(1, l);
  const mods = [], keys = Object.keys(MODS);
  for (let i = 0; i < r; i++) {
    const k = keys.splice(Math.random() * keys.length | 0, 1)[0];
    mods.push([k, Math.round(rnd(MODS[k].a, MODS[k].b) * (1 + r * .1))]);
  }
  return {id: G ? G.nid++ : 0, t: t || lootType(), l, r, e: 0, mods, nw: 1};
}
function lootType() { // здобич завжди підходить комусь із найнятих
  const u = G && G.units.length ? pick(G.units) : null;
  return u && SOLO[u.k] || pick(Object.keys(WEAP).filter(k => !WEAP[k].only));
}
const canUse = (u, w) => WEAP[w.t].only ? WEAP[w.t].only === u.k : !SOLO[u.k];
const newHire = k => mkUnit(k, hireLv(), mkItem(Math.max(1, G.day - 1), 0, SOLO[k] || pick(Object.keys(WEAP).filter(t => !WEAP[t].only))));
function mkUnit(k, lv, w) { const bs = re('born'); return {k, lv, xp: 0, sp: lv - 1 + bs, bs, sk: {}, on: true, w}; }
// збереження зі старими навичками: повертаємо всі очки
function migrate(g) {
  const old = !(g.pv >= 2);
  if (old) g.units.forEach(u => { u.sk = {}; u.sp = u.lv - 1; delete u.ch; });
  g.units.forEach(u => { if (u.sk.strug) { u.sk.tavro = u.sk.strug; delete u.sk.strug; } }); // «Боротьбу до кінця» замінила мітка (tavro), очки перейшли
  g.units.forEach(u => { if (SOLO[u.k]) u.w.t = SOLO[u.k]; }); // зброя знахарки стає отруйною, рівень і рідкість ті самі
  fixRe(g); fixTrade(g); fixLong(g); fixAch(g); { const q = G; G = g; auFix(); G = q; } g.pv = 3; return old;
}

const SEASON = 3, SEASON_AT = '2026-12-26T21:33:01Z'; // SEASON_AT — початок сезону, старіші рядки «Лідерів» не показуємо; сезон гри: більше число скидає поступ усіх гравців, старі збереження й коди перестають діяти
function newGame(lead = 'gob') { // lead — герой, якого гравець обрав першим
  G = {v: 1, se: SEASON, pv: 3, nid: 1, day: 1, gold: 80, hp: 100, units: [], inv: [], jew: [], shop: null, dun: {}, ach: {}, av: {}, df: 1, seal: 0, lab: newLab(), stats: newStats(),
    opt: {vs: 70, vm: 70, speed: 1, auto: false, sell: 0}, seen: 0, re: newRe()};
  G.units.push(mkUnit(lead, 1, mkItem(1, 0, SOLO[lead] || 'bow'))); G.stats.led[lead] = 1;
  G.units.forEach(u => u.w.nw = 0);
}

// ---------- формули ----------
const dun = k => G.dun[k] || 0;
const maxHp = () => Math.round((100 + dun('wall') * 20 * (1 + re('fort') * .05)) * (1 + aura('bulwark') * .06) * (1 + re('hp') * .08) * (1 + jAll('guard')) * (1 + lpAll('hp')) * (1 + lab('hp')) * (has('garg') ? 1.2 : 1));
const aura = k => G.units.reduce((s, u) => s + (u.on && u.sk[k] || 0), 0); // перк діє, доки власник у команді
const slots = () => 2 + dun('slot');
const team = () => G.units.filter(u => u.on);
const has = k => G.units.some(u => u.k === k && u.on); // чи діє підтримка героя
const hireCost = () => Math.round((HIRE[G.units.length] || HIRE[HIRE.length - 1]) * (1 - re('hire') * .03));
const hasSyn = i => SYN[i].u.every(k => G.units.some(u => u.k === k && u.on));
const dunCost = (k, n = 1) => { let s = 0; for (let i = 0; i < n; i++) s += Math.round(DUN[k].c * DUN[k].k ** (dun(k) + i) * (1 - aura('mason') * .04) * (1 - lab('cost')) * (1 - re('cost') * .015)); return s; };
const payK = () => Math.sqrt(goldK(G.day)); // скарбниця й статуї ростуть разом із цінами
const xpNeed = l => Math.round(BAL.xp0 + l * BAL.xpG + l * l * .04);
const itemPow = w => 6 * BAL.item ** (tm(w.l) - 1) * RAR[w.r].m * (1 + w.e * .09);
const itemDmg = w => itemPow(w) * WEAP[w.t].d;
const mod = (w, k) => w.mods.reduce((s, m) => s + (m[0] === k ? m[1] : 0), 0) / 100;
const sellPrice = w => Math.round(9 * 1.11 ** tm(w.l) * (1 + w.r * .8) * (1 + w.e * .3) * (1 + aura('trophy') * .12) * (1 + re('sell') * .05));
const enhCost = w => Math.round(26 * 1.12 ** tm(w.l) * (1 + w.e) ** 1.35 * (1 - aura('smith') * .06) * (1 - re('temper') * .02));
const payTotal = () => Math.round(team().reduce((s, u, i) => s + PAY[i] * (1 + u.lv * .05), 0) * (1 - aura('thrift') * .09) * (1 - re('pay') * .03));
const hireLv = () => Math.max(1, G.units[0].lv - 1);
const repairCost = () => Math.ceil((maxHp() - G.hp) * (.6 + G.day * .1) * (1 - re('mend') * .04));

function repairGate() { // лагодимо, на скільки вистачить золота; повертає витрачене
  const c = repairCost(), p = Math.min(c, G.gold); if (c < 1 || p < 1) return 0;
  G.hp += (maxHp() - G.hp) * p / c; G.gold -= p; return p;
}
const pwOf = u => { const [a, b] = UNITS[u.k].pw; return a + (b - a) * clamp((u.lv - 10) / 50, 0, 1); };
function stat(u, w = u.w) {
  const T = WEAP[w.t], s = u.sk, S = k => s[k] || 0, fav = FAV[u.k].includes(w.t);
  const o = {
    dmg: itemPow(w) * T.d * (1 + u.lv * BAL.lv) * (1 + S('power') * .08 + (fav ? S('master') * .08 : 0) + mod(w, 'dmg') + aura('warm') * .03) * (1 + S('toxic') * .15 + S('mono') * .2 + S('heat') * .18 + S('beast') * .18 - S('hunger') * .05 - S('thin') * .07) * 1.04 ** re('dmg') * (1 + dun('drill') * .04) * (1 + jOn(u, 'fang')) * (1 + lp(u, 'dmg')) * (1 + lab('dmg')) * (key('war', 3) ? 2 : 1) * (1 + awLv(u) * AWD) * pwOf(u) * (has('ghost') ? 1.15 : 1) * (u.k === G.units[0].k ? 1 + re('lead') * .04 : 1),
    rate: T.rate * (1 + S('haste') * .07 + mod(w, 'rate') + aura('drill') * .03 + S('reckless') * .13 + S('surge') * .15 - S('mono') * .06) * (1 + re('rate') * .03) * (1 + jOn(u, 'wind')) * (1 + lp(u, 'rate') + lab('rate')),
    crit: .05 + S('crit') * .04 + aura('pack') * .02 + S('hunger') * .07 - S('surge') * .04 + mod(w, 'crit') + (u.k === 'bat' ? .12 : 0) + (hasSyn(2) ? .08 : 0) + re('crit') * .02 + jOn(u, 'owl') + lab('crit'),
    critd: 1.8 + S('critd') * .25 + aura('weak') * .1 + re('critd') * .1 + jOn(u, 'blood') + lp(u, 'critd') + lab('critd'),
    ammo: Math.max(2, Math.round(T.ammo * (1 + S('rel') * .08 + mod(w, 'ammo') + re('ammo') * .04 - S('reckless') * .09))),
    rl: T.rl * (1 - S('rel') * .1) * (1 + S('heat') * .12) * (1 - re('rl') * .03), multi: S('twin') * .12,
    pierce: (T.pierce || 0) + S('thin'), splash: (T.splash || 0) || (u.k === 'garg' ? 18 : 0),
    arm: T.arm * (1 + aura('pick') * .08), mag: T.mag, sp: T.sp,
    spec: (1 + S('spec') * .2 + mod(w, 'spec') + jOn(u, 'heart') + lp(u, 'spec') + lab('spec') + re('spec') * .05) * (key('mag', 3) ? 2 : 1), big: jOn(u, 'crown') + lp(u, 'big') + lab('big'), dot: 1 + lp(u, 'dot') + lab('dot') + re('dot') * .06,
    cd: UNITS[u.k].cd * (1 - S('cd') * .07) * (1 + S('toxic') * .07) * (1 - aura('echo') * .03) * (hasSyn(4) ? .85 : 1) / (1 + jOn(u, 'hour') + lab('cd') + re('cd') * .02),
    gold: mod(w, 'gold'), rico: S('rico') * .08 + aura('mirror') * .04 + re('rico') * .02, save: S('save') * .06 + aura('sticky') * .04
  };
  o.critd += Math.max(0, o.crit - .9) * 2; o.crit = clamp(o.crit, 0, .9); // зайвий шанс криту стає його силою
  const cyc = o.ammo / (1 - o.save) / o.rate;
  o.dps = o.dmg * o.rate * cyc / (cyc + o.rl) * (1 + o.crit * (o.critd - 1)) * (1 + o.multi) * (1 + o.rico * .4) * (1 + Math.min(o.pierce, 3) * .15) * (T.fan ? (T.fan + S('fan') * .6) * .75 : 1) * (T.duo ? 1.4 : T.lash ? 1.5 : T.splash ? 1.5 : T.puddle ? 1.4 : 1) * (T.huge ? 2.3 * (1 + S('giant') * .12) : 1);
  return o;
}

function rollItem(minR = 0, bonus = 0) { return mkItem(G.day + pick([-1, 0, 0, 1]), Math.max(rollR(bonus), minR, key('gold', 1) ? 1 : 0)); }
function rollR(bonus = 0) {
  const k = 1 + dun('forge') * .08 + aura('omni') * .07 + re('rar') * .08 + lab('rar') + bonus + Math.max(0, G.df - 1) * .3;
  let r = 0; const x = Math.random();
  if (x < .004 * k) r = 4; else if (x < .03 * k) r = 3; else if (x < .12 * k) r = 2; else if (x < .38 * k) r = 1;
  return r;
}

function autoEquip() {
  let n = 0;
  for (let pass = 0; pass < 3; pass++) for (const u of [...team()].sort((a, b) => b.lv - a.lv)) {
    let best = null, bd = stat(u).dps * 1.001;
    for (const it of G.inv) if (canUse(u, it)) { const d = stat(u, it).dps; if (d > bd) { bd = d; best = it; } }
    if (best) { equip(u, best); n++; }
  }
  return n + autoWear();
}
function equip(u, it) {
  if (!canUse(u, it)) return;
  G.inv.splice(G.inv.indexOf(it), 1, u.w);
  it.nw = u.w.nw = 0; u.w = it;
}
const ownPts = u => Object.keys(PERKS[u.k]).reduce((s, k) => s + (u.sk[k] || 0), 0);
function lockOf(u, k) { // чому перк ще закритий; '' — відкритий
  const t = SKILLS[k].t || 1;
  if (t === 2 && u.lv < 6) return 'з 6-го рівня';
  if (t === 3 && (u.lv < 15 || ownPts(u) < 8)) return '15-й рівень і 8 очок у власних перках';
  return '';
}
const canLearn = (u, k) => u.sp > 0 && (u.sk[k] || 0) < SKILLS[k].max && !lockOf(u, k) && (!SKILLS[k].u || SKILLS[k].u === u.k);
function learn(u, k, n = 1) { if (!canLearn(u, k)) return false; n = Math.min(n, u.sp, SKILLS[k].max - (u.sk[k] || 0)); u.sk[k] = (u.sk[k] || 0) + n; u.sp -= n; G.stats.perk += n; return true; }
function autoLearn(u) { // пробудження, далі власні й загальні перки навпереміну
  const sh = k => SKILLS[k].max <= 20, own = Object.keys(PERKS[u.k]).filter(sh), com = Object.keys(SKILLS).filter(k => !SKILLS[k].u && sh(k)); let n = 0;
  while (u.sp > 0) {
    const cap = own.find(k => SKILLS[k].t === 3 && canLearn(u, k)), a = own.filter(k => canLearn(u, k)), b = com.filter(k => canLearn(u, k));
    const k = cap || pick(a.length && (n % 2 || !b.length) ? a : b.length ? b : [null]); if (!k) break; learn(u, k); n++;
  }
  for (const lg = Object.keys(SKILLS).filter(k => !sh(k) && (!SKILLS[k].u || SKILLS[k].u === u.k)); u.sp > 0;) { // короткі скінчилися: решта в довгі, більше — у шкоду
    const a = lg.filter(k => canLearn(u, k)); if (!a.length) break; const q = u.sp;
    for (const k of a) { const c = Math.max(1, Math.floor(q * (LONGP[k][0] === 'dmg' ? .25 : .5 / a.length))); learn(u, k, c); n += c; }
  }
  return n;
}
const respecCost = u => 40 * u.lv;
function respec(u) { u.sk = {}; u.sp = u.lv - 1 + (u.bs || 0); }

// ---------- бій ----------
const POS = [[58, 108], [58, 196], [30, 82], [30, 128], [30, 176], [30, 224]];

function startBattle() {
  const D = df();
  B = {day: G.day, hard: G.df > 1, den: 34 / waveSize(G.day), cc: tough(G.day), md: 0, seal: 0, t: 0, wave: 0, waves: Math.min(4 + (G.day / 5 | 0), 8), queue: [], foes: [], shots: [], eshots: [], parts: [], nums: [], zones: [], bolts: [], later: [],
    wf: wxOf(G.day), booms: [], bones: [], covT: 0, zapT: 5, rage: 0, raging: 0, rages: 0, gold: 0, xp: 0, loot: [], kills: 0, hurt: 0, over: null, next: 1.2, banner: 2.4, aim: null, trapT: 0,
    hpk: foeHp(G.day) * D.hp, dk: foeDmg(G.day) * D.dmg, gk: goldK(G.day) * (1 + Math.max(0, G.df - 1) * .2) * (wxOf(G.day).gold || 1),
    us: team().slice(0, slots()).map((u, i, a) => [u, u.k === 'guts' ? [60, 153] : POS[a.slice(0, i).filter(q => q.k !== 'guts').length]]).map(([u, p]) => { u = effU(u); const s = stat(u); return {u, s, x: p[0], y: p[1], zerk: 0, away: 0, ammo: s.ammo, cool: rnd(0, .4), rl: 0, cd: key('mag', 0) ? 0 : s.cd * .5, done: 0, kick: 0}; })};
  G.hp = Math.min(G.hp, maxHp()); B.note = `${B.wf.n}: ${B.wf.d}`; B.noteT = 6;
}

const k0 = q => !q.big && FOES[q.k].from === B.day && B.day > 1;
function spawnWave() {
  B.wave++;
  const d = B.day, last = B.wave === B.waves, n = Math.min(Math.round(waveSize(d)), Math.round((4 + d * .55 + B.wave * 1.1) * (d === 1 ? .65 : 1))), gd = guardAt(d); // перший день герой стоїть сам
  const pool = Object.entries(FOES).filter(([, f]) => !f.boss && d >= f.from); // ватажки приходять лише окремо, наприкінці
  const lead = waveLead(d, B.wave), wt = ([k, f]) => k === lead ? f.w * 3 + 4 : f.w, tot = pool.reduce((s, q) => s + wt(q), 0);
  for (let i = 0; i < n; i++) {
    let x = Math.random() * tot, k;
    for (const q of pool) { k = q[0]; if ((x -= wt(q)) < 0) break; }
    B.queue.push({t: i * Math.max(.18 * B.den, .8 - d * .02) + rnd(0, .3), k});
  }
  if (last) {
    if (d % 5 === 0) { B.queue.push({t: 1.5, k: bossOf(d), gd}); B.bossDay = 1; }
    else B.queue.push({t: 2, k: pick(pool)[0], big: 1});
  }
  B.sus = B.susM = maxHp() * (.03 * aura('susan') + (key('wall', 0) ? .1 : 0) + re('shield') * .01); B.next = 15; fx.sound('horn');
}

const bossOf = d => guardAt(d) ? GUARDS[guardIx(d)].b : ['chief', 'pala', 'archm'][(d / 5 - 1) % 3];
function addFoe(k, o = {}) {
  const f = FOES[k], big = o.big || f.boss;
  const hp = B.hpk * f.hp * (f.boss ? 1 : mixK(B.day)) * (o.big ? 5.5 : 1) * (f.boss ? (GHP[o.gd || 0] || 1) * (o.gd ? wallK(G.day) : 1) * (key('dark', 3) ? .8 : 1) : big ? 1 : B.den) * rnd(.92, 1.08);
  const e = {id: B.fid = (B.fid || 0) + 1, k, f, big: !!big, x: o.x || W + 14, y: o.y || rnd(TOP + (big ? 16 : 4), BOT - 6), hp, max: hp,
    sp: f.sp * BAL.speed * (B.wf.sp || 1) * (o.big ? .7 : 1) * (key('dark', 0) ? .88 : 1) * (1 - re('mud') * .01) * rnd(.88, 1.12), dmg: f.dmg * B.dk * (B.wf.dmg || 1) * (o.big ? 2.2 : big ? 1 + (o.gd || 0) * .25 : B.den) * (big ? 1 - re('kneel') * .02 : 1) * (1 - lab('weak')) * (1 - re('weak') * .01), gd: o.gd || 0, gk: o.gd ? 'g' + guardIx(G.day) : '', stop: f.range ? GATE + f.range * rnd(.75, 1.05) : GATE + rnd(4, 14) + (big ? 8 : 0),
    atk: rnd(.3, 1), hit: 0, slow: 0, stun: 0, mark: 0, crack: 0, dots: {}, an: rnd(0, 2), ab: 4, sh: 0, r: big ? 15 : 8};
  if (e.gd) { B.gt = GUARDS[guardIx(G.day)].t; e.ga = 5; }
  B.foes.push(e); return e;
}

const foeC = e => e.y - (e.big ? 16 : 8);

function hurtFoe(e, d, b, o = {}) {
  if (e.dead) return;
  let crit = false;
  if (b && !o.dot) {
    const s = b.s;
    if (e.f.arm) d *= s.arm; if (e.f.mag) d *= s.mag;
    if (Math.random() < s.crit + (B.wf.crit || 0) + (B.raging > 0 ? B.frenzy * .04 : 0)) { d *= s.critd * (key('war', 2) && Math.random() < .15 ? 3 : 1); crit = true; }
  }
  if (b) {
    const k = b.u.sk; if (o.dot) d *= b.s.dot;
    if (key('war', 0) && e.hp >= e.max) d *= 1.5; if (key('war', 1) && e.hp < e.max * .3) d *= 1.6;
    if (e.big) d *= (1 + re('boss') * .1) * (1 + b.s.big);
    if (e.f.arm || e.f.mag) d *= 1 + re('lance') * .02;
    if (e.hp >= e.max) d *= 1 + re('first') * .04; else if (e.hp < e.max * .3) d *= 1 + re('exec') * .04;
    if (e.slow > 0 || e.stun > 0) d *= 1 + re('mercy') * .03;
    if (B.bite && e.slow > 0) d *= 1 + B.bite * .04;
    if (B.bless > 0) d *= 1.25;
    if (k.exec && e.hp < e.max * .4) d *= 1 + k.exec * .15;
    if (k.seal) d *= 1 + Math.min(25, b.kl || 0) * k.seal * .006;
    if (k.slay && e.big) d *= 1 + k.slay * .18;
    if (k.fury && G.hp < maxHp() / 2) d *= 1 + k.fury * .14;
    if (k.fang && !o.dot && Math.random() < k.fang * .015) { d *= 6; crit = true; }
  }
  if (b && B.raging > 0) d *= (1 + RAGE.dmg + lab('rage') + re('rage') * .04) * (1 + (b.u.sk.wrath || 0) * .12);
  if (b && b.u.sk.hate) d *= B.raging > 0 ? 1 + b.u.sk.hate * .25 : 1 - b.u.sk.hate * .04;
  if (e.tav > B.t) d *= 1 + e.tavV;
  if (e.mark > 0) d *= 1 + e.markV;
  if (e.crack > 0) d *= 1.35;
  if (e.stone > 0) d *= 1.5;
  if (e.slow > 0 && B.brittle) d *= 1.25;
  if (e.sh > 0) d *= .25; if (e.cov && b && !o.dot) d *= 1 - COVER;
  if (e.gd && B.gt) { if (B.gt === 'titan' && e.hp > e.max / 2) d *= .7; if (B.gt === 'glass' && Math.random() < 1 / 6) { burst(e.x, foeC(e), 4, ['w', 'c']); return; } }
  if (b && d > G.stats.hit) G.stats.hit = d;
  const real = Math.min(d, e.hp); e.hp -= d; if (b) b.done += real;
  if (!o.dot) { e.hit = .09; if (b) fx.sound(b.u.w.t === 'great' ? 'cut' : 'hit'); }
  if (!o.quiet && B.nums.length < (B.foes.length > 120 ? 30 : 70)) B.nums.push({x: e.x + rnd(-5, 5), y: foeC(e) - 10, v: Math.max(1, Math.round(d)), t: .7, c: crit ? 'y' : o.c || 'w', big: crit || o.hv});
  if (e.gd && !e.mad && e.hp > 0 && e.hp < e.max / 2) { e.mad = 1; e.sh = 3; e.dmg *= 1.5; e.sp *= 1.4; B.note = 'Вартовий лютує'; B.noteT = 2; fx.sound('boss'); }
  if (e.hp <= 0 && e.gd && B.gt === 'void' && !e.back) { e.back = 1; e.hp = e.max * .3; e.sh = 2; B.note = `${guardName(B.day)} повертається`; B.noteT = 2; burst(e.x, foeC(e), 40, ['v', 'p', 'k']); fx.sound('boss'); }
  if (e.hp <= 0) killFoe(e, b);
}

function killFoe(e, b) {
  addRage(e.big ? 5 : RAGE.kill * B.den); e.dead = true; B.kills++; G.stats.kills++; if (b) { b.kl = (b.kl || 0) + 1; G.stats.hk[b.u.k] = (G.stats.hk[b.u.k] || 0) + 1; }
  if (B.gt === 'rise' && !e.big && !e.re && Math.random() < .2 && B.foes.some(q => q.gd && !q.dead)) { const q = addFoe(e.k, {x: Math.min(W, e.x + 24), y: e.y}); q.hp *= .5; q.re = 1; burst(q.x, foeC(q), 6, ['g', 'G', 'w']); }
  if (b && b.u.sk.haunt && B.shots.length < 200) { B.shots.push({b, x: e.x, y: foeC(e), vx: 0, vy: -b.s.sp, d: b.s.dmg * b.u.sk.haunt * .5, p: 0, hit: new Set([e]), k: 'soul', col: 'c', t: 2.5, a: -1.57, rb: 1, free: 1}); burst(e.x, foeC(e), 6, ['c', 'w']); }
  if (e.f.bomb) boomFoe(e); if (!e.big && !e.nog) { B.bones.push({k: e.k, x: e.x, y: e.y}); if (B.bones.length > 14) B.bones.shift(); }
  if (e.nog) { burst(e.x, foeC(e), 7, ['w', 'W', 'g']); fx.sound('die'); return; }
  const g = Math.max(1, Math.round((e.f.boss ? 45 : e.big ? 16 : 2.6 * (e.f.hp * .5 + .5)) * B.gk * (1 + (b ? b.s.gold : 0) + aura('maraud') * .06 + (e.big ? aura('hunt') * .2 : 0)) * (1 + re('loot') * .1) * (1 + jAll('coin')) * (1 + lpAll('gold')) * (1 + lab('gold')) * (key('gold', 2) ? 1.5 : 1) * (e.big ? 1 : B.den)));
  B.gold += g; B.xp += (e.big ? 6 : B.den) * (1 + B.day * .09) * (B.wf.xp || 1);
  if (e.f.boss) { G.stats.boss++; G.re.boss++; if (e.gd) { B.md += medalsAt(B.day); B.seal += sealsAt(B.day); } B.loot.push(rollItem(2, 1), rollItem(1, 1), mkJewel(G.day, Math.max(1, rollR(1)))); fx.shake(6); }
  else if (e.big) { B.loot.push(rollItem(1)); if (Math.random() < .15) B.loot.push(mkJewel(G.day, rollR())); }
  else if (Math.random() < .055 * B.den * (key('gold', 3) ? 2 : 1) * (1 + aura('nose') * .08) * (1 + re('drop') * .04)) B.loot.push(rollItem());
  if (e.big && re('feast')) G.hp = Math.min(maxHp(), G.hp + maxHp() * re('feast') * .005);
  if (!e.big && Math.random() < re('blast') * .01) { burst(e.x, foeC(e), 10, ['o', 'r', 'y']); for (const q of [...B.foes]) if (!q.dead && Math.hypot(q.x - e.x, q.y - e.y) < 36) hurtFoe(q, e.max * .12, null, {c: 'o', quiet: 1}); }
  if (b && b.u.k === 'bat') G.hp = Math.min(maxHp(), G.hp + 1 + maxHp() * .0015 * (b.u.sk.thirst || 0));
  if (e.big && key('mag', 2)) for (const q of B.us) q.cd = Math.max(0, q.cd - 3);
  if (key('dark', 2) && !e.big) { burst(e.x, foeC(e), 6, ['v', 'R', 'o']); for (const q of [...B.foes]) if (!q.dead && Math.hypot(q.x - e.x, q.y - e.y) < 34) hurtFoe(q, e.max * .1, null, {c: 'v', quiet: 1}); }
  // перки, що спрацьовують на смерть ворога
  const near = r => B.foes.filter(q => !q.dead && Math.hypot(q.x - e.x, q.y - e.y) < r);
  const ps = e.dots.psn, bn = e.dots.burn;
  if (ps && ps.b && Math.random() < (ps.b.u.sk.spread || 0) * .18) { near(46).forEach(q => dot(q, 'psn', ps.dps, 3, ps.b)); burst(e.x, foeC(e), 8, ['v', 'p']); }
  if (bn && bn.b && bn.b.u.sk.boom) { near(38).forEach(q => hurtFoe(q, bn.b.s.dmg * .45 * bn.b.u.sk.boom, bn.b, {c: 'o', dot: 1})); burst(e.x, foeC(e), 12, ['o', 'y', 'r']); }
  burst(e.x, foeC(e), e.big ? 26 : 9, [e.f.x, e.f.X, 'r']);
  for (let i = 0; i < (e.big ? 8 : 1); i++) B.parts.push({x: e.x, y: e.y - 6, vx: rnd(-30, 30), vy: rnd(-90, -50), t: rnd(.6, .9), c: 'y', g: 220, s: 2});
  fx.sound(e.f.boss || e.gd ? 'boom' : e.big ? 'dieb' : 'die');
}

function burst(x, y, n, cs) {
  for (let i = 0; i < n && B.parts.length < 400; i++) B.parts.push({x, y, vx: rnd(-70, 70), vy: rnd(-90, 20), t: rnd(.25, .6), c: pick(cs), g: 200, s: Math.random() < .4 ? 2 : 1});
}

function addRage(n) {
  if (B.over || B.raging > 0) return;
  B.rage += n * (1 + aura('temper') * .12) * (hasSyn(5) ? 1.25 : 1) * (1 + re('wrath') * .03);
  if (B.rage >= 100) { B.rage = 0; B.rages++; G.stats.rage++; B.raging = B.rageT = (RAGE.t + aura('grudge') * .8 + re('long') * .3) * (key('dark', 1) ? 1.5 : 1); B.note = 'Лють зграї!'; B.noteT = 1.4; fx.sound('rage'); fx.shake(4); }
}
const slowK = e => e.slow > 0 ? 1 - (.35 + (B.deep || 0) * .04) * (.5 + B.cc / 2) * (e.f.boss ? .55 : 1) : 1;

function target(b) {
  // найближчий до брами; трохи перевага вразливим до цієї зброї
  let best = null, v = 1e9; const far = B.wf.sight ? GATE + (W - GATE) * B.wf.sight : W - 6;
  for (const e of B.foes) if (!e.dead && e.x < far) {
    let q = e.x + Math.abs(e.y - b.y) * .25;
    if (e.f.arm) q /= Math.sqrt(b.s.arm); if (e.f.mag) q /= Math.sqrt(b.s.mag);
    if (q < v) { v = q; best = e; }
  }
  return best;
}

const bladeLen = b => BLADE * (1 + (b.u.sk.giant || 0) * .18) * (b.zerk > 0 ? 1.35 : 1);
function flyBlade(s) { // меч крутиться, тож зачіпає всіх у колі діаметром у свою довжину
  const b = s.b, k = b.u.sk;
  for (const e of B.foes) if (!e.dead && !s.hit.has(e) && Math.hypot(e.x - s.x, foeC(e) - s.y) < s.L / 2 + e.r * .6) {
    const first = !s.hv, d = s.d * (first ? HEAVY : 1) * (1 + (k.cleave || 0) * .02 * Math.min(10, s.hit.size)); s.hv = 1; s.hit.add(e);
    if (e.big) B.later.push({t: .12, f: () => { if (!e.dead) { burst(e.x, foeC(e), 8, ['r', 'R', 'o']); hurtFoe(e, d * SAW, b, {c: 'r'}); } }}); // велетня меч ще й пропилює
    if (k.bleed) dot(e, 'bleed', d * .06 * k.bleed, 3, b);
    if (!e.big) e.x = Math.min(W, e.x + 7);
    burst(e.x, foeC(e), first ? 14 : 6, ['r', 'R', 'w']); hurtFoe(e, d, b, {hv: first}); if (first) fx.shake(2);
    if (k.tavro) { e.tav = B.t + 5; e.tavV = k.tavro * .03; }
  }
  if (s.x > W && s.vx > 0 && !s.rb) { s.rb = 1; if (Math.random() < b.s.rico) { s.vx = -s.vx; s.vy = -s.vy; s.hit.clear(); s.t = 4; s.back = 1; } }
  if (s.back && s.x < b.x) s.t = 0;
  if (s.x > W + s.L / 2 || s.y < -s.L / 2 || s.y > H + s.L / 2) s.t = 0;
}
function fire(b) {
  const manual = b === B.us[0] && B.aim; let tx, ty; // руками цілиться перший герой
  if (manual) { tx = B.aim.x; ty = B.aim.y; }
  else {
    const e = target(b); if (!e || WEAP[b.u.w.t].lash && Math.hypot(e.x - b.x, foeC(e) - b.y) > LASH) return false;
    const y = foeC(e), t = Math.hypot(e.x - b.x, y - b.y) / b.s.sp;
    tx = e.x - (e.x > e.stop && e.stun <= 0 && !WEAP[b.u.w.t].lash ? e.sp * slowK(e) * t : 0); ty = y;
  }
  const n = 1 + (Math.random() < b.s.multi ? 1 : 0), a = Math.atan2(ty - (b.y - 6), Math.max(4, tx - b.x));
  const T = WEAP[b.u.w.t];
  if (T.fan) { // віяло: перші fan на повну шкоду, додаткові на 60%
    const go = () => { const m = T.fan + (b.u.sk.fan || 0); for (let i = 0; i < m; i++) { const j = (i % 2 ? 1 : -1) * Math.ceil(i / 2); shoot(b, a + j * .085, b.s.dmg * (i < T.fan ? 1 : .8)); } };
    go(); if (Math.random() < (b.u.sk.clone || 0) * .07) { b.clone = .4; B.later.push({t: .13, f: go}); }
  } else for (let i = 0; i < n; i++) shoot(b, a + (i ? rnd(-.12, .12) : rnd(-.012, .012)), b.s.dmg * (manual ? 1.25 : 1) * (b.ammo === 1 ? 1 + (b.u.sk.last || 0) * .8 : 1));
  b.away = WEAP[b.u.w.t].huge ? .55 / b.s.rate / (b.zerk > 0 ? 2 : 1) : 0; // поки меч летить, рука порожня
  b.kick = .12; fx.sound(b.u.w.t === 'great' ? 'swing' : b.u.w.t === 'tox' ? 'spit' : b.u.w.t === 'chain' ? 'chain' : b.u.w.t === 'guns' ? 'gun' : b.u.w.t === 'tongue' ? 'lick' : b.u.w.t === 'soul' ? 'soul' : b.u.w.t === 'wand' ? 'zap' : 'shot'); return true;
}
function shoot(b, a, d) {
  const T = WEAP[b.u.w.t];
  if (T.duo) { // сріблястий і чорний пістолети по черзі
    const jk = b.jk = !b.jk; B.shots.push({b, jk, x: b.x + 16, y: b.y - (jk ? 1 : 6), vx: Math.cos(a) * b.s.sp, vy: Math.sin(a) * b.s.sp, d: d * (jk ? 1.6 : 1), p: b.s.pierce + (jk ? 1 : 0), hit: new Set(), k: 'guns', col: jk ? 'r' : 's', t: 2, a}); b.muz = .06; return;
  }
  if (T.tongue) { const e = b === B.us[0] && B.aim ? live().sort((p, q) => Math.hypot(p.x - B.aim.x, p.y - B.aim.y) - Math.hypot(q.x - B.aim.x, q.y - B.aim.y))[0] : target(b); if (e) B.shots.push({b, tg: 1, e, x: b.x + 2, y: b.y - 2, vx: 0, vy: 0, d, p: 0, hit: new Set(), k: 'tongue', col: 'r', t: .3}); return; }
  if (T.lash) { B.shots.push({b, ch: 1, len: 0, x: b.x + 8, y: b.y - 4, vx: 0, vy: 0, d, p: 0, hit: new Set(), k: 'chain', col: 'o', t: .52, a}); return; }
  if (T.huge) { const L = bladeLen(b), z = b.zerk > 0; B.shots.push({b, x: b.x + 8, y: b.y - 6, vx: Math.cos(a) * b.s.sp, vy: Math.sin(a) * b.s.sp, d: d * (z ? 1.3 : 1), L, z, hit: new Set(), k: 'great', t: 4, a}); return; }
  B.shots.push({b, x: b.x + 8, y: b.y - 6, vx: Math.cos(a) * b.s.sp, vy: Math.sin(a) * b.s.sp, d, p: b.s.pierce, hit: new Set(), k: b.u.w.t, col: T.col, t: 2.4, a});
}

function dot(e, k, dps, t, b) { const c = e.dots[k]; if (!c || c.dps <= dps || c.t < .5) e.dots[k] = {dps, t, b, n: c ? c.n : .5}; }
const burnDps = b => b.s.dmg * b.s.rate * .2 * (B.wf.fire || 1) * (B.spore ? 1.6 : 1) * (1 + (b.u.sk.blaze || 0) * .22);
function steer(s, dt) { // примарна рука довертає до найближчого ворога
  let q = null, m = 1e9; for (const e of B.foes) if (!e.dead && e.x < W + 10 && !s.hit.has(e)) { const D = Math.hypot(e.x - s.x, foeC(e) - s.y); if (D < m) { m = D; q = e; } }
  if (q) { let r = Math.atan2(foeC(q) - s.y, q.x - s.x) - s.a; r = Math.atan2(Math.sin(r), Math.cos(r)); s.a += clamp(r, -7 * dt, 7 * dt); }
  s.vx = Math.cos(s.a) * s.b.s.sp; s.vy = Math.sin(s.a) * s.b.s.sp; if (s.y < 40 && s.vy < 0) s.vy = 0;
  if ((s.pt = (s.pt || 0) - dt) <= 0) { s.pt = .05; B.parts.push({x: s.x - Math.cos(s.a) * 7 + rnd(-3, 3), y: s.y + rnd(-4, 4), vx: rnd(-8, 8), vy: rnd(-4, 8), g: 12, t: rnd(.3, .6), s: Math.random() < .3 ? 2 : 1, c: Math.random() < .5 ? 'c' : 'w'}); }
}
function flyTongue(s) { // язик тягнеться просто до цілі; удар — коли він витягнувся
  if (!s.e.dead) { s.X = s.e.x; s.Y = foeC(s.e); }
  if (!s.done && s.t <= .19) { s.done = 1; if (!s.e.dead) { s.hit.add(s.e); impact(s, s.e); } }
}
function flyChain(s, dt) { // ланцюг вилітає з руки, пронизує всіх на прямій і вертається
  s.len = s.t > .2 ? Math.min(LASH, s.len + 1100 * dt) : LASH * Math.max(0, s.t) / .2;
  if (s.t > .2) for (const e of B.foes) if (!e.dead && !s.hit.has(e)) {
    const dx = e.x - s.x, dy = foeC(e) - s.y, q = dx * Math.cos(s.a) + dy * Math.sin(s.a);
    if (q > 0 && q < s.len + e.r && Math.abs(dy * Math.cos(s.a) - dx * Math.sin(s.a)) < e.r + 5) { s.hit.add(e); impact(s, e); }
  }
}
const riding = b => B.shots.some(s => s.bk && s.b === b);
function rideBike(s, dt) {
  const b = s.b;
  for (const e of B.foes) if (!e.dead && !s.hit.has(e) && Math.abs(e.x - s.x) < e.r + 16 && Math.abs(e.y - s.y) < e.r + 20) {
    s.hit.add(e); dot(e, 'burn', burnDps(b) * 1.5, 4, b); burst(e.x, foeC(e), 10, ['o', 'y', 'r']); hurtFoe(e, s.d, b, {c: 'o'}); fx.shake(2);
  }
  if ((s.pd -= dt) <= 0 && s.x > GATE + 8 && s.x < W) { s.pd = .09; B.zones.push({x: s.x, y: s.y + 2, r: 15, t: 3, fire: 1, b, n: 0}); }
  if (s.vx > 0 && s.x > W + 40) {
    if (s.again) { const e = crowd(45); s.again = 0; s.vx = -s.vx; s.hit.clear(); if (e) s.y = clamp(e.y, TOP + 14, BOT - 8); fx.sound('bike'); } else s.t = 0;
  }
  if (s.vx < 0 && s.x < -30) s.t = 0;
}
const psnDps = b => b.s.dmg * b.s.rate * .16 * (B.spore ? 1.6 : 1) * (1 + (b.u.sk.venom || 0) * .22);
function puddle(b, x, y) { // калюжа не б’є сама, а тримає ворогів отруєними
  const own = B.zones.filter(z => z.pud); if (own.length > 16) own[0].t = 0;
  B.zones.push({x, y, r: 17, t: 3.5, pud: 1, b, n: 0});
}
function flySnake(s, dt) { // змія в'ється до найближчого ще не вкушеного ворога попереду
  const b = s.b; let q = null, m = 1e9;
  for (const e of B.foes) if (!e.dead && !s.hit.has(e) && e.x > s.x - 4 && e.x < W && Math.abs(foeC(e) - s.lane) < 48) { const D = e.x - s.x + Math.abs(foeC(e) - s.y) * 1.2; if (D < m) { m = D; q = e; } }
  const want = clamp(((q && q.x - s.x < 130 ? foeC(q) : s.lane) - s.y) * 4, -150, 150); s.vy += (want - s.vy) * Math.min(1, dt * 7);
  s.tr.unshift([s.x, s.y + Math.sin(s.t * 14 + s.o) * 3]); if (s.tr.length > 34) s.tr.pop();
  for (const e of B.foes) if (!e.dead && !s.hit.has(e) && Math.hypot(e.x - s.x, foeC(e) - s.y) < e.r + 9) {
    s.hit.add(e); if (s.cold) e.slow = Math.max(e.slow, 4);
    dot(e, 'psn', psnDps(b) * 1.5, 4, b); burst(e.x, foeC(e), 7, ['v', 'p', 'P']); hurtFoe(e, s.d, b, {c: 'v'});
  }
  if ((s.pd -= dt) <= 0) { s.pd = .32; puddle(b, s.x, s.y + 8); }
  if (s.x > W + 50) s.t = 0;
}

function impact(s, e) {
  const b = s.b, k = b.u.k, amp = B.spore ? 1.6 : 1;
  const one = (q, d) => {
    if (k === 'mad') {
      const K = b.u.sk;
      if (K.sharin) { d *= 1 + Math.min(10, q.read || 0) * K.sharin * .04; q.read = (q.read || 0) + 1; }
      if (K.ember && Math.random() < K.ember * .08) dot(q, 'burn', b.s.dmg * b.s.rate * .45 * amp, 3, b);
      if (K.genj && !q.f.boss && Math.random() < K.genj * .02) q.conf = 2;
    }
    if (b.u.sk.gulp && !q.f.boss && Math.random() < b.u.sk.gulp * .02) { d *= 3; burst(q.x, foeC(q), 10, ['r', 'm', 'G']); q.x = Math.max(q.x, W - 40); q.stun = Math.max(q.stun, .5); burst(q.x, foeC(q), 10, ['G', 'g', 'm']); }
    if (b.u.sk.brute && Math.random() < b.u.sk.brute * .07) { d *= 2; if (!q.f.boss) { q.x = Math.min(W, q.x + (q.big ? 14 : 30)); q.stun = Math.max(q.stun, .3); } burst(q.x, foeC(q), 8, ['w', 'y', 's']); }
    hurtFoe(q, d, b);
    if (k === 'mush') dot(q, 'psn', psnDps(b), 3, b);
    if (k === 'imp') {
      dot(q, 'burn', burnDps(b), 3, b);
      if (b.u.sk.stare && !q.dead) hurtFoe(q, Math.min(b.s.dmg * 3, q.hp * b.u.sk.stare * .008 * (q.f.boss ? .5 : 1)), b, {dot: 1, c: 'o'});
    }
    if (b.u.sk.mark) { q.mark = 3; q.markV = b.u.sk.mark * .03; }
    if (k === 'ghost') q.slow = Math.max(q.slow, 1.8);
    if (k === 'garg' && Math.random() < .12 + (b.u.sk.fist || 0) * .04 && !q.f.boss) q.stun = Math.max(q.stun, .8);
    if (b.u.sk.stone && !q.dead && !q.f.boss && Math.random() < b.u.sk.stone * .02) { q.stone = 2; q.stun = Math.max(q.stun, 2); burst(q.x, foeC(q), 8, ['s', 'S', 'w']); }
  };
  one(e, s.d); if (WEAP[s.k].puddle) puddle(b, e.x, e.y);
  if (b.s.splash) {
    const part = WEAP[b.u.w.t].splash ? .7 : .35;
    for (const q of B.foes) if (q !== e && !q.dead && Math.hypot(q.x - e.x, foeC(q) - foeC(e)) < b.s.splash) one(q, s.d * part);
    burst(e.x, foeC(e), s.k === 'bomb' ? 12 : 4, s.k === 'bomb' ? ['o', 'y', 'S'] : ['s', 'S']); if (s.k === 'bomb') fx.sound('boom');
  } else burst(e.x, foeC(e), 3, [s.col, UNITS[k].col]);
  if (!s.rb && Math.random() < b.s.rico) { // рикошет: один відскок до найближчого сусіда
    let q = null, m = 100; for (const z of B.foes) if (z !== e && !z.dead && !s.hit.has(z)) { const D = Math.hypot(z.x - e.x, foeC(z) - foeC(e)); if (D < m) { m = D; q = z; } }
    if (q) { s.rb = 1; const a = Math.atan2(foeC(q) - foeC(e), q.x - e.x); B.shots.push({b, x: e.x, y: foeC(e), vx: Math.cos(a) * b.s.sp, vy: Math.sin(a) * b.s.sp, d: s.d * .6, p: 0, hit: new Set([e]), k: s.k, col: s.col, t: .8, a, rb: 1}); burst(e.x, foeC(e), 3, ['w', 'c']); }
  }
  if (k === 'eye') {
    let from = e; const seen = new Set([e]);
    for (let i = 0; i <= (b.u.sk.fork || 0) * 2; i++) {
      let q = null, m = 80; for (const z of B.foes) if (!seen.has(z) && !z.dead) { const D = Math.hypot(z.x - from.x, z.y - from.y); if (D < m) { m = D; q = z; } }
      if (!q) break; seen.add(q);
      B.bolts.push({x: from.x, y: foeC(from), X: q.x, Y: foeC(q), t: .15, tg: 1}); hurtFoe(q, s.d * .7 * (1 + (b.u.sk.volt || 0) * .3), b, {c: 'm'}); from = q;
    }
  }
}

function crowd(r) { // точка найбільшого скупчення
  let best = null, n = 0;
  for (const e of B.foes) if (!e.dead && e.x < W) { const c = B.foes.filter(q => !q.dead && Math.hypot(q.x - e.x, q.y - e.y) < r).length; if (c > n) { n = c; best = e; } }
  return best;
}
const live = () => B.foes.filter(e => !e.dead && e.x < W);

function special(b) {
  if (b.cd > 0 || B.over || !live().length) return false;
  const k = b.u.k, D = b.s.dmg * Math.max(1, b.s.rate * .8) * b.s.spec, all = live();
  const cap = b.u.sk['cap' + k];
  if (k === 'gob') { const go = () => { const e = B.aim || crowd(60); if (!e) return; B.shots.push({b, pl: 1, x: b.x + 10, y: clamp(e.y, TOP + 30, BOT - 30), vx: 250, vy: 0, d: D * 5.5, hit: new Set(), t: 9}); fx.sound('pillar'); fx.shake(4); }; if (cap) B.later.push({t: .5, f: go}); go(); }
  if (k === 'guts') { b.zerk = cap ? 12 : 6; b.rl = 0; b.ammo = b.s.ammo; b.cool = 0; }
  if (k === 'mush') for (let i = 0, n = cap ? 6 : 3; i < n; i++) B.shots.push({b, x: b.x + 6, y: b.y - 6, vx: 165 - (i / 3 | 0) * 35, vy: (i % 3 - 1) * 190, d: D * 4 * (B.spore ? 1.3 : 1), cold: cap, sn: 1, lane: [82, 146, 210][i % 3] + (i > 2 ? 18 : 0), o: i * 2, tr: [], pd: .5 + i * .1, hit: new Set(), k: 'tox', t: 6});
  if (k === 'mad') {
    B.shots.push({b, fw: 1, x: GATE - 6, y: 150, vx: 185, vy: 0, d: D * 3.5, hit: new Set(), t: 6});
    if (cap) B.later.push({t: 1, f: () => { const e = crowd(60); if (e) B.shots.push({b, met: 1, x: e.x, y: e.y, vx: 0, vy: 0, d: D * 8, t: .9}); }});
  }
  if (k === 'garg') G.hp = Math.min(maxHp(), G.hp + maxHp() * .08);
  if (k === 'ghost') B.bless = 6;
  if (k === 'garg') all.forEach(e => B.shots.push({b, rk: 1, e, x: e.x, y: e.y, vx: 0, vy: 0, d: D * 3.5, cap, r: e.big ? 13 : 8, t: rnd(.35, .6)}));
  if (k === 'ghost') fx.sound('grave');
  if (k === 'ghost') all.forEach(e => { hurtFoe(e, D * 2.5, b, {c: 'c'}); e.slow = 6; if (cap) e.stun = Math.max(e.stun, e.f.boss ? .5 : 1.5); B.bolts.push({hand: 1, e, x: e.x, y: e.y, z: e.big ? 1.5 : 1, t: .9}); burst(e.x, foeC(e), 4, ['c', 'w']); });
  if (k === 'imp') { const e = crowd(45); B.shots.push({b, bk: 1, x: -20, y: clamp(e.y, TOP + 14, BOT - 8), vx: 270, vy: 0, d: D * 7, again: cap, pd: 0, hit: new Set(), t: 9}); fx.sound('bike'); }
  if (k === 'bat') { const e = crowd(60); B.shots.push({b, hd: 1, x: -50, y: clamp(e.y - 8, TOP + 34, BOT - 34), vx: 235, vy: 0, d: D * 4.5, cap, hit: new Set(), t: 9}); G.hp = Math.min(maxHp(), G.hp + maxHp() * .1); fx.sound('hound'); }
  if (k === 'eye') { fx.sound('gulp'); fx.shake(3); all.sort(() => Math.random() - .5).slice(0, cap ? 22 : 12).forEach(e => { B.bolts.push({x: b.x + 2, y: b.y - 2, X: e.x, Y: foeC(e), t: .45, tg: 1}); burst(e.x, foeC(e), 5, ['r', 'm']); hurtFoe(e, D * 3.5, b, {c: 'm'}); }); }
  if (key('mag', 1)) for (const q of B.us) q.hst = 3;
  if (awLv(b.u) >= 3 && !b.echo) B.later.push({t: 1.2, f: () => { const c = b.cd; b.cd = 0; b.echo = 1; special(b); b.echo = 0; b.cd = c; }});
  b.cd = b.s.cd; b.flash = .5; G.stats.spec++; fx.sound('spec'); return true;
}

function flyFire(s) { // стіна вогню на всю висоту поля
  const b = s.b, amp = B.spore ? 1.6 : 1;
  for (const e of B.foes) if (!e.dead && !s.hit.has(e) && e.x < s.x + 10 && e.x > s.x - 40) { s.hit.add(e); dot(e, 'burn', s.d * .06 * amp, 4, b); hurtFoe(e, s.d, b, {c: 'o'}); burst(e.x, foeC(e), 6, ['o', 'y', 'r']); }
  if (s.x > W + 40) s.t = 0;
}
function runHound(s) {
  const b = s.b;
  for (const e of B.foes) if (!e.dead && !s.hit.has(e) && e.x < s.x + 44 && e.x > s.x - 30 && Math.abs(e.y - 8 - s.y) < 42) {
    s.hit.add(e); const eat = !e.f.boss && e.hp < e.max * .25; burst(e.x, foeC(e), 12, ['s', 'S', 'w']);
    hurtFoe(e, eat ? e.hp * 9 : s.d, b, {c: 'r'}); fx.shake(3); if (e.dead && s.cap) b.cd = Math.max(3, b.cd - 2);
  }
  if (s.x > W + 60) s.t = 0;
}
function rollPillar(s, dt) {
  for (const e of B.foes) if (!e.dead && !s.hit.has(e) && Math.abs(e.x - s.x) < e.r + 9 && Math.abs(e.y - s.y) < 42) {
    s.hit.add(e); if (!e.f.boss) { e.x = Math.min(W, e.x + (e.big ? 18 : 40)); e.stun = Math.max(e.stun, .5); }
    burst(e.x, foeC(e), 8, ['s', 'S', 'w']); hurtFoe(e, s.d, s.b, {c: 'w'}); fx.shake(2);
  }
  if ((s.pt = (s.pt || 0) - dt) <= 0) { s.pt = .04; B.parts.push({x: s.x - 8, y: s.y + rnd(-34, 40), vx: rnd(-30, 0), vy: rnd(-25, 0), g: 60, t: rnd(.3, .6), s: Math.random() < .4 ? 3 : 2, c: Math.random() < .5 ? 'S' : 's'}); }
  if (s.x > W + 20) s.t = 0;
}
function landRock(s) {
  const e = s.e; burst(s.x, s.y - 4, 7, ['s', 'S', 'd']); fx.shake(2); fx.sound('boom'); if (e.dead) return;
  e.stun = Math.max(e.stun, e.f.boss ? .7 : 2); if (s.cap) e.crack = 5; hurtFoe(e, s.d, s.b, {c: 's'});
}
function landMeteor(s) {
  for (const e of [...B.foes]) if (!e.dead && Math.hypot(e.x - s.x, (e.y - s.y) * 1.2) < 72) { hurtFoe(e, s.d, s.b, {c: 'o'}); if (!e.f.boss) e.stun = Math.max(e.stun, .8); }
  burst(s.x, s.y - 6, 50, ['o', 'y', 'r', 'S', 'n']); fx.shake(9); fx.sound('boom');
}

function guardTick(e, dt) { // особливі вміння вартових
  B.bellT = Math.max(0, (B.bellT || 0) - dt); const t = B.gt; if (t === 'flies' && e.x < W - 40) { G.hp = Math.max(1, G.hp - maxHp() * .0015 * dt); return; }
  if (!['blind', 'bell', 'fire'].includes(t) || e.x > W - 30 || (e.ga -= dt) > 0) return;
  if (t === 'blind') { e.ga = 9; const b = pick(B.us); b.blind = 3; B.bolts.push({x: e.x, y: foeC(e), X: b.x, Y: b.y - 6, t: .4}); burst(b.x, b.y - 8, 16, ['k', 'P', 'D']); fx.sound('soul'); }
  if (t === 'bell') { e.ga = 9; B.bellT = 3; B.note = 'Дзвін жене ворогів уперед'; B.noteT = 1.4; fx.sound('horn'); fx.shake(2); }
  if (t === 'fire') { e.ga = 7; for (let i = 0; i < 4; i++) B.eshots.push({x: e.x - 6, y: foeC(e), vx: -rnd(130, 190), vy: rnd(-24, 24), d: e.dmg * .5, c: 'o', m: 1}); fx.sound('boom'); }
}
const duskAt = () => LONG.rage + re('dusk') * 3;
const fierce = () => { const q = Math.max(0, B.t - duskAt()) / 25; return 1 + q + q * q * q; }; // довгий бій озлоблює ворогів
function hurtGate(d) {
  if (B.over) return;
  if (B.t > duskAt()) { d *= fierce(); if (!B.late) { B.late = 1; B.note = 'Сутеніє: вороги лютішають'; B.noteT = 2.5; } }
  if (hasSyn(3)) d *= .85; if (has('garg')) d *= .9;
  d *= (1 - aura('skin') * .04) * (1 + aura('beast') * .04) * (1 - re('arm') * .02) * (1 - lab('arm')) * (key('wall', 3) ? .5 : 1);
  if (re('last') && G.hp < maxHp() * .3) d *= 1 - re('last') * .02;
  if (Math.random() < aura('deny') * .04 + re('block') * .01) { burst(GATE, rnd(110, 180), 6, ['w', 's', 'c']); fx.sound('block'); return; }
  if (B.sus > 0) { const q = Math.min(B.sus, d); B.sus -= q; d -= q; B.susHit = .15; if (d <= 0) { fx.sound('block'); return; } }
  addRage(RAGE.hit + d / maxHp() * RAGE.hurt);
  G.hp -= d; B.hurt += d; B.gateHit = .15; fx.sound('gate');
  if (B.nums.length < 70) B.nums.push({x: GATE - 6 + rnd(-6, 6), y: rnd(110, 180), v: Math.max(1, Math.round(d)), t: .7, c: 'r'});
  if (B.test) G.hp = Math.max(1, G.hp); // у тестовій орді брама не падає
  if (G.hp <= 0 && key('wall', 2) && !B.sec) { B.sec = 1; G.hp = maxHp() / 2; B.note = 'Друге дихання!'; B.noteT = 2; fx.sound('rage'); }
  if (G.hp <= 0) { G.hp = 0; finish(false); }
}

// натовп: вороги розштовхуються, тож 500 не злипаються в одну точку. Сітка тримає перевірку лише між сусідами
const CW = 24, CH = 18, CX = 26, CELLS = Array.from({length: CX * 14}, () => []);
const cellOf = e => clamp((e.y - TOP) / CH | 0, 0, 11) * CX + CX + 1 + clamp((e.x - GATE) / CW | 0, 0, CX - 3);
function spread(dt) {
  for (const c of CELLS) c.length = 0;
  for (const e of B.foes) if (!e.dead) { e.jam = 0; e.px = e.py = 0; CELLS[e.cell = cellOf(e)].push(e); }
  for (const e of B.foes) if (!e.dead) for (const o of [0, 1, CX - 1, CX, CX + 1]) for (const q of CELLS[e.cell + o] || []) {
    if (q === e || !o && q.id >= e.id) continue;
    const k = (e.big ? 1 : .5) + (q.big ? 1 : .5), dx = (e.x - q.x) / (11 * k), dy = (e.y - q.y) / (8.5 * k), D = Math.hypot(dx, dy); if (D >= 1) continue;
    const a = D > .01 ? dx / D : 0, b = D > .01 ? dy / D : e.id % 2 ? 1 : -1, f = (1 - D) * 5, m = e.big === q.big ? .5 : e.big ? .12 : .88;
    e.px += a * f * m * 2; e.py += b * f * m * 2; q.px -= a * f * (1 - m) * 2; q.py -= b * f * (1 - m) * 2;
    if (dx > .35) e.jam = 1; else if (dx < -.35) q.jam = 1;
  }
  const v = 45 * dt;
  for (const e of B.foes) if (!e.dead) { e.x = Math.max(GATE + 4, e.x + clamp(e.px * dt * 12, -v, v)); e.y = clamp(e.y + clamp(e.py * dt * 12, -v, v), TOP + 4, BOT - 2); }
}

function step(dt) {
  B.t += dt; B.banner -= dt; B.gateHit = Math.max(0, (B.gateHit || 0) - dt);
  if (!B.init) { B.init = 1; B.spore = hasSyn(0); B.brittle = hasSyn(1); B.deep = aura('deep'); B.dread = (1 - aura('dread') * .04) * (1 - re('tired') * .02); B.wilt = 1 - aura('wilt') * .07; B.myc = aura('myc') * .0012 + re('regen') * .0002; B.frenzy = aura('frenzy'); B.bite = aura('bite'); }
  B.bless = Math.max(0, (B.bless || 0) - dt);
  B.raging = Math.max(0, B.raging - dt);
  for (const q of B.later) if ((q.t -= dt) <= 0) q.f();
  B.susHit = Math.max(0, (B.susHit || 0) - dt);
  B.later = B.later.filter(q => q.t > 0);
  if (!B.over) {
    // хвилі
    for (const q of B.queue) if ((q.t -= dt) <= 0) { q.go = 1; const e = addFoe(q.k, {big: q.big, gd: q.gd}); if (k0(q) && !B.met) { B.met = 1; B.note = `${e.f.n}: ${FOE_TIP[q.k]}`; B.noteT = 4; } if (e.f.boss) { B.boss = e; fx.sound('boss'); B.note = e.gd ? `${guardName(B.day)}${GUARDS[guardIx(B.day)].d ? `: ${GUARDS[guardIx(B.day)].d}` : ''}` : `${e.f.n} ${BOSS_INFO[e.f.boss]}`; B.noteT = 3; } }
    B.queue = B.queue.filter(q => !q.go);
    B.next -= dt;
    const alive = B.foes.length;
    if (B.wave < B.waves && !B.queue.length && (B.next <= 0 || (alive === 0 && B.next < 13.6 && B.wave) || (!B.wave && B.next <= 0))) {
      if (B.wave) G.hp = Math.min(maxHp(), G.hp + dun('rep') * 2 + maxHp() * (lab('rep') + re('rep') * .003));
      spawnWave();
    }
    if (B.wave === B.waves && !B.queue.length && !alive) finish(true);
    if (B.myc) G.hp = Math.min(maxHp(), G.hp + maxHp() * B.myc * dt);
    // команда
    const boss = B.gt && B.boss && !B.boss.dead ? B.gt : '';
    if (boss) guardTick(B.boss, dt);
    for (const b of B.us) {
      if (b.blind > 0) { b.blind -= dt; continue; }
      awakeTick(b, dt); b.hst = Math.max(0, (b.hst || 0) - dt);
      b.zerk = Math.max(0, b.zerk - dt); b.away = Math.max(0, b.away - dt); b.muz = Math.max(0, (b.muz || 0) - dt); b.clone = Math.max(0, (b.clone || 0) - dt);
      b.kick = Math.max(0, b.kick - dt); b.flash = Math.max(0, (b.flash || 0) - dt); if (alive) b.cd = Math.max(0, b.cd - dt * (boss === 'sleep' ? .7 : 1));
      if (G.opt.auto && b.cd <= 0 && live().length >= Math.min(5, 2 + B.day / 3) || (G.opt.auto && b.cd <= 0 && B.boss && !B.boss.dead)) special(b);
      if (b.u.k === 'imp' && riding(b)) continue;
      if (b.rl > 0) { if ((b.rl -= dt) <= 0) b.ammo = b.s.ammo; continue; }
      if ((b.cool -= dt) <= 0) { if (fire(b)) { if (Math.random() < re('twin') * .01) B.later.push({t: .12, f: () => { if (!B.over) fire(b); }}); b.cool += (boss === 'rust' ? 1.2 : 1) / b.s.rate / (b.zerk > 0 ? 2 : 1) / (B.raging > 0 ? 1 + RAGE.rate : 1) / (b.hst > 0 ? 1.5 : 1); if (b.cool < 0) b.cool = 0; if (Math.random() >= b.s.save && --b.ammo <= 0) { if (Math.random() < aura('lucky') * .06) { b.ammo = b.s.ammo; burst(b.x, b.y - 20, 6, ['y', 'w']); } else b.rl = b.s.rl * (B.wf.rl || 1); } } else b.cool = .05; }
    }
    // шипи
    if (dun('trap') && (B.trapT -= dt) <= 0) { B.trapT = .8; for (const e of B.foes) if (e.x < GATE + (key('wall', 1) ? 68 : 34)) hurtFoe(e, foeHp(B.day) * Math.min(1, 30 / B.day) * B.den * .045 * dun('trap') ** .8 * (1 + re('spike') * .1) * (key('wall', 1) ? 2 : 1), null, {c: 's'}); }
  }
  // вороги
  spread(dt); foeTick(dt);
  for (const e of B.foes) {
    e.hit -= dt; e.slow -= dt; e.sh -= dt; e.mark -= dt; e.crack -= dt; if (e.stone > 0) e.stone -= dt;
    for (const k in e.dots) { const o = e.dots[k]; o.t -= dt; if ((o.n -= dt) <= 0) { o.n += .5; hurtFoe(e, o.dps * .5, o.b, {dot: 1, c: k === 'psn' ? 'v' : k === 'bleed' ? 'r' : 'o'}); } if (o.t <= 0) delete e.dots[k]; }
    if (e.dead) continue;
    if (B.t > LONG.fury) { if (e.x > e.keepX) e.x = e.keepX; e.keepX = e.x; e.stun = e.conf = 0; if (B.late < 2) { B.late = 2; B.note = 'Вороги більше не відступають'; B.noteT = 2.5; } } // інакше останнього можна тримати на місці без кінця
    if (e.stun > 0) { e.stun -= dt / B.cc; continue; }
    if (e.conf > 0) { e.conf -= dt; e.x = Math.min(W, e.x + e.sp * .8 * dt); e.an += dt * e.sp * .2; continue; }
    const m = slowK(e) * (B.bellT > 0 && !e.gd ? 1.4 : 1) * (e.gd && B.gt === 'charge' && e.hp > e.max * .9 ? 2.5 : 1), hd = e.dmg * (e.dots.psn ? B.wilt : 1);
    if (e.x > e.stop && !(e.jam && e.x < e.stop + (e.f.range ? 60 : 26))) { e.x -= e.sp * m * dt; e.an += dt * e.sp * .22 * m; }
    else if ((e.atk -= dt * m * B.dread) <= 0) {
      if (e.f.bomb) { e.dead = true; boomFoe(e, 1); hurtGate(hd * 3); continue; } e.atk = e.f.range ? 2.2 : e.f.ram ? 3 : 1.3; if (e.f.ram && !B.over) { fx.shake(3); burst(GATE + 4, e.y - 6, 8, ['n', 'N', 's']); } e.lunge = .15; if (e.gd && B.gt === 'blood') { e.hp = Math.min(e.max, e.hp + e.max * .01); burst(e.x, foeC(e), 6, ['r', 'R']); }
      if (e.f.heal) { const q = B.foes.filter(z => !z.dead && z.hp < z.max && Math.hypot(z.x - e.x, z.y - e.y) < 110).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (q) { q.hp = Math.min(q.max, q.hp + B.hpk * .5); burst(q.x, foeC(q), 5, ['y', 'w']); } }
      if (e.f.range) B.eshots.push({x: e.x - 6, y: foeC(e), vx: -(e.f.mag ? 120 : 170), vy: (rnd(110, 190) - e.y) * .5, d: hd, c: e.f.mag ? (e.f.heal ? 'y' : 'p') : 'n', m: e.f.mag});
      else { hurtGate(hd * (e.f.rush && !e.ran ? 2 : 1)); e.ran = 1; if (re('thorn')) hurtFoe(e, e.max * re('thorn') * (e.big ? .0005 : .005), null, {c: 's', quiet: 1}); }
    }
    e.lunge = Math.max(0, (e.lunge || 0) - dt);
    if (e.f.boss && e.x < W - 40 && (e.ab -= dt) <= 0) {
      if (e.f.boss === 'summon') { e.ab = 6; for (let i = 0; i < 4; i++) addFoe('peas', {x: e.x + rnd(-10, 30), y: clamp(e.y + rnd(-40, 40), TOP, BOT - 6)}); fx.sound('horn'); }
      if (e.f.boss === 'shield') { e.ab = 8; e.sh = 3; }
      if (e.f.boss === 'blink') { e.ab = 5; burst(e.x, foeC(e), 14, ['p', 'm']); e.y = rnd(TOP + 20, BOT - 10); burst(e.x, foeC(e), 14, ['p', 'm']); for (let i = 0; i < 4; i++) B.eshots.push({x: e.x, y: foeC(e), vx: -rnd(90, 150), vy: rnd(-25, 25), d: e.dmg * .6, c: 'm', m: 1}); }
    }
  }
  // снаряди
  for (const s of B.shots) {
    if (s.k === 'soul') steer(s, dt);
    s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt;
    if (s.L) { flyBlade(s); continue; }
    if (s.sn) { flySnake(s, dt); continue; }
    if (s.fw) { flyFire(s); continue; }
    if (s.ch) { flyChain(s, dt); continue; }
    if (s.tg) { flyTongue(s); continue; }
    if (s.bk) { rideBike(s, dt); continue; }
    if (s.hd) { runHound(s); continue; }
    if (s.pl) { rollPillar(s, dt); continue; }
    if (s.rk) { if (!s.e.dead) { s.x = s.e.x; s.y = s.e.y; } if (s.t <= 0) landRock(s); continue; }
    if (s.met) { if (s.t <= 0) landMeteor(s); continue; }
    for (const e of B.foes) if (!e.dead && !s.hit.has(e) && Math.abs(e.x - s.x) < e.r && Math.abs(foeC(e) - s.y) < e.r + 3) {
      s.hit.add(e); impact(s, e); if (s.p-- <= 0) { s.t = 0; break; }
    }
    if (s.x > W + 10 || s.y < 30 || s.y > H + 6) s.t = 0;
  }
  for (const s of B.eshots) { s.x += s.vx * dt; s.y += s.vy * dt; if (s.x < GATE - 4) { s.dead = 1; hurtGate(s.d * (1 - re('arrow') * .02)); burst(s.x, s.y, 4, [s.c, 'S']); } }
  for (const z of B.zones) { z.t -= dt; if ((z.n -= dt) <= 0) { z.n = .5; for (const e of B.foes) if (Math.hypot(e.x - z.x, (e.y - z.y) * 1.4) < z.r) { if (z.fire) { dot(e, 'burn', burnDps(z.b), 3, z.b); continue; } if (z.pud) { dot(e, 'psn', psnDps(z.b), 3, z.b); continue; } hurtFoe(e, z.dps * .5, z.b, {dot: 1, c: 'v'}); if (z.cold) e.slow = Math.max(e.slow, .8); } } }
  for (const p of B.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.t -= dt; }
  for (const n of B.nums) { n.y -= 22 * dt; n.t -= dt; }
  for (const l of B.bolts) l.t -= dt;
  B.noteT = Math.max(0, (B.noteT || 0) - dt);
  const ok = p => p.t > 0;
  B.foes = B.foes.filter(e => !e.dead); B.shots = B.shots.filter(ok); B.eshots = B.eshots.filter(s => !s.dead); B.parts = B.parts.filter(ok); B.nums = B.nums.filter(ok); B.zones = B.zones.filter(ok); B.bolts = B.bolts.filter(ok);
  if (B.over) B.endT -= dt;
}

function finish(win) {
  B.over = win ? 'win' : 'lose'; B.endT = 1.6; B.eshots = []; fx.sound(win ? 'win' : 'lose');
}

// тестова орда: n ворогів одразу на полі, без нагород і без впливу на збереження
function startHorde(n) {
  const keep = JSON.stringify(G); startBattle(); B.test = keep; B.wave = B.waves = 1; B.banner = 0; B.note = `Орда: ${n}`; B.noteT = 2;
  const pool = Object.keys(FOES).filter(k => !FOES[k].boss && FOES[k].w), X = GATE + 70, w = W - 8 - X, h = BOT - TOP - 8, c = Math.ceil(Math.sqrt(n * w / h * .8)), r = Math.ceil(n / c);
  for (let i = 0; i < n; i++) addFoe(pick(pool), {big: i % 50 === 49, x: X + (i % c + (i / c & 1) * .5) * w / c + rnd(-7, 7), y: clamp(TOP + 6 + (i / c | 0) * h / r + rnd(-6, 6), TOP + 4, BOT - 2)});
}

// підсумок дня: золото, досвід, здобич, платня
function settle() {
  const win = B.over === 'win', fails = win ? 0 : (G.fail && G.fail.d === B.day ? G.fail.n : 0) + 1, tired = fails > 2; G.fail = win ? null : {d: B.day, n: fails}; // з третьої поразки на тому самому дні лишається 30% усього
  const r = {win, fails, tired, day: B.day, kills: B.kills, gold: Math.round(B.gold * (win ? 1 : tired ? .3 : .5)), loot: win ? B.loot : B.loot.slice(0, Math.ceil(B.loot.length * (tired ? .3 : .5))), pay: 0, bank: 0, sold: 0, md: 0, seal: 0, relic: null, lab: [], ups: [], done: B.us.map(b => [b.u.k, Math.round(b.done)]), hurt: Math.round(B.hurt)};
  G.gold += r.gold; G.stats.gold += r.gold; if (!win) G.stats.loss++;
  const xp = B.xp * (1 + dun('train') * .06 + aura('lore') * .05 + re('xp') * .1 + jAll('sage') + lpAll('xp')) * (1 + lab('xp')) * (key('wis', 3) ? 1.5 : 1) * (win ? 1 : tired ? .3 : .6);
  for (const u of G.units) {
    u.xp += xp * (u.on || key('wis', 0) ? 1 : .5); let up = 0;
    while (u.xp >= xpNeed(u.lv)) { u.xp -= xpNeed(u.lv); u.lv++; u.sp++; up++; if (u.lv % 5 === 0 && key('wis', 2)) { u.sp++; u.bs = (u.bs || 0) + 1; } }
    if (up) r.ups.push([u.k, u.lv]);
  }
  if (r.loot.some(i => i.r === 4)) G.stats.leg++;
  r.loot.forEach(i => { if (i.j) { if (jBag() < JMAX) G.jew.push(i); else { G.gold += jSell(i); r.sold += jSell(i); } } else if (i.r < G.opt.sell || G.inv.length >= bagMax()) { const p = sellPrice(i); G.gold += p; r.sold += p; } else G.inv.push(i); });
  if (win) {
    r.bank = Math.round(dun('bank') * 30 * payK()); r.stat = Math.round(payK()) * dun('statue') * 2 * Object.keys(G.ach).length; r.pay = Math.min(G.gold, payTotal()); G.gold += r.bank + r.stat - r.pay;
    G.stats.best = Math.max(G.stats.best, B.day); if (B.hurt < 1) G.stats.perf++; if (B.hard) { G.stats.hard++; G.re.hard++; }
    G.re.best[G.df] = Math.max(G.re.best[G.df] || 0, B.day); if (B.day === DF_DAY && G.df && DF[G.df + 1]) r.df = DF[G.df + 1].n;
    r.md = Math.round(B.md * (1 + re('med') * .05)); G.stats.md += r.md; r.seal = B.seal; G.re.md += r.md; G.seal += B.seal;
    if (relicAt(B.day)) { r.relic = mkRelic(B.day); G.re.gd[gKey(B.day)] = 1; G.jew.push(r.relic); }
    r.lab = labDay();
    G.re.days++; G.re.top = Math.max(G.re.top, B.day); r.open = B.day === RE_DAY - 1; G.hp = Math.min(maxHp(), G.hp + maxHp() * re('heal') * .05);
    G.day++;
  } else G.hp = maxHp();
  B = null; r.ach = checkAch(); if (G.opt.learn || G.opt.gear || G.opt.build) autoManage(); if (G.opt.rep && win) r.fix = repairGate(); return r;
}
