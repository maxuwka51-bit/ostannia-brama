// Дерево лабораторії: шість гілок розходяться від серця, полотно можна тягнути й наближати.

const TB = ['war', 'dark', 'mag', 'wis', 'gold', 'wall'], TN = {}, TE = [], TR = 1190; // вузли, зв’язки, радіус полотна
{
  const at = (a, r, side) => [Math.cos(a) * r - Math.sin(a) * side, Math.sin(a) * r + Math.cos(a) * side];
  TB.forEach((b, i) => {
    const A = g => (-90 + i * 60 + g * 6) * Math.PI / 180; let from = 'inf';
    for (let g = 0; g < 4; g++) {
      const k = b + g + 'k', sd = [74, 104, 122, 138][g], r = 246 + g * 226;
      for (let q = 0; q < 3; q++) { const id = b + g + q; TN[id] = at(A(g), r + (q === 1 ? 26 : 0), (q - 1) * sd); TE.push([from, id], [id, k]); }
      TN[k] = at(A(g + .5), r + 122, 0); from = k;
    }
  });
  TN.inf = [0, 0];
}
const LTS = {}; for (const k of ['lab', 're']) LTS[k] = {x: 0, y: 0, z: 0, R: k === 'lab' ? TR : 1200, sel: null, big: 0, p: new Map(), moved: 0};
let LT = LTS.lab; // полотно, яке зараз на екрані: лабораторія чи переродження
const ltZoom = () => { const w = Math.min(innerWidth, 1200); return w < 620 ? .5 : .66; };
const labFx = (N, l) => `+${fxv(N.v * l)}% ${FXT[N.fx]}`;

