// ---------- табір: багаття для команди, кузня для зброї, ятка торговця для крамниці ----------
const TAB_I = {team: ['helmet', '#8fd6cc'], gear: ['sword', '#e0705c'], shop: ['coins', '#e2b04e'], dun: ['tower', '#9fb4b8'], lab: ['potion', '#b678e6'], ach: ['crown', '#f0cd62'], re: ['gem', '#8fd3f0'], set: ['gear', '#a7b5b3']};
const pixArt = (rows, pal) => { const c = tcan(rows[0].length, rows.length), g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((q, x) => { if (pal[q]) { g.fillStyle = pal[q]; g.fillRect(x, y, 1, 1); } })); return c; };
const TRADER = pixArt([
  '......kkkk......', '.....kHHHhk.....', '....kHHhhhhk....', '...kHHhddhhhk...', '...kHhddddhhk...', '...khdyddydhk...', '...khddddddhk...', '...kkhbbbbhkk...',
  '..kHhkbbbbkhhk..', '.kHhhhkbbkhhhhk.', '.kHhhhhgghhhhdk.', 'kHhhkhhgghhkhhdk', 'kHhkkhhhhhhkkhdk', 'kssk.khhhhk.kssk', '.kk.khhhhhhk.kk.', '....kdhhhhdk....'],
  {k: '#0b0812', H: '#7a5a9e', h: '#523b70', d: '#1c1228', y: '#ffd15c', b: '#cfc8ba', g: '#dba23f', s: '#c79068'});
const SMITH = pixArt([
  '................', '.....kkkkkk.....', '....kppppppk....', '...kpPPPPPppk...', '...kpkkPPkkpk...', '...kpwePPewpk...', '...kpppnnpppk...', '..kkoOOooOOokk..',
  '.kpkoOOOOOOokpk.', 'kppkooOOOOookppk', 'kpPklooOOoolkPpk', 'kpPkllooooll kpk', '.kkkllgggglllkk.', '...kllllllllk...', '...kllk..kllk...', '..kbbbk..kbbbk..'],
  {k: '#0d0907', p: '#b9764c', P: '#dc9c6c', w: '#f4eee0', e: '#241712', n: '#a35f3b', o: '#a8431a', O: '#e07428', l: '#5c3b22', g: '#c9983c', b: '#2b2523'});
const HAWK = ['Дивіться, не торкайтеся. Ну добре, торкайтеся.', 'Зброя майже нова. Попередній власник бився недовго.', 'Знижок немає. Є співчуття.', 'Беріть сьогодні. Завтра вас може не бути.', 'Кров змивається. Я перевіряв.', 'Гарантія до першого ватажка.', 'За зберігання грошей не беру. Поки що.', 'Не питайте, звідки. Питайте, скільки.'];
const SOLD = ['Мудрий вибір. Дорогий, але мудрий.', 'Приємно мати справу з живими.', 'Повернень немає. Як і тих, хто їх просив.', 'Дзвенить як слід. Дякую.'];
let CS = null, hawk = 0, sold = -1, hopK = null; // CS — сцена табору; hopK — герой, який щойно підстрибнув
const campBg = {};

