// ---------- задній фон: небо й погода в бою, живий замок за меню; настрій залежить від дня ----------
// s — небо згори донизу, c — хмари (тінь, світло), f — далекі гори, n — замок удалині, tint — відтінок каменю, a — його сила, w — погода, fog — густота туману
const MOOD = {
  rain:  {s: ['#1d2f35', '#47686d', '#7fa3a3'], c: ['#2a4046', '#486267'], f: '#3f5c61', n: '#2b4348', tint: '60,110,120', a: .08, w: 'rain', num: 46, fog: 1},
  mist:  {s: ['#22322a', '#4c6a56', '#93ad84'], c: ['#33483c', '#58745f'], f: '#48634f', n: '#30483a', tint: '80,130,70', a: .2, w: 'mote', num: 26, fog: 1.7},
  moon:  {s: ['#0a1230', '#1d3260', '#48699a'], c: ['#17264a', '#334d7c'], f: '#24395f', n: '#172848', tint: '40,70,170', a: .24, w: '', num: 0, fog: .6, moon: ['#f2f0dc', '#c9cbbd', '#9fb4ea'], stars: 1},
  storm: {s: ['#130f22', '#33294c', '#64587e'], c: ['#211a34', '#43375f'], f: '#352b4d', n: '#231b36', tint: '70,50,130', a: .2, w: 'rain', num: 90, fog: .9, bolt: 1},
  blood: {s: ['#1c0509', '#5c1216', '#b8422c'], c: ['#33090e', '#7a201f'], f: '#54151a', n: '#320c11', tint: '170,30,24', a: .22, w: 'ember', num: 40, fog: .7, moon: ['#ff8a5e', '#c9402f', '#ff4a30']},
  snow:  {s: ['#3a4c5e', '#7a92a4', '#c3d3da'], c: ['#5c7284', '#93a9b7'], f: '#758c9c', n: '#526879', tint: '150,190,220', a: .2, w: 'snow', num: 80, fog: .8},
  dusk:  {s: ['#2a1c3c', '#85465a', '#eda05c'], c: ['#4b2c4c', '#a85c58'], f: '#6b3d52', n: '#43283f', tint: '200,110,50', a: .16, w: 'leaf', num: 20, fog: .5, moon: ['#ffe3a0', '#f4b25e', '#ffb45a']}
};
const MOODS = ['blood', 'rain', 'mist', 'moon', 'storm', 'blood', 'snow', 'dusk', 'mist', 'storm']; // кожен п'ятий день, із ватажком, небо криваве
const moodOf = d => MOODS[d % 10];
const SX = 94, SKYH = 45, PUDS = [[168, 112, 22], [262, 206, 30], [352, 96, 17], [414, 164, 27], [222, 160, 13], [330, 246, 20]];
const hexN = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const lerpC = (a, b, q) => { const A = hexN(a), C = hexN(b); return '#' + A.map((x, i) => Math.round(x + (C[i] - x) * q).toString(16).padStart(2, '0')).join(''); };
const rowDisc = (g, x, y, rx, ry, c) => { g.fillStyle = c; for (let r = -ry; r <= ry; r++) { const a = Math.round(Math.sqrt(1 - (r / (ry + .4)) ** 2) * rx); g.fillRect(Math.round(x) - a, Math.round(y) + r, a * 2 + 1, 1); } };
const skyC = {};
function skyArt(k) {
  if (skyC[k]) return skyC[k]; const m = MOOD[k], w = W - SX, o = skyC[k] = {m, win: []}; let sd = 11; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  { const c = o.sky = tcan(w, SKYH), g = c.getContext('2d'); // сходинки кольору з піксельним переходом
    for (let y = 0; y < SKYH; y++) { const q = Math.min(1, y / 36) * 8, i = q | 0, col = n => n < 4 ? lerpC(m.s[0], m.s[1], n / 4) : lerpC(m.s[1], m.s[2], Math.min(1, (n - 4) / 4)); g.fillStyle = col(i); g.fillRect(0, y, w, 1); if (q - i > .5) { g.fillStyle = col(i + 1); for (let x = y % 2; x < w; x += 2) g.fillRect(x, y, 1, 1); } }
    if (m.moon) { const X = 181, Y = 14, h = g.createRadialGradient(X, Y, 6, X, Y, 46), t = hexN(m.moon[2]).join(); h.addColorStop(0, `rgba(${t},.6)`); h.addColorStop(.4, `rgba(${t},.2)`); h.addColorStop(1, `rgba(${t},0)`); g.fillStyle = h; g.fillRect(0, 0, w, SKYH); rowDisc(g, X, Y, 11, 11, m.moon[1]); rowDisc(g, X - 1, Y - 1, 10, 10, m.moon[0]); for (const [a, b, q] of [[-4, -3, 2], [3, 2, 3], [-2, 5, 1], [4, -5, 1]]) rowDisc(g, X + a, Y + b, q, q, m.moon[1]); } }
  o.cl = [0, 1].map(j => { const c = tcan(W, 26), g = c.getContext('2d'), n = j ? 7 : 9; for (let i = 0; i < n; i++) { const x = r() * W, y = j ? 3 + r() * 5 : 8 + r() * 8, L = 18 + r() * 26; for (const [dy, cc] of [[0, m.c[1]], [2, m.c[0]]]) { let sv = sd; for (let b = 0; b < 6; b++) { const bx = x + (r() - .5) * L * 1.6, rx = 7 + r() * L * .5, ry = 1 + r() * (j ? 4 : 3) | 0; for (const e of [-W, 0, W]) rowDisc(g, bx + e, y + dy, rx - dy, ry, cc); } if (!dy) sd = sv; } } return c; });
  { const c = o.far = tcan(w, SKYH), g = c.getContext('2d'), R = (x, y, a, b, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), a, b); };
    for (let x = 0; x < w; x++) { const y = 26 + Math.sin(x * .031 + 1) * 4 + Math.sin(x * .083) * 2 + Math.abs((x * 7 % 13) - 6) * .2; R(x, y, 1, SKYH, m.f); R(x, y, 1, 1, lerpC(m.f, m.s[2], .35)); }
    const tw = (x, wd, h, cap) => { R(x, 34 - h, wd, h, m.n); R(x - 1, 34 - h, wd + 2, 2, m.n); if (cap) for (let i = 0; i < cap; i++) { const q = Math.max(1, Math.round((wd + 3) * (1 - i / cap))); R(x + wd / 2 - q / 2, 34 - h - i, q, 1, m.n); } else for (let i = 0; i <= wd; i += 3) R(x - 1 + i, 32 - h, 2, 2, m.n); };
    // чужий замок на горі: звідти приходять загарбники
    R(288, 24, 74, 12, m.n); [[288, 9, 14, 0], [300, 6, 19, 8], [311, 13, 17, 0], [317, 5, 25, 7], [330, 7, 16, 9], [341, 8, 21, 8], [354, 9, 12, 0]].forEach(q => tw(...q));
    o.win = [[302, 19], [315, 21], [319, 13], [333, 22], [344, 17], [344, 23], [291, 23], [357, 25], [321, 21], [308, 27]];
    [[24, 6, 11, 7], [63, 5, 8, 0], [128, 6, 13, 8], [170, 4, 9, 6]].forEach(q => tw(...q)); }
  { const c = o.wall = tcan(w, SKYH), g = c.getContext('2d'), R = (x, y, a, b, f) => { g.fillStyle = f; g.fillRect(x, y, a, b); }, k0 = lerpC(m.n, '#0a1114', .55), k1 = lerpC(m.f, '#1a2528', .35);
    for (let x = -4; x < w; x += 12) { R(x, 31, 8, 14, k0); R(x + 8, 35, 4, 10, k0); R(x, 31, 8, 1, k1); R(x + 8, 35, 4, 1, lerpC(k0, k1, .5)); if (m.w === 'snow') { R(x, 30, 8, 2, '#dfeaee'); R(x + 8, 35, 4, 1, '#c2d3db'); } } R(0, 43, w, 2, '#070c0e'); }
  { const c = o.gr = tcan(W, H), g = c.getContext('2d'); g.drawImage(bg, 0, 0); g.globalCompositeOperation = 'overlay'; g.fillStyle = `rgba(${m.tint},${Math.min(1, m.a * 1.7)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(${m.tint},${m.a * .25})`; g.fillRect(SX, SKYH, W, H);
    if (m.w === 'snow') for (let y = 44, j = 0; y < H; y += 11, j++) for (let i = 0; i < 26; i++) { const x = SX + 4 + r() * (W - SX), n = 2 + r() * 9 | 0; g.fillStyle = r() < .5 ? '#c9d9e0' : '#a3b8c4'; g.fillRect(x | 0, y, n, 1); if (r() < .35) { g.fillStyle = '#dbe7ec'; g.fillRect(x + 1 | 0, y - 1, n - 1, 1); } }
    if (m.w === 'leaf') for (let i = 0; i < 130; i++) { g.fillStyle = ['#8a4a24', '#a8662c', '#6b2f22'][i % 3]; g.fillRect(SX + r() * (W - SX) | 0, 50 + r() * (H - 52) | 0, 2, 1); }
    if (k === 'blood') { const q = g.createLinearGradient(0, SKYH, 0, 130); q.addColorStop(0, 'rgba(200,50,30,.22)'); q.addColorStop(1, 'rgba(200,50,30,0)'); g.fillStyle = q; g.fillRect(SX, SKYH, W, 90); } }
  return o;
}
const SC = {c: 0, k: '', next: 4, bolt: null, fl: 0, crow: [], lights: 0};
function mkSkyBolt() { const x0 = 20 + Math.random() * 340, L = []; let x = x0, y = 0; while (y < 30) { const n = 1 + Math.random() * 3 | 0, d = Math.random() < .5 ? -1 : 1; for (let i = 0; i < n; i++) L.push([x += d, y, 1]); const h = 1 + Math.random() * 3 | 0; L.push([x, y, h]); if (Math.random() < .22) { let a = x, b = y; for (let i = 0; i < 6; i++) L.push([a += d, b += Math.random() < .6 ? 1 : 0, 1]); } y += h; } SC.bolt = {L, t: .4, x: x0}; if (song) setTimeout(() => { if (scr === 'battle' && !paused) thunder(); }, 600); }
function drawScene() { // малюється замість нерухомого тла, до будівель і ворогів
  const k = moodOf(B.day), o = skyArt(k), m = o.m, t = calm ? 0 : clock, dt = calm ? 0 : clamp(clock - SC.c, 0, .05); SC.c = clock;
  if (SC.b !== B) { SC.b = B; SC.k = k; SC.zn = 0; SC.next = 3 + Math.random() * 3; SC.bolt = null; SC.fl = 0; SC.lights = 9; SC.crow = [22, 71, 129, 178, 226, 263, 370].map((x, i) => ({x, y: 28, h: x, s: 0, d: i % 2 ? 1 : -1, w: 0})); }
  if (m.bolt && !calm && (B.zapN || 0) !== SC.zn) { SC.zn = B.zapN || 0; if (SC.zn) mkSkyBolt(); }
  const b = SC.bolt; SC.fl = b ? (b.t > .3 ? 1 : b.t > .22 ? .2 : b.t > .12 ? .7 : b.t / .17) : 0; if (b && (b.t -= dt) <= 0) SC.bolt = null;
  cx.drawImage(o.gr, 0, 0); cx.save(); cx.beginPath(); cx.rect(SX, 0, W - SX, SKYH); cx.clip(); cx.translate(SX, 0); const R = (x, y, w, h, f) => { cx.fillStyle = f; cx.fillRect(Math.round(x), Math.round(y), w, h); };
  cx.drawImage(o.sky, 0, 0);
  if (m.stars) for (let i = 0; i < 46; i++) { const a = .35 + .5 * Math.sin(t * (1 + i % 5 * .4) + i * 2.1); if (a > .1) { cx.globalAlpha = a; R(i * 83 % 386, i * 37 % 25, 1, 1, i % 6 ? '#cfe0ff' : '#ffe9b8'); } } cx.globalAlpha = 1;
  if (m.stars && t % 9 < .5) { const q = t % 9 * 2, x = 330 - (t / 9 | 0) * 67 % 200; cx.globalAlpha = 1 - q; for (let i = 0; i < 9; i++) R(x - q * 60 + i, 3 + q * 14 - i * .25, 1, 1, '#e8f0ff'); cx.globalAlpha = 1; } // падуча зоря
  const roll = (c, v, y, a) => { const x = Math.round(t * v % W); cx.globalAlpha = a; cx.drawImage(c, -x, y); cx.drawImage(c, W - x, y); cx.globalAlpha = 1; };
  roll(o.cl[0], 2.2, 0, m.moon ? .6 : .85);
  if (SC.fl) { cx.globalAlpha = SC.fl * .5; R(0, 0, 400, SKYH, '#cfd4ff'); cx.globalAlpha = 1; if (SC.bolt) for (const [x, y, h] of SC.bolt.L) { cx.globalAlpha = SC.fl * .4; R(x - 1, y, 3, h, '#a9b4ff'); cx.globalAlpha = SC.fl; R(x, y, 1, h, '#ffffff'); } cx.globalAlpha = 1; }
  cx.drawImage(o.far, 0, 0); roll(o.cl[1], 5, -4, .8);
  o.win.forEach(([x, y], i) => { const a = Math.sin(t * (1.3 + i * .21) + i * 2.4); if (a > -.75) { cx.globalAlpha = .65 + .35 * a; R(x, y, 1, 2, '#ffb95a'); cx.globalAlpha = 1; } });
  // смолоскипи загонів, що ще в дорозі: їх меншає з кожною хвилею
  const want = B.over ? 0 : Math.min(9, B.waves - B.wave) * 3; SC.lights += (want - SC.lights) * Math.min(1, dt * 1.5);
  for (let i = 0; i < SC.lights - .3; i++) { const x = 372 - (i * 14.3 + t * 1.6) % 372, y = 28 + Math.sin(x * .031 + 1) * 3 + (i * 5 % 3) + (Math.sin(t * 5 + i) > 0 ? 0 : 1), fl = Math.sin(t * 13 + i * 4) > .2; cx.globalAlpha = .28; R(x - 2, y - 3, 5, 5, '#ff8a2a'); cx.globalAlpha = 1; R(x, y - 1, 1, 3, '#0a1012'); R(x, y - (fl ? 3 : 2), 1, fl ? 2 : 1, '#ffd070'); R(x + 1, y, 2, 3, '#0a1012'); }
  if (k !== 'storm') for (let i = 0; i < 5; i++) { const a = t * (.35 + i * .06) + i * 1.9; cx.fillStyle = '#0b1216'; batArt(cx, Math.round(322 + Math.cos(a) * (26 + i * 9)), Math.round(10 + Math.sin(a * 1.4) * 6), t * 13 + i, 1); }
  cx.drawImage(o.wall, 0, 0);
  if (k === 'mist' || k === 'storm') for (let i = 0; i < 6; i++) if (Math.sin(t * .6 + i * 1.7) > .1 && (t * 1.1 + i * .7) % 3 > .14) { const x = i * 12 * 5 + 17; R(x, 37, 1, 1, '#ffe45a'); R(x + 2, 37, 1, 1, '#ffe45a'); } // хтось дивиться з-за муру
  // ворони на зубцях злітають від грому й струсу, потім вертаються
  const scare = shake > 2.4 || SC.fl > .9; for (const c of SC.crow) {
    if (!c.s && scare && Math.random() < .5) { c.s = 1; c.w = 5 + Math.random() * 6; c.vx = (Math.random() - .5) * 60; }
    if (c.s === 1) { c.x += c.vx * dt; c.y -= 22 * dt; if ((c.w -= dt) <= 0) { c.s = 2; c.x = c.h + (Math.random() < .5 ? -60 : 60); c.y = -6; } }
    if (c.s === 2) { const q = Math.min(1, dt * 1.7); c.x += (c.h - c.x) * q; c.y += (28 - c.y) * q; if (Math.abs(c.x - c.h) < 1 && c.y > 27.2) { c.s = 0; c.x = c.h; c.y = 28; } }
    if (c.s) { cx.fillStyle = '#05080a'; batArt(cx, Math.round(c.x), Math.round(c.y), t * 20 + c.h, 1); } else { const pk0 = Math.sin(t * 1.3 + c.h) > .86, d = Math.sin(t * .4 + c.h * 3) > 0 ? 1 : -1; R(c.x - 2, 28, 4, 2, '#05080a'); R(c.x + (d > 0 ? 1 : -3), pk0 ? 29 : 27, 2, 2, '#05080a'); R(c.x + (d > 0 ? 3 : -4), pk0 ? 30 : 28, 1, 1, '#c98a3a'); R(c.x - (d > 0 ? 3 : -2), 29, 1, 1, '#05080a'); R(c.x - 1, 30, 1, 1, '#05080a'); }
  }
  cx.restore();
  for (let i = 0; i < 40; i++) { const x = SX + 6 + i * 9.6 + i * 7 % 5, h = 3 + i * 5 % 4, sw = Math.sin(t * 1.8 + x * .05) * 1.4 + (k === 'storm' ? 1.4 : 0); cx.fillStyle = i % 3 ? '#26352a' : '#3a4a33'; for (let j = 0; j < h; j++) cx.fillRect(Math.round(x + sw * j / h), 49 - j, 1, 1); } // трава під муром
  // калюжі: брижі від дощу, відблиск неба й блискавки
  PUDS.forEach(([x, y, a], i) => { const px = (X, Y, w, f) => { cx.fillStyle = f; cx.fillRect(Math.round(X), Math.round(Y), w, 1); };
    cx.globalAlpha = .5; px(x - a * .5 + Math.sin(t * .8 + i) * 3, y - 2, a * .5 | 0, m.s[2]); px(x + Math.sin(t * .6 + i * 2) * 4, y + 2, a * .35 | 0, m.s[2]); if (m.moon) { px(x - 2, y - 1, 5, m.moon[0]); px(x - 3 + Math.sin(t * 2) * 1.5, y, 6, m.moon[0]); }
    if (SC.fl) { cx.globalAlpha = SC.fl * .5; cx.fillStyle = '#d6dcff'; cx.beginPath(); cx.ellipse(x, y, a * .8, a * .22, 0, 0, 7); cx.fill(); }
    if (m.w === 'rain') for (let j = 0; j < 3; j++) { const q = (t * 1.4 + j / 3 + i * .17) % 1, n = Math.floor(t * 1.4 + j / 3 + i * .17), X = x + ((n * 31 + j * 17) % 100 / 50 - 1) * a * .55, Y = y + ((n * 13 + j * 7) % 10 / 5 - 1) * a * .1, z = 1 + q * 5; cx.globalAlpha = .7 * (1 - q); px(X - z * .6, Y - z * .3, z * 1.2 | 0, '#b9d3d4'); px(X - z * .6, Y + z * .3, z * 1.2 | 0, '#b9d3d4'); px(X - z, Y, 1, '#b9d3d4'); px(X + z, Y, 1, '#b9d3d4'); }
    cx.globalAlpha = 1; });
}
function weather() { // туман і негода поверх поля
  const k = moodOf(B.day), m = MOOD[k], x = calm ? 0 : clock * 7 % W, z = calm ? 200 : clock * 12 % W;
  cx.save(); cx.beginPath(); cx.rect(GATE + 4, 0, W, H); cx.clip(); cx.globalAlpha = Math.min(1, .5 * m.fog); cx.drawImage(fog, Math.round(-x), 20); cx.drawImage(fog, Math.round(W - x), 20);
  cx.globalAlpha = Math.min(1, .42 * m.fog); cx.drawImage(fog, Math.round(-z), 158); cx.drawImage(fog, Math.round(W - z), 158); cx.restore();
  if (SC.fl) { cx.fillStyle = `rgba(200,206,255,${SC.fl * .13})`; cx.fillRect(0, 0, W, H); }
  if (B.raging > 0) { const q = cx.createRadialGradient(W / 2, H / 2, 130, W / 2, H / 2, 290); q.addColorStop(0, 'rgba(255,70,20,0)'); q.addColorStop(1, `rgba(255,70,20,${.24 + (calm ? 0 : Math.sin(clock * 6) * .05)})`); cx.fillStyle = q; cx.fillRect(0, 0, W, H); } // поле багровіє під час люті
  if (calm) return; const n = m.num, t = clock;
  if (m.w === 'rain') { const sl = k === 'storm' ? .42 : .16; cx.fillStyle = 'rgba(176,205,206,.2)'; for (let i = 0; i < n; i++) { const v = 250 + i * 37 % 120, y = (t * v + i * 71) % (H + 20) - 10, X = ((i * 97 + 40 - y * sl) % W + W) % W; cx.fillRect(Math.round(X), Math.round(y), 1, 5); if (k === 'storm') cx.fillRect(Math.round(X) - 1, Math.round(y) + 3, 1, 3); } }
  else if (m.w === 'snow') for (let i = 0; i < n; i++) { const v = 16 + i * 7 % 22, y = (t * v + i * 53) % (H + 8) - 4, X = ((i * 83 + Math.sin(t * .8 + i) * 9 - t * 7) % W + W) % W, s = i % 5 ? 1 : 2; cx.fillStyle = i % 3 ? 'rgba(235,244,248,.75)' : 'rgba(235,244,248,.4)'; cx.fillRect(Math.round(X), Math.round(y), s, s); }
  else if (m.w === 'ember') for (let i = 0; i < n; i++) { const q = (t * (.09 + i % 7 * .02) + i * .173) % 1, X = ((i * 89 + Math.sin(t * 1.3 + i) * 10 + q * 40) % W + W) % W; cx.globalAlpha = Math.min(1, (1 - q) * 1.6, q * 6) * .8; cx.fillStyle = i % 3 ? '#ff7a30' : '#ffd070'; cx.fillRect(Math.round(X), Math.round(H - q * (H + 10)), 1, i % 4 ? 1 : 2); }
  else if (m.w === 'leaf') for (let i = 0; i < n; i++) { const q = t * (22 + i * 5 % 18) + i * 61, X = W - q % (W + 20), y = (i * 47 % H) + Math.sin(t * 1.6 + i * 2) * 14, f = Math.sin(t * 6 + i) > 0; cx.fillStyle = ['#c9702c', '#8f3d22', '#dca04a'][i % 3]; cx.fillRect(Math.round(X), Math.round(y), f ? 3 : 2, f ? 1 : 2); }
  else if (m.w === 'mote') for (let i = 0; i < n; i++) { const a = Math.sin(t * (1 + i % 4 * .3) + i * 2); if (a < .1) continue; const X = SX + ((i * 71 + Math.sin(t * .3 + i) * 22 + t * 3) % (W - SX)), y = 60 + i * 59 % 200 + Math.sin(t * .7 + i * 3) * 8; cx.globalAlpha = a * .25; cx.fillStyle = '#c8ff7a'; cx.fillRect(Math.round(X) - 1, Math.round(y) - 1, 3, 3); cx.globalAlpha = a; cx.fillRect(Math.round(X), Math.round(y), 1, 1); }
  cx.globalAlpha = 1;
}