function treeEdges() {
  const on = id => id === 'inf' || (LNODE[id].key ? labLv(id) > 0 : labLv(id) >= 3), lit = [], dim = [];
  for (const [a, b] of TE) {
    const [x, y] = TN[a], [X, Y] = TN[b], mx = (x + X) / 2, my = (y + Y) / 2, k = 1 + 14 / Math.max(60, Math.hypot(mx, my)), d = `M${x | 0} ${y | 0}Q${mx * k | 0} ${my * k | 0} ${X | 0} ${Y | 0}`, c = LAB[LNODE[b].b].c;
    if (on(a)) lit.push(`<path d="${d}" stroke="${c}" class="${on(b) || labLv(b) ? 'go' : ''}"/>`); else dim.push(`<path d="${d}"/>`);
  }
  return `<g class="dim">${dim.join('')}</g><g class="lit">${lit.join('')}</g>`;
}
function treeBack() { // тло: сяйво гілок, кола й риски, як на старій карті неба
  const s = []; TB.forEach((b, i) => { const a = (-90 + i * 60 + 10) * Math.PI / 180; s.push(`<circle cx="${Math.cos(a) * 640 | 0}" cy="${Math.sin(a) * 640 | 0}" r="520" fill="url(#tg${i})"/>`); });
  const ticks = []; for (let i = 0; i < 120; i++) { const a = i * 3 * Math.PI / 180, r = i % 5 ? 1108 : 1092; ticks.push(`M${Math.cos(a) * r | 0} ${Math.sin(a) * r | 0}L${Math.cos(a) * 1122 | 0} ${Math.sin(a) * 1122 | 0}`); }
  let q = 11; const rn = () => (q = q * 16807 % 2147483647) / 2147483647, st = []; for (let i = 0; i < 220; i++) { const a = rn() * 6.283, r = Math.sqrt(rn()) * 1150; st.push(`<circle cx="${Math.cos(a) * r | 0}" cy="${Math.sin(a) * r | 0}" r="${(1 + rn() * 2.4).toFixed(1)}" opacity="${(.15 + rn() * .5).toFixed(2)}"/>`); }
  return `<defs>${TB.map((b, i) => `<radialGradient id="tg${i}"><stop offset="0" stop-color="${LAB[b].c}" stop-opacity=".34"/><stop offset="1" stop-color="${LAB[b].c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>${s.join('')}<g fill="#dfe8df">${st.join('')}</g>
  <g fill="none" stroke="#7d9490" stroke-opacity=".3">${[150, 368, 594, 820, 1046].map((r, i) => `<circle r="${r}" stroke-width="${i ? 1.5 : 3}" ${i ? 'stroke-dasharray="3 12"' : ''}/>`).join('')}<circle r="1092" stroke-width="2"/><circle r="1122" stroke-width="4"/><path d="${ticks.join('')}" stroke-width="2"/></g>`;
}
let TBACK = '';
function treePanel() {
  const L = G.lab, id = LT.sel || L.cur, N = LNODE[id]; if (!N) return '<div class="lsel"><h3>Оберіть вузол</h3><p>Торкніться іконки на дереві. Золото не потрібне: знання приходять із кожним пережитим днем.</p></div>';
  const l = labLv(id), full = l >= N.max, lk = full ? '' : labLock(id), on = L.cur === id, c = N.b ? LAB[N.b].c : '#93d8cd', left = on ? Math.max(1, Math.ceil((N.days - L.p) / labSpeed() - 1e-9)) : 0;
  return `<div class="lsel" style="--c:${c}">${icon(labIco(id), c, 72)}<div><h3>${N.n}</h3><p class="mut">${N.b ? LAB[N.b].n + (N.key ? ', ключовий вузол' : '') : 'Серце дерева'}${N.key ? '' : `, рівень ${l}${N.inf ? '' : ' з ' + N.max}`}</p></div>
  <div class="ltx">${N.fx ? `${l ? `<p>Зараз: ${labFx(N, l)}</p>` : ''}${full ? '' : `<p class="up">${l ? 'Далі' : 'Дасть'}: ${labFx(N, l + 1)}</p>`}` : `<p class="${full ? '' : 'up'}">${N.d}</p>`}
  ${on ? `<div class="bar"><i style="width:${Math.min(100, L.p / N.days * 100)}%"></i></div><p>Вивчається, лишилося ${days(left)}.</p>` : full ? '<p class="up">Вивчено</p>' : lk ? `<p class="dn">Закрито: ${lk}</p>` : `<button class="hot" data-a="study" data-v="${id}">Вивчати, ${days(Math.max(1, Math.ceil(N.days / labSpeed() - 1e-9)))}</button>`}</div></div>`;
}
function labView() {
  LT = LTS.lab; if (!LT.z) LT.z = ltZoom(); TBACK = TBACK || treeBack();
  const L = G.lab, c = LNODE[L.cur], tot = Object.values(L.lv).reduce((a, b) => a + b, 0) - labLv('inf');
  const node = id => { const N = LNODE[id], l = labLv(id), full = l >= N.max, lk = !full && labLock(id), [x, y] = TN[id], col = N.b ? LAB[N.b].c : '#93d8cd';
    return `<button class="pn${N.key ? ' key' : ''}${N.inf ? ' inf' : ''}${l ? ' has' : ''}${full ? ' full' : ''}${lk ? ' lock' : ''}${L.cur === id ? ' cur' : ''}${LT.sel === id ? ' sel' : ''}" style="left:${x | 0}px;top:${y | 0}px;--c:${col}" data-a="lsel" data-v="${id}" title="${N.n}: ${N.fx ? labFx(N, Math.max(1, l)) : N.d}" aria-label="${N.n}, ${N.key ? l ? 'вивчено' : 'ключовий' : `рівень ${l}${N.inf ? '' : ' з ' + N.max}`}${lk ? ', закрито' : ''}">${icon(labIco(id), col, N.inf ? 128 : N.key ? 92 : 62)}${N.key ? '' : `<em>${N.inf ? l || '' : `${l}/${N.max}`}</em>`}</button>`; };
  return `<div class="ptop"><div>${c ? `<strong>Вивчається: ${c.n}</strong><div class="bar"><i style="width:${Math.min(100, L.p / c.days * 100)}%"></i></div>` : '<strong>Лабораторія чекає на вибір</strong>'}</div><span class="mut">Вивчено ${tot} з 384</span>${au('lab') ? `<button data-a="opt" data-v="lab" aria-pressed="${!!G.opt.lab}">Обирати за мене: ${G.opt.lab ? 'так' : 'ні'}</button>` : auLock('lab', 'Обирати за мене')}</div>
  <div class="ptree${LT.big ? ' big' : ''}" id="ptree"><div class="pin" id="pin" style="transform:translate(${LT.x}px,${LT.y}px) scale(${LT.z})"><svg viewBox="${-TR} ${-TR} ${TR * 2} ${TR * 2}" width="${TR * 2}" height="${TR * 2}" style="left:${-TR}px;top:${-TR}px" aria-hidden="true">${TBACK}${treeEdges()}</svg>
  ${TB.map((b, i) => { const a = (-90 + i * 60 - 3) * Math.PI / 180, r = 985; return `<span class="pb" style="left:${Math.cos(a) * r | 0}px;top:${Math.sin(a) * r | 0}px;--c:${LAB[b].c}">${LAB[b].n}</span>`; }).join('')}${Object.keys(TN).map(node).join('')}</div>
  ${treeTools()}${treePanel()}</div>
  <p class="mut">Тягніть полотно, наближайте коліщам або двома пальцями. Ключовий вузол відкривають три вузли перед ним, доведені до 3-го рівня. Можна перемикатися: накопичені дні не зникають. Після переродження все вивчається спочатку.</p>`;
}
const treeTools = () => `<div class="pz"><button data-a="lz" data-v="1.35" aria-label="Наблизити">+</button><button data-a="lz" data-v="0.74" aria-label="Віддалити">−</button><button data-a="lz" data-v="all" aria-label="Показати все дерево">Усе</button><button data-a="lz" data-v="big">${LT.big ? 'Згорнути' : 'На весь екран'}</button></div>`;

// Дерево переродження: три гілки від каменя, вузол відкриває наступні після першого рівня.
const RN = {}, RA = [-90, 30, 150], RIN = '#8fd3f0';
{
  const L = [{dmg: [0, 200], crit: [-36, 350], rate: [0, 380], spec: [36, 350], boss: [-50, 545], critd: [-28, 560], rl: [-9, 580], rage: [10, 580], cd: [29, 560], dot: [50, 545], lance: [-50, 750], exec: [-29, 765], ammo: [-9, 780], long: [10, 780], first: [29, 765], mercy: [50, 750], lead: [-42, 965], twin: [-15, 965], rico: [15, 965], blast: [42, 965]},
    {hp: [0, 200], arm: [-36, 350], spike: [0, 380], heal: [36, 350], shield: [-50, 545], block: [-28, 560], weak: [-9, 580], mud: [10, 580], rep: [29, 560], mend: [50, 545], arrow: [-50, 750], last: [-29, 765], kneel: [-9, 780], tired: [10, 780], regen: [29, 765], fort: [50, 750], wrath: [-42, 965], thorn: [-15, 965], dusk: [15, 965], feast: [42, 965]},
    {gold: [0, 200], loot: [-36, 350], wall: [0, 380], lv: [36, 350], rar: [-50, 530], stone: [-28, 560], bag: [-9, 580], lab: [10, 580], xp: [29, 560], pal: [50, 530], med: [-50, 750], drop: [-29, 765], stall: [-9, 780], temper: [10, 780], born: [29, 765], seal: [50, 750], sell: [-42, 965], cost: [-15, 965], hire: [15, 965], pay: [42, 965]}];
  L.forEach((b, i) => { for (const k in b) { const a = (RA[i] + b[k][0]) * Math.PI / 180; RN[k] = [Math.cos(a) * b[k][1], Math.sin(a) * b[k][1]]; } });
}
function reBack() { // тло: сяйво гілок, грані великого каменя й уламки довкола
  const poly = (n, r, o = 0) => 'M' + Array.from({length: n}, (_, i) => { const a = (o + i * 360 / n) * Math.PI / 180; return `${Math.cos(a) * r | 0} ${Math.sin(a) * r | 0}`; }).join('L') + 'Z';
  let q = 29; const rn = () => (q = q * 16807 % 2147483647) / 2147483647, bits = [], rays = [];
  for (let i = 0; i < 200; i++) { const a = rn() * 6.283, r = 150 + Math.sqrt(rn()) * 980, x = Math.cos(a) * r | 0, y = Math.sin(a) * r | 0, w = 2 + rn() * 5, h = w * (1.4 + rn()); bits.push(`<path d="M${x} ${y - h | 0}L${x + w | 0} ${y}L${x} ${y + h | 0}L${x - w | 0} ${y}Z" opacity="${(.12 + rn() * .4).toFixed(2)}"/>`); }
  for (let i = 0; i < 6; i++) { const a = (30 + i * 60) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); rays.push(`M${c * 118 | 0} ${s * 118 | 0}L${c * 1150 | 0} ${s * 1150 | 0}`); }
  return `<defs>${RE_G.map(([, c], i) => `<radialGradient id="rg${i}"><stop offset="0" stop-color="${c}" stop-opacity=".36"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}<radialGradient id="rgh"><stop offset="0" stop-color="${RIN}" stop-opacity=".5"/><stop offset="1" stop-color="${RIN}" stop-opacity="0"/></radialGradient></defs>
  ${RA.map((d, i) => { const a = d * Math.PI / 180; return `<circle cx="${Math.cos(a) * 620 | 0}" cy="${Math.sin(a) * 620 | 0}" r="600" fill="url(#rg${i})"/>`; }).join('')}<circle r="260" fill="url(#rgh)"/><g fill="#cfeefb">${bits.join('')}</g>
  <g fill="none" stroke="#9fc4cf" stroke-opacity=".22" stroke-width="2"><path d="${poly(6, 118, 30)}" stroke-width="4"/><path d="${poly(6, 290, 30)}"/><path d="${poly(6, 480, 30)}" stroke-dasharray="4 12"/><path d="${poly(6, 690, 30)}"/><path d="${poly(6, 890, 30)}" stroke-dasharray="4 12"/><path d="${poly(6, 1150, 30)}" stroke-width="3"/><path d="${poly(6, 1176, 30)}" stroke-width="6"/><path d="${rays.join('')}"/></g>`;
}
let RBACK = '';
function reTree() {
  LT = LTS.re; if (!LT.z) LT.z = innerWidth < 620 ? .44 : .5; RBACK = RBACK || reBack();
  const R = G.re, col = k => RE_G[RE[k].g][1], lit = [], dim = [], id = LT.sel, D = RE[id];
  for (const k in RE) { const [x, y] = RE_UP[k] ? RN[RE_UP[k]] : [0, 0], [X, Y] = RN[k], mx = (x + X) / 2, my = (y + Y) / 2, z = 1 + 16 / Math.max(80, Math.hypot(mx, my)), d = `M${x | 0} ${y | 0}Q${mx * z | 0} ${my * z | 0} ${X | 0} ${Y | 0}`; if (reLock(k)) dim.push(`<path d="${d}"/>`); else lit.push(`<path d="${d}" stroke="${col(k)}" class="${re(k) ? 'go' : ''}"/>`); }
  const node = k => { const N = RE[k], l = re(k), full = l >= N.max, lk = reLock(k), can = !full && !lk && reCost(k) <= R.st, root = !RE_UP[k] || Math.hypot(...RN[k]) > 900;
    return `<button class="pn${root ? ' key' : ''}${l ? ' has' : ''}${full ? ' full' : ''}${lk ? ' lock' : ''}${can ? ' can' : ''}${id === k ? ' sel' : ''}" style="left:${RN[k][0] | 0}px;top:${RN[k][1] | 0}px;--c:${col(k)}" data-a="lsel" data-v="${k}" title="${N.n}: ${N.d(Math.max(1, l))}" aria-label="${N.n}, рівень ${l}${lk ? ', закрито' : can ? ', вистачає каменів' : ''}">${icon(REICO[k], col(k), root ? 104 : 84)}<em>${N.max > 50 ? l : `${l}/${N.max}`}</em></button>`; };
  let P = '';
  if (D) { const l = re(id), full = l >= D.max, lk = reLock(id), p = reCost(id);
    P = `<div class="lsel" style="--c:${col(id)}">${icon(REICO[id], col(id), 72)}<div><h3>${D.n}</h3><p class="mut">${RE_G[D.g][0]}, рівень ${l}${D.max > 300 ? '' : ' з ' + D.max}</p></div>
    <div class="ltx">${l ? `<p>Зараз: ${D.d(l)}</p>` : ''}${full ? '<p class="up">Найвищий рівень</p>' : `<p class="up">${l ? 'Далі' : 'Дасть'}: ${D.d(l + 1)}</p>`}${full ? '' : lk ? `<p class="dn">Закрито: спершу купіть «${RE[lk].n}»</p>` : `<button class="hot" ${R.st < p ? 'disabled' : ''} data-a="rebuy" data-v="${id}" aria-label="Купити: ${D.n}, ${stones(p)}">${l ? 'Покращити' : 'Купити'} <i class="stone"></i>${fmt(p)}</button>${R.st < p ? `<p class="mut">Бракує каменів: ${fmt(p - R.st)}</p>` : ''}`}</div></div>`; }
  return `<div class="ptree rt${LT.big ? ' big' : ''}" id="ptree"><div class="pin" id="pin" style="transform:translate(${LT.x}px,${LT.y}px) scale(${LT.z})"><svg viewBox="-1200 -1200 2400 2400" width="2400" height="2400" style="left:-1200px;top:-1200px" aria-hidden="true">${RBACK}<g class="dim">${dim.join('')}</g><g class="lit">${lit.join('')}</g></svg>
  ${RE_G.map(([n, c], i) => { const a = RA[i] * Math.PI / 180, r = i ? 965 : 890; return `<span class="pb" style="left:${Math.cos(a) * r | 0}px;top:${Math.sin(a) * r | 0}px;--c:${c}">${n}</span>`; }).join('')}<div class="rh"><i class="stone"></i><b>${fmt(R.st)}</b></div>${Object.keys(RE).map(node).join('')}</div>${treeTools()}${P}</div>
  <p class="mut">Торкніться вузла, щоб побачити, що він дає. Перший рівень відкриває наступні на гілці, блакитна цифра означає, що каменів вистачає. Полотно можна тягнути й наближати коліщам або двома пальцями. Куплене тут діє в усіх наступних життях.</p>`;
}
const ltApply = () => { const m = (LT.R - 40) * LT.z; LT.x = clamp(LT.x, -m, m); LT.y = clamp(LT.y, -m, m); const e = $('#pin'); if (e) e.style.transform = `translate(${LT.x}px,${LT.y}px) scale(${LT.z})`; };
function ltScale(k, px = 0, py = 0) { const z = clamp(LT.z * k, .16, 1.5), q = z / LT.z; LT.x = px - (px - LT.x) * q; LT.y = py - (py - LT.y) * q; LT.z = z; ltApply(); }
function ltFit() { const r = $('#ptree').getBoundingClientRect(); LT.z = Math.min(r.width, r.height) / (LT.R * 2 + 60); LT.x = LT.y = 0; ltApply(); }
{ // керування полотном: слухачі на документі, бо вміст вкладки перемальовується
  const box = e => e.target.closest && !e.target.closest('.lsel,.pz') && e.target.closest('#ptree'), rel = (e, r) => [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
  document.addEventListener('pointerdown', e => { LT.moved = 0; if (box(e)) LT.p.set(e.pointerId, [e.clientX, e.clientY, 0]); });
  document.addEventListener('pointermove', e => {
    const o = LT.p.get(e.pointerId); if (!o) return; const el = $('#ptree'); if (!el) return LT.p.clear();
    const dx = e.clientX - o[0], dy = e.clientY - o[1]; if (!LT.moved && Math.hypot(dx, dy) < 6) return; LT.moved = 1; e.preventDefault();
    if (LT.p.size === 2) { const q = [...LT.p].find(x => x[0] !== e.pointerId)[1], a = Math.hypot(o[0] - q[0], o[1] - q[1]), b = Math.hypot(e.clientX - q[0], e.clientY - q[1]); if (a > 20) ltScale(b / a, ...rel({clientX: (e.clientX + q[0]) / 2, clientY: (e.clientY + q[1]) / 2}, el.getBoundingClientRect())); }
    else { LT.x += dx; LT.y += dy; ltApply(); }
    o[0] = e.clientX; o[1] = e.clientY;
  });
  for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, e => LT.p.delete(e.pointerId));
  document.addEventListener('click', e => { if (LT.moved && box(e)) { e.stopPropagation(); e.preventDefault(); } LT.moved = 0; }, true); // тягнули — не клацали
  document.addEventListener('wheel', e => { const el = box(e); if (!el) return; e.preventDefault(); ltScale(Math.exp(-e.deltaY * .0014), ...rel(e, el.getBoundingClientRect())); }, {passive: false});
}