const campHero = (x, u, a, i) => `<button class="ch${x === u ? ' on' : ''}${x.on ? '' : ' off'}${hopK === x.k ? ' hop' : ''}" data-a="${a}" data-v="${i}" aria-pressed="${x === u}" aria-label="${UNITS[x.k].n}, рівень ${x.lv}${x.on ? '' : ', відпочиває'}" title="${UNITS[x.k].n}" style="--d:${-(i * .37).toFixed(2)}s"><span>${pic('mon', x.k, 72)}${a === 'selg' ? pic('wep', x.w.t, 34) : ''}</span><small><i>рів. </i>${x.lv}</small>${x.sp && a === 'sel' ? `<b>+${x.sp}</b>` : ''}</button>`;
function campView(k, u, item) { // герої або товар обабіч, посередині — багаття, ковадло чи торговець
  const L = k === 'shop' ? shop().it.map(i => `<button class="cg" style="--r:${RAR[i.r].c}" data-a="look" data-v="${i.id}" aria-label="До товару: ${itemName(i)}, ${RAR[i.r].n}" title="${itemName(i)}">${pic('wep', i.t, 48)}${i.keep ? '<i class="lk"></i>' : ''}</button>`) : G.units.map((x, i) => campHero(x, u, k === 'team' ? 'sel' : 'selg', i));
  const h = Math.ceil(L.length / 2), mid = k === 'shop' ? '' : k === 'gear' ? `<img class="px it" alt="" style="--r:${RAR[item.r].c}" src="${item.j ? IMG.jew[item.j] : IMG.wep[item.t]}">` : '';
  hopK = null;
  return `<section class="camp ${k}"><canvas id="campfx" aria-hidden="true"></canvas>${k === 'shop' ? `<p class="csay" aria-live="polite">${sold >= 0 ? SOLD[sold % SOLD.length] : HAWK[(G.day + hawk) % HAWK.length]}</p>` : ''}<div class="cs l">${L.slice(0, h).join('')}</div><button class="cm" data-a="camp" data-v="${k}" aria-label="${{team: 'Багаття', gear: 'Коваль', shop: 'Торговець'}[k]}">${mid}</button><div class="cs">${L.slice(h).join('')}</div></section>`;
}
const campHit = () => { if (CS) CS.hit = 0; };
function campTap(k) { campHit(); if (HALL[k]) HALL[k].tap(); else if (k === 'shop') { hawk++; sold = -1; $('.csay').textContent = HAWK[(G.day + hawk) % HAWK.length]; } else fx.sound(k === 'gear' ? 'forge' : 'learn'); return 1; }
function campLook(id) { const c = document.querySelector(`.good [data-a=buy][data-v="${id}"]`), e = c && c.closest('.good'); if (e) { e.scrollIntoView({block: 'center', behavior: still.matches ? 'auto' : 'smooth'}); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); } return 1; }