// ---------- замок за меню: та сама картинка, але з туманом, вогнями у вікнах, негодою й кажанами ----------
const BK = {t: 0, s: '', acc: 0, next: 5, bolt: 0, fog: Array.from({length: 8}, (_, i) => ({x: Math.random(), y: .12 + i * .115, v: (.008 + Math.random() * .012) * (i % 2 ? 1 : -1), s: 1.1 + Math.random() * .8}))};
function drawBack(dt) {
  const box = $('#back'), on = scr === 'base' || scr === 'battle' || scr === 'result'; if (box.hidden === on) box.hidden = !on; if (!on || !G) return;
  const c = box.children[1], im = box.children[0], w = innerWidth, h = innerHeight, k = moodOf(scr === 'battle' && B ? B.day : scr === 'result' && res ? res.day || G.day : G.day), m = MOOD[k], lost = scr === 'result' && !res.win, id = [w, h, scr, k, lost].join();
  const z = Math.max(w / 3, h / 4) * 1.08, iw = 3 * z, ih = 4 * z;
  if (BK.s !== id) { BK.s = id; c.width = Math.ceil(w / 2); c.height = Math.ceil(h / 2); im.style.width = iw + 'px'; im.style.height = ih + 'px'; box.className = scr + (lost ? ' lost' : ''); box.children[2].style.background = `rgba(${lost ? '150,20,12' : m.tint},${lost ? .8 : Math.min(.45, m.a * 2)})`; BK.acc = 1; }
  const sc = scr === 'base' ? $('#base').scrollTop : 0, mv = still.matches ? 0 : 1; BK.t += dt * mv; BK.acc += dt; if (BK.acc < 1 / 32) return; const d = Math.min(.1, BK.acc) * mv, t = BK.t; BK.acc = 0;
  const ix = (w - iw) / 2 + Math.sin(t * .11) * iw * .012 * mv, iy = Math.max(h - ih, (h - ih) * (scr === 'base' ? .4 : .26) - Math.min(sc * .07, 90) + Math.sin(t * .17) * 5 * mv);
  im.style.transform = `translate3d(${ix.toFixed(1)}px,${iy.toFixed(1)}px,0)`;
  const g = c.getContext('2d'); g.setTransform(.5, 0, 0, .5, 0, 0); g.clearRect(0, 0, w, h);
  if (m.bolt && mv && !lost && scr === 'base' && (BK.next -= d) <= 0) { BK.next = 9 + Math.random() * 9; BK.bolt = .4; }
  if (BK.bolt > 0) { const a = BK.bolt > .3 ? 1 : BK.bolt > .22 ? .2 : BK.bolt / .22; g.fillStyle = `rgba(190,196,255,${.2 * a})`; g.fillRect(0, 0, w, h); BK.bolt -= d; }
  g.globalCompositeOperation = 'lighter'; WIN.forEach((q, i) => { const a = .55 + .25 * Math.sin(t * (1.1 + i * .23) + i * 2) + .1 * Math.sin(t * 9 + i * 5), ww = q[2] * iw, hh = q[3] * ih; g.globalAlpha = clamp(a, 0, 1); g.drawImage(GLOW, ix + q[0] * iw - hh * 1.8, iy + q[1] * ih - hh * 1.8, hh * 3.6, hh * 3.6); }); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.fillStyle = '#070d10'; for (let i = 0; i < 7; i++) { const a = t * (.28 + i * .05) + i * 1.7; batArt(g, ix + iw * .58 + Math.cos(a) * (70 + i * 34), iy + ih * .27 + Math.sin(a * 1.3) * (22 + i * 7), t * 12 + i, 2.4); }
  for (const f of BK.fog) { f.x += f.v * d * 1.6; const fw = Math.max(520, w * .7) * f.s, fh = fw * .44, sp = w + fw; const X = ((f.x * sp) % sp + sp) % sp - fw; g.globalAlpha = Math.min(1, .75 * m.fog); g.drawImage(FOG, X, f.y * h - fh / 2 - sc * .12 % h, fw, fh); } g.globalAlpha = 1;
  if (!mv) return; const n = Math.min(90, w * h / 11000 | 0);
  if (m.w === 'rain') { g.strokeStyle = 'rgba(190,222,226,.22)'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < n; i++) { const v = 560 + i * 37 % 400, y = (t * v + i * 131) % (h + 40) - 20, x = ((i * 197 - y * .16) % w + w) % w; g.moveTo(x, y); g.lineTo(x + 3, y - 20); } g.stroke(); }
  else if (m.w) for (let i = 0; i < n * .7; i++) { const up = m.w === 'ember', q = (t * (.03 + i % 6 * .009) + i * .137) % 1, x = ((i * 173 + Math.sin(t * .7 + i) * 26 + (m.w === 'leaf' ? -t * 40 : 0)) % w + w) % w, y = (up ? 1 - q : q) * (h + 20) - 10; g.globalAlpha = m.w === 'mote' ? Math.max(0, Math.sin(t * 1.5 + i * 2)) * .7 : .6; g.fillStyle = {snow: '#e8f2f6', ember: '#ff8a3a', leaf: '#c0702e', mote: '#c8ff7a'}[m.w]; g.fillRect(x, y, i % 4 ? 2 : 4, i % 4 ? 2 : 3); }
  else for (let i = 0; i < 60; i++) { const a = Math.sin(t * (1 + i % 5 * .3) + i * 2); if (a > 0) { g.globalAlpha = a * .7; g.fillStyle = '#dbe6ff'; g.fillRect(i * 211 % w, i * 67 % (h * .3), 2, 2); } }
  g.globalAlpha = 1;
}