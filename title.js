// ---------- головний екран: жива сцена на canvas (замок, гроза, військо в тумані, мур зі смолоскипами) ----------
const QUIP = {
  gob: ['Хто перший, той без зубів!', 'У мене на кожного щось є.'], mush: ['Випийте. Гірко лише спочатку.', 'Калюжу не переступайте. Або переступайте.'], garg: ['Я тут стою триста років. Постою ще.', 'Мур не пройдете. Я і є мур.'],
  guts: ['Вирок уже є. Лишилося виконати.', 'Станьте рівніше. Буде один замах.'], ghost: ['Я просто прийшов трохи раніше.', 'Не поспішайте. Я дочекаюся.'], imp: ['Комусь холодно? Зараз зігрію.', 'Куй залізо, поки я гарячий.'],
  mad: ['Звідси вас добре видно.', 'Ножів більше, ніж вас.'], bat: ['Хорт уже взяв слід.', 'Дві кулі. Вистачить.'], eye: ['Бачу вас усіх. Одразу.', 'Ціле око не зводжу.']
};
const still = matchMedia('(prefers-reduced-motion: reduce)'), tEl = id => document.getElementById(id), tcv = tEl('tfx'), tg = tcv.getContext('2d');
const WIN = [[0.7027, 0.4265, 0.0047, 0.0115], [0.7827, 0.4283, 0.0033, 0.013], [0.298, 0.5317, 0.006, 0.017], [0.702, 0.3635, 0.006, 0.013], [0.7333, 0.364, 0.006, 0.013], [0.5313, 0.387, 0.005, 0.012], [0.5233, 0.449, 0.005, 0.014]]; // вікна на картинці замку, частки її розміру
let TS = null, tMx = 0, tMy = 0, tmx = 0, tmy = 0;
const tcan = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const FOG = (() => { const c = tcan(320, 140), g = c.getContext('2d'); for (let i = 0; i < 16; i++) { const x = 60 + Math.random() * 200, y = 50 + Math.random() * 40, r = 30 + Math.random() * 28, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(158,199,201,.17)'); q.addColorStop(1, 'rgba(158,199,201,0)'); g.fillStyle = q; g.fillRect(0, 0, 320, 140); } return c; })();
const GLOW = (() => { const c = tcan(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,190,96,.85)'); q.addColorStop(.35, 'rgba(240,130,48,.3)'); q.addColorStop(1, 'rgba(200,80,20,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return c; })();
const shade = {}; // темні силуети ворогів, по два кадри ходи
const shadeOf = (k, i) => shade[k + i] || (shade[k + i] = (() => { const f = SPR.foe[k].fr[i], c = tcan(f.width, f.height), g = c.getContext('2d'); g.drawImage(f, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#0b171aE8'; g.fillRect(0, 0, c.width, c.height); return c; })());

function wallArt(w, h, p, gap) { // мур: gap — ширина проміжку без зубців, де стоять герої
  const up = 13, W0 = Math.ceil(w / p), H0 = Math.ceil(h / p) + up, c = tcan(W0, H0), g = c.getContext('2d'), R = (a, b) => a + Math.random() * (b - a) | 0, stone = ['#24343a', '#2a3c41', '#1f2e33', '#2f4247', '#263236'];
  const brick = (x, y, bw, bh) => { g.fillStyle = stone[R(0, 5)]; g.fillRect(x, y, bw, bh); g.fillStyle = '#ffffff14'; g.fillRect(x, y, bw, 1); g.fillStyle = '#0000003a'; g.fillRect(x, y + bh - 1, bw, 1); if (Math.random() < .25) { g.fillStyle = '#00000030'; g.fillRect(x + R(1, bw - 3), y + R(1, bh - 2), 2, 1); } };
  g.fillStyle = '#0b1417'; g.fillRect(0, up, W0, H0);
  for (let y = up + 5, r = 0; y < H0; y += 9, r++) for (let x = r % 2 ? -8 : 0; x < W0;) { const bw = R(13, 23); brick(x, y, bw - 1, 8); x += bw; }
  const sh = g.createLinearGradient(0, up, 0, H0); sh.addColorStop(0, '#05090b00'); sh.addColorStop(1, '#05090bd8'); g.fillStyle = sh; g.fillRect(0, up, W0, H0);
  g.fillStyle = '#4a6065'; g.fillRect(0, up, W0, 4); g.fillStyle = '#6d8788'; g.fillRect(0, up, W0, 1); g.fillStyle = '#070d0f'; g.fillRect(0, up + 4, W0, 2);
  for (let x = R(8, 20); x < W0; x += R(18, 34)) { g.fillStyle = '#1a272b'; g.fillRect(x, up + 1, 1, 3); }
  for (let i = 0; i < W0 / 9; i++) { g.fillStyle = Math.random() < .5 ? '#3f5a34' : '#2e4529'; const x = R(0, W0), n = R(2, 7); g.fillRect(x, up, n, 1); g.fillRect(x + 1, up + 1, Math.max(1, n - 2), R(1, 5)); }
  const mid = W0 / 2, half = gap / p / 2;
  for (let k = 0; k < 40; k++) for (const s of [-1, 1]) { const x = Math.round(mid + s * (half + 14 + k * 31) - 9); if (x < -18 || x > W0) continue; brick(x, 2, 18, up - 2); g.fillStyle = '#0b1417'; g.fillRect(x + 8, 7, 1, 6); g.fillRect(x, 7, 18, 1); g.fillStyle = '#566e72'; g.fillRect(x - 1, 0, 20, 3); g.fillStyle = '#7b9594'; g.fillRect(x - 1, 0, 20, 1); }
  return {c, p, up: up * p};
}
function titleFit() {
  const w = tcv.clientWidth, h = tcv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
  tcv.width = w * d; tcv.height = h * d;
  const m = $('#mob').getBoundingClientRect(), H = Math.max(h * 1.02, w * .8), p = w < 600 || h < 460 ? 2 : 3, old = TS || {};
  const st = Math.max(26, m.width * .15 * .5) * 1.05, top = Math.round(m.bottom - m.width * .012), span = w < 600 ? w * .445 : Math.min(w * .38, 330);
  TS = {w, h, d, H, W: H * .75, y0: h <= 460 ? -h * .3 : -h * .05, top, hero: m.width * .15, wall: wallArt(w, h - top, p, m.width + 10), p,
    torch: [w / 2 - span, w / 2 + span].map(x => ({x, y: top + Math.min(64, (h - top) * .42)})), t: old.t || 0, bolt: null, next: old.next || 2.6, flash: 0, said: old.said || 0,
    fog: Array.from({length: 9}, (_, i) => ({x: Math.random() * w * 1.4 - w * .2, y: i < 3 ? h * (.3 + Math.random() * .2) : top - h * (.02 + Math.random() * .12), s: 1.5 + Math.random() * 1.4, v: (6 + Math.random() * 12) * (i % 2 ? 1 : -1), z: i % 3})),
    rain: Array.from({length: Math.min(150, w * h / 6500 | 0)}, () => ({x: Math.random() * w, y: Math.random() * h, v: 520 + Math.random() * 420})),
    bats: Array.from({length: 9}, (_, i) => ({a: Math.random() * 7, r: 30 + Math.random() * 95, s: .5 + Math.random() * .6, f: Math.random() * 7, x: 0, c: i % 2})), away: [], ember: [],
    step: st, army: Array.from({length: Math.ceil(w / st) + 3}, (_, i) => ({x: i * st + Math.random() * st * .4, k: i % 13 === 6 ? ['chief', 'pala', 'archm'][i / 13 % 3 | 0] : ['peas', 'arch', 'peas', 'kni', 'thf', 'mage', 'pri', 'shld', 'rid', 'ram', 'bomb'][Math.random() * 11 | 0], o: Math.random() * 9, fire: i % 4 === 1}))};
  if (still.matches) drawTitle(0);
}
const ridge = x => Math.sin(x * .008) * 9 + Math.sin(x * .021 + 2) * 4;
function mkBolt(S) {
  const side = Math.random() < .5, x0 = S.w / 2 + S.W * (side ? -.36 + Math.random() * .2 : .22 + Math.random() * .16), L = [], run = (x, y, Y, n) => { const a = [[x, y]]; while (y < Y) { y += 9 + Math.random() * 17; x += (Math.random() - .5) * 30; a.push([x, y]); if (n && Math.random() < .16) run(x, y, y + 40 + Math.random() * 70, 0); } L.push({a, n}); };
  run(x0, -10, S.h * (.3 + Math.random() * .1), 1); S.bolt = {L, t: .42}; S.flash = 1;
  for (let i = 0; i < 7; i++) S.away.push({x: S.w / 2 + S.W * .11 + Math.random() * 40, y: S.y0 + S.H * .27, vx: (Math.random() - .5) * 190, vy: -30 - Math.random() * 60, f: Math.random() * 7});
  if (song) setTimeout(() => { if (scr === 'title') thunder(); }, 500);
}
const batArt = (g, x, y, f, z) => { const u = Math.sin(f) > 0 ? -1 : 1; g.fillRect(x - z, y, z * 2, z); g.fillRect(x - z * 3, y + u * z, z * 2, z); g.fillRect(x + z, y + u * z, z * 2, z); g.fillRect(x - z * 4, y + u * z * 2, z, z); g.fillRect(x + z * 3, y + u * z * 2, z, z); };
function drawTitle(dt) {
  const S = TS, g = tg; if (!S) return; S.t += dt; const t = S.t, {w, h} = S;
  tmx += (tMx - tmx) * Math.min(1, dt * 3); tmy += (tMy - tmy) * Math.min(1, dt * 3);
  const cx = -tmx * 9, cy = -tmy * 5; $('#title').style.setProperty('--cx', cx.toFixed(1) + 'px'); $('#title').style.setProperty('--cy', cy.toFixed(1) + 'px');
  if (!still.matches && (S.next -= dt) <= 0) { S.next = 7 + Math.random() * 8; mkBolt(S); $('#title h1').classList.remove('zap'); void $('#title h1').offsetWidth; $('#title h1').classList.add('zap'); }
  g.setTransform(S.d, 0, 0, S.d, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = true;
  if (S.bolt) { // блискавка
    const b = S.bolt, a = b.t > .3 ? 1 : b.t > .22 ? .25 : b.t > .12 ? .9 : b.t / .12; g.fillStyle = `rgba(196,236,244,${.34 * a})`; g.fillRect(0, 0, w, h); g.lineJoin = 'round';
    for (const [wd, c] of [[9, `rgba(150,220,255,${.18 * a})`], [2.4, `rgba(240,252,255,${a})`]]) for (const l of b.L) { g.lineWidth = l.n ? wd : wd * .5; g.strokeStyle = c; g.beginPath(); l.a.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }
    if ((b.t -= dt) <= 0) S.bolt = null;
  }
  const X = w / 2 - S.W / 2 + cx, Y = S.y0 + cy; g.globalCompositeOperation = 'lighter'; // вогні у вікнах
  WIN.forEach((q, i) => { const a = .5 + .22 * Math.sin(t * (1.1 + i * .23) + i * 2) + .1 * Math.sin(t * 9 + i * 5), x = X + q[0] * S.W, y = Y + q[1] * S.H, ww = q[2] * S.W, hh = q[3] * S.H; g.globalAlpha = a * .75; g.drawImage(GLOW, x - hh * 1.8, y - hh * 1.8, hh * 3.6, hh * 3.6); g.globalAlpha = a * .5; g.fillStyle = '#ffb457'; g.fillRect(x - ww / 2, y - hh / 2, ww, hh); });
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.fillStyle = '#0a1417'; const bz = S.p === 2 ? 1.5 : 2; // кажани кружляють над вежею
  for (const b of S.bats) { b.a += dt * b.s; batArt(g, X + S.W * .612 + Math.cos(b.a) * b.r, Y + S.H * .27 + Math.sin(b.a * 1.3) * b.r * .3, t * 13 + b.f, bz); }
  S.away = S.away.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; batArt(g, b.x, b.y, t * 17 + b.f, bz); return b.y > -20 && b.x > -20 && b.x < w + 20; });
  const fog = (z, a) => { for (const f of S.fog) if (f.z === z) { f.x += f.v * dt; const W = 320 * f.s, H = 140 * f.s; if (f.x > w + 20) f.x = -W; if (f.x < -W - 20) f.x = w; g.globalAlpha = a; g.drawImage(FOG, f.x + cx * (z + 1), f.y - H / 2, W, H); } g.globalAlpha = 1; };
  fog(0, .75);
  const base = S.top - Math.max(S.wall.up * .8, S.hero * .4), ax = cx * 1.8, fh = Math.max(26, S.hero * .5); // військо йде гребенем пагорба
  g.fillStyle = '#0d1b1f'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, base + ridge(x - ax)); g.lineTo(w, h); g.fill(); g.imageSmoothingEnabled = false;
  const span = S.army.length * S.step;
  for (const e of S.army) {
    e.x -= dt * 11; if (e.x < -40) e.x += span; const im = shadeOf(e.k, still.matches ? 0 : (t * 3.4 + e.o | 0) % 2), z = fh * (['chief', 'pala', 'archm'].includes(e.k) ? 1.5 : 1) / im.height, x = e.x + ax, y = base + ridge(e.x) + 3; g.drawImage(im, x - im.width * z / 2, y - im.height * z, im.width * z, im.height * z);
    if (e.fire) { const fx0 = x - fh * .36, fy = y - fh * 1.12 + Math.sin(t * 7 + e.o) * .8; g.fillStyle = '#0b171a'; g.fillRect(fx0, fy, 2, fh * .8); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 + .2 * Math.sin(t * 11 + e.o * 3); g.drawImage(GLOW, fx0 - fh * .7, fy - fh * .7, fh * 1.4, fh * 1.4); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffdf8a'; g.fillRect(fx0 - 1, fy - 3, 3, 4); }
  }
  g.imageSmoothingEnabled = true; fog(1, .9); fog(2, .8);
  g.strokeStyle = 'rgba(190,222,226,.2)'; g.lineWidth = 1; g.beginPath(); for (const r of S.rain) { r.y += r.v * dt; r.x -= r.v * dt * .14; if (r.y > S.top) { r.y = -20; r.x = Math.random() * w * 1.15; } g.moveTo(r.x, r.y); g.lineTo(r.x + r.v * .0035, r.y - r.v * .025); } g.stroke();
  const L = S.wall; g.imageSmoothingEnabled = false; g.drawImage(L.c, 0, S.top - L.up, L.c.width * L.p, L.c.height * L.p);
  for (const q of S.torch) { // смолоскипи
    const p = S.p, fl = .8 + .12 * Math.sin(t * 9 + q.x) + .08 * Math.sin(t * 23); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl * .9; const R = p * 62; g.drawImage(GLOW, q.x - R, q.y - R, R * 2, R * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#05090b'; g.fillRect(q.x - p * 2, q.y, p * 4, p * 9); g.fillRect(q.x - p * 4, q.y - p, p * 8, p * 3); g.fillStyle = '#6b4a2a'; g.fillRect(q.x - p, q.y + p * 2, p * 2, p * 6); g.fillStyle = '#7f8c8c'; g.fillRect(q.x - p * 3, q.y, p * 6, p);
    [['#c23a16', 3, 6], ['#f08a2a', 2, 5], ['#ffe08a', 1, 3]].forEach(([c, hw, hh], i) => { g.fillStyle = c; for (let r = 0; r < hh; r++) { const wd = Math.max(1, hw * 2 - (r * hw * 2 / hh | 0)), sw = Math.round(Math.sin(t * 12 + r * .9 + q.x) * r * .28); g.fillRect(q.x + (sw - wd / 2) * p, q.y - p * (r + 1 + (i === 0 ? 0 : 0)), wd * p, p); } });
    if (dt && Math.random() < dt * 7) S.ember.push({x: q.x, y: q.y - p * 6, vx: (Math.random() - .4) * 24, vy: -30 - Math.random() * 45, t: 1.6});
  }
  S.ember = S.ember.filter(e => { e.x += e.vx * dt; e.y += e.vy * dt; g.globalAlpha = Math.min(1, e.t); g.fillStyle = e.t > .9 ? '#ffd27a' : '#e0632a'; g.fillRect(e.x, e.y, 2, 2); return (e.t -= dt) > 0; }); g.globalAlpha = 1;
  if (dt && t - S.said > 8 && t > 3) quip(Object.keys(QUIP)[Math.random() * 9 | 0]);
}
let quipT = 0, quipN = 0;
function quip(k) { // герой підстрибує й каже щось
  const b = document.querySelector(`#mob [data-v="${k}"]`), q = $('#quip'); if (!b || !TS) return; TS.said = TS.t; const r = b.getBoundingClientRect(), L = QUIP[k];
  q.innerHTML = `<strong>${UNITS[k].n}</strong>${L[quipN++ % L.length]}`; q.hidden = false; const W = q.offsetWidth, x = clamp(r.left + r.width / 2, W / 2 + 10, innerWidth - W / 2 - 10);
  q.style.left = x + 'px'; q.style.top = r.top - 6 + 'px'; q.style.setProperty('--tip', r.left + r.width / 2 - x + 'px'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); clearTimeout(quipT); quipT = setTimeout(() => { q.hidden = true; }, 3400);
}
tEl('title').addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !still.matches) { tMx = e.clientX / innerWidth * 2 - 1; tMy = e.clientY / innerHeight * 2 - 1; } });
const titleRO = new ResizeObserver(() => { if (typeof scr !== 'undefined' && scr === 'title') { titleFit(); $('#quip').hidden = true; } }); titleRO.observe(tcv); titleRO.observe(tEl('mob'));