function campFit() {
  const c = $('#campfx'); if (!c) { CS = null; return; } const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
  const k = tab, d = Math.min(2, devicePixelRatio || 1), p = w < 700 ? 2 : 3, m = $('.cm'), old = CS && CS.k === k ? CS : {t: 0, hit: 9, bits: [], amb: null}; c.width = w * d; c.height = h * d;
  CS = {...old, k, w, h, d, p, c, x: Math.round(m.offsetLeft + m.offsetWidth / 2), fl: h - p * 11, bg: campArt(k, w, h, p, Math.round(m.offsetLeft + m.offsetWidth / 2), campRise(k))}; drawCamp(0);
}
const campRise = k => { if (k === 'shop') return 0; const b = [...document.querySelectorAll('.cs.l .ch')]; return b.length ? Math.max(...b.map(x => x.offsetTop)) - Math.min(...b.map(x => x.offsetTop)) : 0; }; // задній ряд героїв стоїть далі, тож земля вища
function campArt(k, w, h, p, X, up) { // нерухоме тло, малюється раз на розмір
  const id = [k, w, h, p, X, up, HALL[k] && HALL[k].key ? HALL[k].key() : ''].join(); if (campBg.id === id) return campBg.c; const c = tcan(w, h), g = c.getContext('2d'), R = (x, y, a, b, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); }, fl = h - p * 11, gy = fl - up; g.imageSmoothingEnabled = false;
  const box = (x, y, a, b, q) => { R(x, y, a, b, q[1]); R(x, y, a, p, q[0]); R(x, y + b - p, a, p, q[2]); }, WOOD = ['#8a6240', '#5a3c26', '#2c1c12'];
  if (HALL[k]) HALL[k].art({g, R, box, w, h, p, X, fl, WOOD}); else if (k === 'team') {
    let q = g.createLinearGradient(0, 0, 0, gy); q.addColorStop(0, '#0d1b22'); q.addColorStop(.7, '#31555a'); q.addColorStop(1, '#4b7371'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w / 14; i++) R(Math.random() * w, Math.random() * gy * .4, p / 2, p / 2, Math.random() < .3 ? '#dff3ee' : '#7fa5a3');
    const mx = w * .82, my = h * .2; g.imageSmoothingEnabled = true; g.globalAlpha = .35; q = g.createRadialGradient(mx, my, 0, mx, my, p * 26); q.addColorStop(0, '#cfe9e2'); q.addColorStop(1, '#cfe9e200'); g.fillStyle = q; g.fillRect(mx - p * 26, my - p * 26, p * 52, p * 52); g.globalAlpha = 1; for (let y = -7; y <= 7; y++) { const a = Math.round(Math.sqrt(50 - y * y)); R(mx - a * p, my + y * p, a * 2 * p, p, '#dcebe2'); } R(mx - 3 * p, my - 2 * p, 3 * p, 2 * p, '#b9d0c8'); R(mx + p, my + 2 * p, 3 * p, 2 * p, '#b9d0c8'); g.imageSmoothingEnabled = false;
    const tw = (x, a, b, f) => { R(x - a / 2, gy - b, a, b, f); for (let i = 0; i < 3; i++) R(x - a / 2 + i * a * .38, gy - b - p * 4, a * .24, p * 4, f); }; tw(w * .1, p * 26, gy * .62, '#1c3439'); tw(w * .3, p * 18, gy * .48, '#234046'); tw(w * .68, p * 20, gy * .52, '#234046'); tw(w * .94, p * 28, gy * .56, '#1c3439'); R(w * .1 - p, gy - gy * .5, p * 2, p * 5, '#e2a24a'); R(w * .94, gy - gy * .42, p * 2, p * 5, '#e2a24a');
    const W = wallArt(w, gy * .4, p, 0); g.drawImage(W.c, 0, gy - gy * .3 - W.up, W.c.width * p, W.c.height * p); R(0, gy - gy * .3 - W.up, w, 0, '#000'); g.fillStyle = '#0a1518a0'; g.fillRect(0, gy - gy * .3 + p * 4, w, h);
    const tent = (x, s, a, b) => { for (let y = 0; y < 30; y++) { const r = (y * .72 + 2) * p * s; R(x - r, gy - (30 - y) * p * s, r * 2, p * s + 1, a); R(x, gy - (30 - y) * p * s, r, p * s + 1, b); if (y > 9) { const e = (y - 9) * .3 * p * s; R(x - e, gy - (30 - y) * p * s, e * 2, p * s + 1, '#0b0f0e'); } } R(x - p, gy - 35 * p * s, p * 2, p * 5 * s, '#2c1c12'); }; tent(w * .06, up ? .7 : 1, '#5c3a34', '#452a28'); tent(w * .95, up ? .7 : 1.05, '#4d4a34', '#393826'); 
    R(0, gy, w, h, '#1a2420'); R(0, gy, w, p, '#4d5f47'); for (let i = 0; i < w / 5; i++) { const x = Math.random() * w; R(x, gy - p * (1 + Math.random() * 2), p, p * 3, Math.random() < .5 ? '#3d5138' : '#55694a'); R(Math.random() * w, gy + p * 2 + Math.random() * (h - gy - p * 2), p * 2, p, '#26332c'); }
    for (const s of [-1, 1]) { box(X + s * p * 24 - p * 7, fl - p * 3, p * 14, p * 5, WOOD); R(X + s * p * 24 - s * p * 7 - p, fl - p * 3, p * 2, p * 5, '#a97f55'); }
    for (let i = -5; i <= 5; i++) box(X + i * p * 3.2 - p * 1.5, fl + p * (3 - Math.abs(i) * .3), p * 3, p * 3, ['#8a9a99', '#4f5f61', '#222d2f']);
  } else {
    const W = wallArt(w, h + 60, p, 1e5); g.drawImage(W.c, 0, -W.up - p * 7, W.c.width * p, W.c.height * p); g.fillStyle = k === 'gear' ? '#120805a0' : '#0b0710a8'; g.fillRect(0, 0, w, h);
    for (let x = p * 18; x < w; x += p * 92) { box(x, 0, p * 7, gy, WOOD); R(x + p * 6, 0, p, gy, '#2c1c12'); } box(0, 0, w, p * 5, WOOD); R(0, gy, w, h, k === 'gear' ? '#1d1613' : '#2a1b13'); R(0, gy, w, p, k === 'gear' ? '#5b4a3f' : '#7a5538'); for (let x = 0; x < w; x += p * 22) R(x, gy + p, p, h, '#0e0a08');
    if (k === 'gear') { const x = X - p * 6, y = fl - p * 6; // ковадло на колоді, піч за ковалем
      const fx0 = X - p * 1; box(fx0 - p * 24, fl - p * 50, p * 48, p * 50, ['#6a5a52', '#3a302c', '#1a1412']); for (let r = 0; r < 9; r++) for (let q = 0; q < 6; q++) R(fx0 - p * 24 + ((r % 2 ? 4 : 0) + q * 8) * p, fl - p * 50 + r * p * 5.5, p * 7, p * 4.5, ['#443833', '#3a2f2b', '#4d403a'][(r * 5 + q * 3) % 3]); box(fx0 - p * 17, 0, p * 34, fl - p * 50, ['#4d403a', '#332925', '#1a1412']); for (let r = 0; r < 24; r++) { const a = Math.min(15, 8 + r) * p; R(fx0 - a, fl - p * (34 - r), a * 2, p, '#150705'); } R(fx0 - p * 26, fl - p * 38, p * 52, p * 3, '#7d8f90'); R(fx0 - p * 26, fl - p * 36, p * 52, p, '#3b4a4d');
      box(X + p * 1, fl - p * 5, p * 18, p * 6, WOOD); R(X + p * 6, fl - p * 9, p * 8, p * 4, '#39464a'); box(X, fl - p * 14, p * 22, p * 5, ['#c7d3d3', '#6b7d80', '#39464a']); R(X - p * 4, fl - p * 13, p * 4, p * 2, '#8b9b9d');
    } else { // ятка: смугастий навіс, прилавок
      const a = p * 34, y = fl - p * 48; for (const s of [-1, 1]) box(X + s * a - p * 1.5, y, p * 3, p * 48, WOOD); for (let i = 0; i < 12; i++) { const x = X - a - p * 4 + i * (a * 2 + p * 8) / 12, b = (a * 2 + p * 8) / 12 + 1; R(x, y - p * 6, b, p * 10, i % 2 ? '#c9b994' : '#7e2430'); R(x, y - p * 6, b, p, i % 2 ? '#efe2bf' : '#b03a44'); R(x + p, y + p * 4, b - p * 2, p * 2, i % 2 ? '#9d8f6d' : '#591722'); } R(X - a, y + p * 6, a * 2, p * 42, '#07040acc');
    }
  }
  campBg.id = id; campBg.c = c; return c;
}
function campFire(g, x, y, s, t, W) { // вогонь із трьох шарів: W — півширина в пікселях
  for (const [c, hw, hh] of [['#a82c12', W, W * 2.3], ['#ef7d22', W * .7, W * 1.75], ['#ffd873', W * .38, W * 1.05]]) for (let r = 0; r < hh; r++) { const q = r / hh, wd = Math.max(1, Math.round(hw * 2 * Math.sqrt(1 - q) * (.86 + .14 * Math.sin(t * 13 + r * 1.3)))), sw = Math.round(Math.sin(t * 7 + r * .55 + x) * q * W * .55); g.fillStyle = c; g.fillRect(Math.round(x + (sw - wd / 2) * s), Math.round(y - (r + 1) * s), wd * s, s); }
}
function drawCamp(dt) {
  const S = CS; if (!S || !S.c.isConnected || $('#base').scrollTop > S.c.parentNode.offsetTop + S.h) return; const g = S.c.getContext('2d'), {w, h, p, x: X, fl, k} = S; S.t += dt; S.hit += dt; const t = S.t, hot = S.hit < .9;
  g.setTransform(S.d, 0, 0, S.d, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.drawImage(S.bg, 0, 0);
  const glow = (x, y, r, a) => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.imageSmoothingEnabled = true; g.drawImage(GLOW, x - r, y - r, r * 2, r * 2); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }, spark = (x, y, v, n) => { for (let i = 0; i < n; i++) S.bits.push({x, y, vx: (Math.random() - .5) * v, vy: -Math.random() * v * .8, t: .5 + Math.random() * .7, g: 1}); };
  if (HALL[k]) HALL[k].draw({S, g, dt, t, w, h, p, X, fl, hot, glow, spark}); else if (k === 'team') {
    if (!S.amb) S.amb = Array.from({length: 5}, (_, i) => ({x: Math.random(), y: .35 + Math.random() * .45, v: (.008 + Math.random() * .014) * (i % 2 ? 1 : -1), s: 1.2 + Math.random()}));
    for (const f of S.amb) { f.x += f.v * dt; if (f.x > 1.1) f.x = -.5; if (f.x < -.5) f.x = 1.1; g.globalAlpha = .55; g.imageSmoothingEnabled = true; g.drawImage(FOG, f.x * w, f.y * h - 60, 320 * f.s, 120 * f.s); g.imageSmoothingEnabled = false; g.globalAlpha = 1; }
    g.fillStyle = '#0a1417'; for (let i = 0; i < 4; i++) batArt(g, w * .82 + Math.cos(t * .5 + i * 1.7) * p * (18 + i * 8), h * .2 + Math.sin(t * .8 + i * 2) * p * 7, t * 13 + i, p * .7);
    glow(X, fl - p * 8, h * (1.05 + .05 * Math.sin(t * 8)) * (hot ? 1.2 : 1), .8); glow(X, fl + p, w * .42, .3);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { g.fillStyle = i < 3 ? '#3a2114' : '#5d3a22'; g.fillRect(X + s * (8 - i * 1.6) * p, fl + p * 2 - i * p * .7, p * 2, p * 2); }
    campFire(g, X, fl + p * 2, p, t, hot ? 11 : 8); if (dt && Math.random() < dt * 9) S.bits.push({x: X + (Math.random() - .5) * p * 10, y: fl - p * 12, vx: (Math.random() - .5) * 26, vy: -30 - Math.random() * 40, t: 1.8}); if (S.hit === dt) spark(X, fl - p * 8, 170, 26);
  } else if (k === 'gear') {
    const fx0 = X - p * 1, T = hot ? .3 : 1.5, c = (t % T) / T, up = c < .72 ? Math.sin(Math.min(1, c / .6) * Math.PI / 2) : 1 - (c - .72) / .28; g.save(); g.beginPath(); g.rect(fx0 - p * 15, fl - p * 34, p * 30, p * 24); g.clip(); campFire(g, fx0 - p * 7, fl - p * 10, p, t, 7); campFire(g, fx0 + p * 6, fl - p * 10, p, t + 3, 8); g.restore(); glow(fx0, fl - p * 18, p * 58 * (hot ? 1.15 : 1), .75 + .08 * Math.sin(t * 9)); glow(fx0, fl, w * .4, .2);
    g.drawImage(S.bg, X - p * 5, fl - p * 15, p * 28, p * 17, X - p * 5, fl - p * 15, p * 28, p * 17); const z = p * 1.75, sx = X - p * 34, sy = fl - z * 16 + p * 2; g.drawImage(SMITH, sx, sy + (up < .2 ? p * .7 : 0), z * 16, z * 16);
    g.save(); g.translate(sx + z * 13.5, sy + z * 9.5); g.rotate(-.42 - up * 1.05); g.fillStyle = '#0d0907'; g.fillRect(-p, -p * 2, p * 20, p * 4); g.fillStyle = '#8a6240'; g.fillRect(0, -p, p * 18, p * 2); g.fillStyle = '#0d0907'; g.fillRect(p * 14, -p * 6, p * 9, p * 12); g.fillStyle = '#9fb0b3'; g.fillRect(p * 15, -p * 5, p * 7, p * 10); g.fillStyle = '#dbe6e6'; g.fillRect(p * 15, -p * 5, p * 2, p * 10); g.restore();
    if (dt && S.pc > c) { spark(X + p * 8, fl - p * 15, hot ? 260 : 130, hot ? 16 : 7); S.zap = .12; } S.pc = c; if ((S.zap = (S.zap || 0) - dt) > 0) glow(X + p * 8, fl - p * 15, p * 26, .9);
  } else {
    const z = p * 2.1, bob = Math.sin(t * 1.8) * p * .6, y = fl - p * 14; glow(X, y - p * 14, p * 46, .5); g.drawImage(TRADER, X - z * 8, y - z * 12.6 + bob - (hot ? Math.sin(S.hit / .9 * Math.PI) * p * 3 : 0), z * 16, z * 16);
    if (Math.sin(t * .9) > .985) { g.fillStyle = '#1c1228'; g.fillRect(X - z * 2, y - z * 7.6 + bob, z * 4, z); }
    const a = p * 38, B = (x, yy, ww, hh, f) => { g.fillStyle = f; g.fillRect(x, yy, ww, hh); }; B(X - a, y, a * 2, p * 14, '#5a3c26'); B(X - a - p * 2, y, a * 2 + p * 4, p * 3, '#8a6240'); B(X - a - p * 2, y, a * 2 + p * 4, p, '#b98a5a'); B(X - a, y + p * 3, a * 2, p, '#2c1c12'); for (let x = X - a + p * 12; x < X + a; x += p * 13) B(x, y + p * 4, p, p * 10, '#33200f');
    for (let i = 0; i < 7; i++) { const cx0 = X + p * (18 + (i % 4) * 3 + (i > 3 ? 1.5 : 0)), cy0 = y - p * (2 + (i > 3 ? 2 : 0)); B(cx0, cy0, p * 3, p * 2, '#7a5320'); B(cx0, cy0, p * 3, p, '#f0c25e'); } if (Math.sin(t * 2.2) > .6) { B(X + p * 24, y - p * 6, p, p * 3, '#fff4c8'); B(X + p * 23, y - p * 5, p * 3, p, '#fff4c8'); }
    for (const s of [-1, 1]) { const lx = X + s * p * 27 + Math.sin(t * 1.3 + s) * p, ly = fl - p * 38; B(lx, ly - p * 6, p, p * 6, '#0b0812'); B(lx - p * 2.5, ly, p * 6, p * 7, '#1a120c'); B(lx - p * 1.5, ly + p, p * 4, p * 5, '#ffc45c'); B(lx - p * .5, ly + p * 2, p * 2, p * 3, '#fff0b8'); glow(lx, ly + p * 3, p * 32, .7 + .1 * Math.sin(t * 7 + s)); }
    if (S.hit === dt && dt) spark(X + p * 22, y - p * 4, 130, 14);
  }
  S.bits = S.bits.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (b.g) b.vy += 330 * dt; if (b.g && b.y > fl + p * 4) b.t = 0; g.globalAlpha = Math.max(0, Math.min(1, b.t * 2)); g.fillStyle = b.c || (b.t > .5 ? '#ffe29a' : '#ee7a2a'); g.fillRect(b.x, b.y, p * .8, p * .8); return (b.t -= dt) > 0; }); g.globalAlpha = 1;
}
new ResizeObserver(() => { if (typeof scr !== 'undefined' && scr === 'base') campFit(); }).observe(document.getElementById('base'));