// Малювання, звук, інтерфейс, збереження.

const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- спрайти ----------
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function grid(rows, pal, w, h, ox, oy, extra) {
  const c = canvas(w, h), g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = PAL[pal[ch] || ch]; g.fillRect(x + ox, y + oy, 1, 1); } }));
  (extra || []).forEach(([x, y, ww, hh, k]) => { g.fillStyle = PAL[k]; g.fillRect(x, y, ww, hh); });
  return edge(c);
}
function white(c) { const o = canvas(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return o; }

const SPR = {foe: {}, mon: {}, wep: {}};
for (const k in FOES) { const a = foeArt(k); a.wh = a.fr.map(white); SPR.foe[k] = a; }
GUARDS.forEach((D, i) => { const a = guardArt(D); a.wh = a.fr.map(white); SPR.foe['g' + i] = a; });
for (const k in MONSTER_ART) SPR.mon[k] = grid(MONSTER_ART[k], {}, 16, 16, 1, 16 - MONSTER_ART[k].length - 1);
for (const k in WEAPON_ART) SPR.wep[k] = grid(WEAPON_ART[k], {}, 14, 14, 1, 1);
SPR.bike = grid(BIKE_ART, {}, 24, 17, 1, 1);
SPR.hound = grid(HOUND_ART, {}, 32, 22, 1, 1);
SPR.hand = grid(HAND_ART, {D:'c', d:'C'}, 12, 10, 1, 1);
const url = c => c.toDataURL();
const IMG = {mon: {}, wep: {}, foe: {}, jew: {}};
for (const k in JEW) { // намисто: ланцюжок і підвіска; перстень: обідок і камінь
  const c = canvas(16, 16), g = c.getContext('2d'), [a, b] = JEW[k].c, R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  if (JEW[k].s === 'nk') {
    for (const [x, y] of [[3, 1], [2, 2], [2, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 8]]) { R(x, y, 1, 1, '#e7c987'); R(15 - x, y, 1, 1, '#a37a3a'); }
    if (k === 'fang') { for (const [x, y, h] of [[4, 8, 3], [7, 9, 5], [10, 8, 3]]) { R(x, y, 2, h, a); R(x + 1, y + 1, 1, h, b); } }
    else if (k === 'owl') { R(5, 9, 6, 4, b); R(6, 8, 4, 6, b); R(6, 9, 4, 4, a); R(7, 9, 2, 4, '#14100a'); R(7, 9, 1, 1, '#fff'); }
    else if (k === 'heart') { R(4, 9, 3, 3, a); R(9, 9, 3, 3, b); R(5, 10, 6, 3, a); R(8, 10, 3, 3, b); R(6, 13, 4, 1, b); R(7, 14, 2, 1, b); R(5, 9, 1, 1, '#ffd0c4'); }
    else { R(5, 8, 6, 1, '#e7c987'); R(5, 14, 6, 1, '#a37a3a'); R(6, 9, 4, 2, a); R(7, 11, 2, 1, a); R(6, 12, 4, 2, b); R(7, 12, 2, 1, '#ffe3a0'); }
  } else {
    for (const [x, y, w, h] of [[5, 6, 6, 2], [3, 8, 2, 4], [11, 8, 2, 4], [4, 12, 2, 2], [10, 12, 2, 2], [5, 13, 6, 2]]) { R(x, y, w, h, x > 8 || y > 11 ? '#8a6230' : '#dcb060'); }
    R(5, 2, 6, 4, b); R(6, 1, 4, 6, b); R(6, 2, 3, 3, a); R(6, 2, 1, 1, '#fff');
  }
  IMG.jew[k] = url(edge(c));
}
for (const k in SPR.mon) IMG.mon[k] = url(SPR.mon[k]);
for (const k in SPR.wep) IMG.wep[k] = url(SPR.wep[k]);
for (const k in SPR.foe) IMG.foe[k] = url(SPR.foe[k].fr[0]);
const pic = (t, k, s) => `<img class="px" alt="" src="${IMG[t][k]}" width="${s}" height="${s}">`;

// ---------- тло ----------
const bg = canvas(W, H), dark = canvas(W, H), fog = canvas(W, 120);
{
  const g = bg.getContext('2d'), R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, one = a => a[r() * a.length | 0];
  // мокра бруківка подвір’я
  R(0, 0, W, H, '#10181a');
  for (let y = 44, j = 0; y < H; y += 11, j++) for (let x = GATE - 6 - (j % 2) * 9 - (r() * 4 | 0); x < W;) {
    const w = 13 + (r() * 9 | 0), c = one(['#2a3739', '#2f3d3f', '#263234', '#334244', '#2c3a3b']);
    R(x, y, w - 1, 10, c); R(x + 1, y, w - 3, 1, '#425556'); R(x, y + 9, w - 1, 1, '#1c2628'); R(x + w - 2, y + 1, 1, 8, '#1f2a2c');
    if (r() < .45) R(x + 2 + r() * (w - 6), y + 2 + r() * 5, 2, 1, one(['#3b4c4e', '#202b2d']));
    if (r() < .1) for (let i = 0; i < 5; i++) R(x + 2 + i, y + 2 + i * 1.2, 1, 1, '#141d1f');
    if (r() < .09) for (let i = 0; i < 11; i++) R(x + r() * w, y + 6 + r() * 5, 2, 1, one(['#33452f', '#2a3a2a']));
    x += w;
  }
  // калюжі з холодним відблиском неба
  for (const [x, y, a] of [[168, 112, 22], [262, 206, 30], [352, 96, 17], [414, 164, 27], [222, 160, 13], [330, 246, 20]]) {
    for (const [k, c] of [[1, '#141e21'], [.86, '#25383c']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a * k, a * .3 * k, 0, 0, 7); g.fill(); }
    R(x - a * .5, y - 2, a * .6 | 0, 1, '#5b7d80'); R(x + a * .1, y + 1, a * .4 | 0, 1, '#466467');
  }
  // стара кров перед брамою, кістки, зламана зброя
  for (const [x, y, n] of [[118, 146, 60], [140, 170, 34], [206, 226, 26], [302, 128, 22]]) for (let i = 0; i < n; i++) { const a = r() * 6.3, q = r() * r() * 17; R(x + Math.cos(a) * q, y + Math.sin(a) * q * .45, 1 + r() * 3 | 0, 1, one(['#4a1a1a', '#3a1416', '#571f1d'])); }
  for (const [x, y] of [[148, 236], [246, 74], [372, 214], [444, 88]]) { R(x, y, 6, 5, '#a9ab98'); R(x + 1, y + 5, 4, 1, '#81857a'); R(x + 1, y + 2, 1, 2, '#0c1214'); R(x + 4, y + 2, 1, 2, '#0c1214'); R(x + 8, y + 4, 8, 1, '#8b8f82'); R(x + 10, y + 2, 5, 1, '#777c72'); }
  for (const [x, y] of [[190, 88], [310, 184], [402, 238]]) { for (let i = 0; i < 13; i++) R(x + i, y - i * .7, 1, 2, i < 4 ? '#4b3524' : '#76868b'); R(x + 2, y - 5, 5, 1, '#54626a'); }
  // небо в тумані й силует замку вгорі
  { const q = g.createLinearGradient(0, 0, 0, 43); q.addColorStop(0, '#2c4246'); q.addColorStop(.6, '#6c8f92'); q.addColorStop(1, '#3d5659'); g.fillStyle = q; g.fillRect(0, 0, W, 43); }
  const spire = (x, w, h, c) => { R(x, 43 - h * .55, w, h * .55 + 1, c); for (let i = 0; i < h * .45; i++) { const q = Math.max(1, Math.round((w + 4) * (1 - i / (h * .45)))); R(x + w / 2 - q / 2, 43 - h * .55 - i, q, 1, c); } };
  for (const [x, w, h] of [[96, 9, 30], [124, 6, 24], [214, 8, 32], [286, 7, 26], [340, 10, 34], [396, 6, 25], [452, 9, 31]]) spire(x, w, h, '#4a6669');
  for (let x = GATE; x < W; x += 9) R(x, 27 + (x * 7 % 5), 9, 18, '#3a5255');
  for (let x = GATE - 4; x < W; x += 12) { R(x, 31, 8, 13, '#182427'); R(x + 8, 34, 4, 10, '#182427'); R(x, 31, 8, 1, '#3c5154'); } // зубчаста стіна
  R(0, 43, W, 2, '#070c0e'); { const q = g.createLinearGradient(0, 45, 0, 66); q.addColorStop(0, 'rgba(4,8,10,.65)'); q.addColorStop(1, 'rgba(4,8,10,0)'); g.fillStyle = q; g.fillRect(0, 45, W, 21); }
  // вал ліворуч: холодний тесаний камінь, світліший за монстрів
  R(0, 0, GATE - 12, H, '#1b2527');
  for (let y = -6, j = 0; y < H; y += 14, j++) for (let x = -(j % 2) * 11; x < GATE - 14; x += 22) { R(x, y, 21, 13, one(['#46565a', '#4c5d60', '#405053'])); R(x, y, 21, 1, '#64787a'); R(x, y + 12, 21, 1, '#2c393c'); R(x + 20, y, 1, 13, '#334144'); if (r() < .3) R(x + 3 + r() * 12, y + 3 + r() * 6, 3, 1, '#354548'); if (r() < .14) for (let i = 0; i < 8; i++) R(x + r() * 18, y + 8 + r() * 5, 2, 1, '#344631'); }
  // парапет
  R(GATE - 14, 0, 16, H, '#070c0e');
  for (let y = -4; y < H; y += 17) { R(GATE - 13, y, 13, 16, '#6a7c7e'); R(GATE - 13, y, 13, 2, '#93a7a6'); R(GATE - 3, y, 3, 16, '#425254'); R(GATE - 13, y + 14, 13, 2, '#3b4a4c'); if (r() < .5) R(GATE - 10 + r() * 4, y + 6, 4, 1, '#4b5c5e'); }
  // брама: чорний дуб, кування, шипи
  R(GATE - 18, 112, 24, 78, '#05090a'); R(GATE - 17, 113, 22, 4, '#7d9090'); R(GATE - 17, 185, 22, 4, '#56686a'); R(GATE - 14, 118, 17, 66, '#33241a');
  for (let i = 0; i < 4; i++) { R(GATE - 14 + i * 4, 118, 1, 66, '#160e0a'); R(GATE - 13 + i * 4, 118, 1, 66, '#493424'); }
  for (const y of [124, 148, 172]) { R(GATE - 16, y, 20, 6, '#161d20'); R(GATE - 16, y, 20, 1, '#6f8286'); for (let i = 0; i < 3; i++) { R(GATE - 13 + i * 6, y + 2, 2, 2, '#aebdbf'); } R(GATE + 4, y + 1, 4, 3, '#8d9fa2'); R(GATE + 8, y + 2, 3, 1, '#d5dfdd'); }
  for (let i = 0; i < 26; i++) R(GATE - 13 + r() * 15, 150 + r() * 33, 1, 1 + r() * 3 | 0, '#5a1c1a');
  // черепи-смолоскипи
  for (const y of [96, 204]) { R(GATE - 13, y - 1, 12, 10, '#0a1012'); R(GATE - 12, y, 10, 8, '#c4c3ad'); R(GATE - 11, y + 8, 8, 3, '#8f917f'); R(GATE - 10, y + 3, 2, 3, '#0a1012'); R(GATE - 6, y + 3, 2, 3, '#0a1012'); }
  const d = dark.getContext('2d'); let q = d.createRadialGradient(GATE + 40, 150, 70, GATE + 60, 150, 420);
  q.addColorStop(0, 'rgba(4,9,12,0)'); q.addColorStop(.5, 'rgba(4,9,12,.16)'); q.addColorStop(1, 'rgba(3,7,10,.56)'); d.fillStyle = q; d.fillRect(0, 0, W, H);
  // смуга туману, що безшовно повторюється
  const f = fog.getContext('2d');
  for (let i = 0; i < 34; i++) { const x = r() * W, y = 30 + r() * 60, a = 30 + r() * 60; for (const o of [-W, 0, W]) { const z = f.createRadialGradient(x + o, y, 0, x + o, y, a); z.addColorStop(0, 'rgba(150,185,188,.17)'); z.addColorStop(1, 'rgba(150,185,188,0)'); f.fillStyle = z; f.fillRect(x + o - a, y - a, a * 2, a * 2); } }
  { f.globalCompositeOperation = 'destination-in'; const z = f.createLinearGradient(0, 0, 0, 120); z.addColorStop(0, 'rgba(0,0,0,0)'); z.addColorStop(.4, '#000'); z.addColorStop(.6, '#000'); z.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = z; f.fillRect(0, 0, W, 120); }
  // кована рамка й камінь для панелей меню
  const C = ['.kkk....', 'klllkkkk', 'klwlllll', 'kllmmmmm', '.klmkkkk', '.klmkk..', '.klmk.k.', '.klmk...'], P = {k: '#05090a', l: '#71878a', m: '#35474a', w: '#e4d3a4'};
  const fr = canvas(24, 24), e = fr.getContext('2d'), at = (i, n) => i < 8 ? i : i > 15 ? 23 - i : 7;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { if (x > 7 && x < 16 && y > 7 && y < 16) continue; const c = P[C[at(y)][at(x)]]; if (c) { e.fillStyle = c; e.fillRect(x, y, 1, 1); } }
  const st = canvas(64, 64), s = st.getContext('2d'); s.fillStyle = '#141f22'; s.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 420; i++) { s.fillStyle = one(['#182528', '#101a1c', '#1b292c', '#121c1f']); s.fillRect(r() * 64 | 0, r() * 64 | 0, 1 + r() * 4 | 0, 1); }
  document.documentElement.style.setProperty('--frame', `url(${fr.toDataURL()})`); document.documentElement.style.setProperty('--stone', `url(${st.toDataURL()})`);
}

const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
const GLY = {K: '101101110101101', M: '101111111101101', B: '110101110101110', T: '111010010010010', Q: '111101101111001', E: '111100110100111'};
const short = v => { if (v < 1e4) return String(v); const i = Math.floor(Math.log10(v) / 3); return i > 5 ? Math.round(v / 10 ** Math.floor(Math.log10(v))) + 'E' + Math.floor(Math.log10(v)) : Math.round(v / 1000 ** i) + 'KMBTQ'[i - 1]; };
function num(v, x, y, c, s) {
  const t = short(v); x = Math.round(x - t.length * 2 * s); y = Math.round(y);
  for (const pass of [1, 0]) { cx.fillStyle = pass ? '#1a1018' : PAL[c]; [...t].forEach((ch, i) => { const d = GLY[ch] || DIG[+ch]; for (let k = 0; k < 15; k++) if (d[k] === '1') cx.fillRect(x + (i * 4 + k % 3) * s + pass, y + (k / 3 | 0) * s + pass, s, s); }); }
}

const RES = cv.width / W, snap = v => Math.round(v * RES) / RES; // полотно детальніше за логічне поле, тож дрібні вороги лишаються чіткими
let shake = 0, clock = 0;
fx.shake = v => { if (!calm) shake = v; };

function flame(x, y, i) {
  const t = clock * 9 + i * 3;
  for (let k = 0; k < 7; k++) { const h = 10 - Math.abs(k - 3) * 2.4 + Math.sin(t + k * 1.7) * 2; cx.fillStyle = '#c8501f'; cx.fillRect(x + k - 3, Math.round(y - h), 1, Math.round(h)); if (k > 0 && k < 6) { cx.fillStyle = '#f3a03c'; cx.fillRect(x + k - 3, Math.round(y - h * .6), 1, Math.round(h * .6)); } if (k > 1 && k < 5) { cx.fillStyle = '#fff0bd'; cx.fillRect(x + k - 3, Math.round(y - h * .3), 1, Math.round(h * .3)); } }
  cx.globalCompositeOperation = 'lighter'; const g = cx.createRadialGradient(x, y - 4, 2, x, y - 4, 62 + Math.sin(t * .7) * 4); g.addColorStop(0, 'rgba(255,150,60,.32)'); g.addColorStop(1, 'rgba(255,150,60,0)'); cx.fillStyle = g; cx.fillRect(x - 70, y - 74, 140, 140); cx.globalCompositeOperation = 'source-over';
}
function shadow(x, y, w) { cx.fillStyle = 'rgba(14,4,18,.42)'; cx.fillRect(Math.round(x - w / 2), Math.round(y - 1), w, 3); cx.fillRect(Math.round(x - w / 2 + 2), Math.round(y - 2), w - 4, 5); }

// меч ката: широке лезо з тупим кінцем, L — довжина від руки до кінця
function slab(x, y, a, L, glow) {
  const w = Math.max(5, L * .17), h = Math.max(8, L * .17);
  cx.save(); cx.translate(Math.round(x), Math.round(y)); cx.rotate(a);
  cx.fillStyle = '#1a1018'; cx.fillRect(-h * .6, -2, h + 3, 5); cx.fillStyle = '#7e2430'; cx.fillRect(-h * .6 + 1, -1, h, 3); cx.fillStyle = '#e0bc62'; cx.fillRect(-h * .6 - 2, -2, 3, 5);
  cx.fillStyle = '#1a1018'; cx.fillRect(h - 1, -w / 2 - 1, L - h + 2, w + 2); cx.fillStyle = '#b3bdc8'; cx.fillRect(h, -w / 2, L - h, w);
  cx.fillStyle = '#f0f4f8'; cx.fillRect(h, -w / 2, L - h, 1.5); cx.fillRect(h, w / 2 - 1.5, L - h, 1.5);
  cx.fillStyle = '#66718a'; cx.fillRect(h, -w * .12, (L - h) * .7, w * .24);
  cx.fillStyle = '#e0bc62'; cx.fillRect(h - 2, -w / 2 - 3, 4, w + 6);
  if (glow) { cx.globalAlpha = .35; cx.fillStyle = '#ff3b30'; cx.fillRect(h, -w / 2, L - h - w * .4, w); }
  cx.restore();
}
function drawBlade(s) { // кинутий меч обертається навколо середини, за ним слід
  const a = s.a + (4 - s.t) * 11, h = s.L / 2;
  cx.strokeStyle = s.z ? 'rgba(255,80,64,.4)' : 'rgba(223,230,238,.3)'; cx.lineWidth = Math.max(3, s.L * .1);
  for (const o of [0, Math.PI]) { cx.beginPath(); cx.arc(s.x, s.y, h * .88, a + o - 1.1, a + o); cx.stroke(); }
  slab(s.x - Math.cos(a) * h, s.y - Math.sin(a) * h, a, s.L, s.z);
}
function drawSnake(s) {
  const n = s.tr.length;
  for (const [w, c] of [[2, '#1a1018'], [0, '#7a35b4'], [-3, '#c88cf0']]) { cx.fillStyle = c; for (let i = n - 1; i >= 0; i--) { const q = Math.max(1, Math.round(9 * (1 - i / 40) + w)); cx.fillRect(Math.round(s.tr[i][0] - q / 2), Math.round(s.tr[i][1] - q / 2), q, q); } }
  if (!n) return;
  const x = Math.round(s.tr[0][0]), y = Math.round(s.tr[0][1]);
  cx.fillStyle = '#1a1018'; cx.fillRect(x - 5, y - 6, 15, 12); cx.fillStyle = '#7a35b4'; cx.fillRect(x - 4, y - 5, 13, 5); cx.fillRect(x - 4, y + 2, 11, 3);
  cx.fillStyle = '#c88cf0'; cx.fillRect(x - 3, y - 5, 9, 1); cx.fillStyle = '#f8d060'; cx.fillRect(x + 3, y - 3, 2, 2);
  cx.fillStyle = '#f6eedb'; cx.fillRect(x + 7, y, 1, 2); cx.fillRect(x + 4, y, 1, 2);
}

function drawFire(s) {
  for (let y = 44; y < H; y += 7) {
    const f = Math.sin(clock * 17 + y * .7) * 5 + Math.sin(clock * 29 + y) * 3, x = Math.round(s.x + f);
    cx.fillStyle = 'rgba(126,36,48,.45)'; cx.fillRect(x - 44, y, 44, 7);
    cx.fillStyle = '#d0483a'; cx.fillRect(x - 28, y, 32, 7); cx.fillStyle = '#f08a30'; cx.fillRect(x - 17, y + 1, 20, 6);
    cx.fillStyle = '#f8d060'; cx.fillRect(x - 8, y + 2, 10, 4); cx.fillStyle = '#f6eedb'; cx.fillRect(x - 2, y + 3, 3, 2);
  }
}
function drawMeteor(s) {
  const p = 1 - Math.max(0, s.t) / .9, x = Math.round(s.x - (1 - p) * 90), y = Math.round(s.y - 14 - (1 - p) * 260);
  cx.fillStyle = `rgba(14,4,18,${.2 + p * .3})`; cx.beginPath(); cx.ellipse(s.x, s.y, 20 + p * 30, 8 + p * 12, 0, 0, 7); cx.fill();
  for (let i = 6; i > 0; i--) { cx.fillStyle = i > 4 ? '#7e2430' : i > 2 ? '#d0483a' : '#f08a30'; const q = 26 - i * 3; cx.fillRect(x - i * 6 - q / 2, y - i * 17 - q / 2 + Math.sin(clock * 30 + i) * 2, q, q); }
  for (const [r, c, o] of [[25, '#1a1018', 0], [23, '#5a3926', 0], [17, '#9a683c', -4]]) { cx.fillStyle = c; cx.beginPath(); cx.arc(x + o, y + o, r, 0, 7); cx.fill(); }
  cx.fillStyle = '#5a3926'; cx.fillRect(x - 10, y - 8, 7, 5); cx.fillRect(x + 2, y + 3, 8, 6); cx.fillStyle = '#f08a30'; cx.fillRect(x + 6, y + 14, 9, 3); cx.fillRect(x - 6, y + 18, 12, 3);
}

function drawPillar(s) { // колона котиться боком: видно, як біжать жолобки
  const x = Math.round(s.x), y = Math.round(s.y + Math.sin(clock * 22) * 1.5), T = y - 40, o = clock * 40 % 6;
  cx.fillStyle = 'rgba(14,4,18,.45)'; cx.fillRect(x - 6, T + 6, 24, 78);
  cx.fillStyle = '#1a1018'; cx.fillRect(x - 12, T - 2, 24, 80); cx.fillStyle = '#8a96a6'; cx.fillRect(x - 9, T + 8, 18, 60);
  cx.fillStyle = '#566074'; for (let i = 0; i < 3; i++) cx.fillRect(Math.round(x - 9 + (i * 6 + o) % 17), T + 8, 2, 60); cx.fillStyle = '#b3bdc8'; cx.fillRect(x - 4, T + 8, 3, 60);
  for (const Y of [T - 1, T + 68]) { cx.fillStyle = '#b3bdc8'; cx.fillRect(x - 11, Y, 22, 9); cx.fillStyle = '#e6e0d0'; cx.fillRect(x - 11, Y, 22, 2); cx.fillStyle = '#566074'; cx.fillRect(x - 11, Y + 6, 22, 3); }
  cx.fillStyle = '#1a1018'; cx.fillRect(x + 1, T + 30, 5, 2); cx.fillRect(x + 4, T + 32, 2, 5);
}
function drawSoul(s) {
  cx.save(); cx.translate(Math.round(s.x), Math.round(s.y + Math.sin(clock * 12) * 1.5)); cx.rotate(s.a);
  cx.fillStyle = 'rgba(111,227,214,.22)'; cx.fillRect(-20, -3, 14, 6); cx.fillRect(-12, -7, 20, 14); if (s.a > 1.57 || s.a < -1.57) cx.scale(1, -1);
  cx.drawImage(SPR.hand, -9, -8, 18, 15); cx.restore();
}
function drawGrave(l) { // рука виростає з-під землі й тримає ворога
  if (!l.e.dead) { l.x = l.e.x; l.y = l.e.y; }
  const h = Math.min(1, (.9 - l.t) / .12, l.t / .2), z = l.z * 2.6, x = Math.round(l.x), y = Math.round(l.y + 5);
  cx.fillStyle = 'rgba(10,6,14,.75)'; cx.beginPath(); cx.ellipse(x, y, 15 * l.z, 5 * l.z, 0, 0, 7); cx.fill(); cx.fillStyle = 'rgba(111,227,214,.35)'; cx.fillRect(x - 11 * l.z, y - 1, 22 * l.z, 2);
  if (h <= 0) return; cx.save(); cx.beginPath(); cx.rect(x - 40, y - 80, 80, 80); cx.clip(); cx.translate(x, y + 12 * z * (1 - h)); cx.rotate(-Math.PI / 2); cx.drawImage(SPR.hand, 0, -5 * z, 12 * z, 10 * z); cx.restore();
}
function drawTongue(x, y, X, Y, f, w) { // f — наскільки витягнувся, 0..1
  const L = Math.hypot(X - x, Y - y) || 1, m = Math.max(1, L * f / 3 | 0), nx = -(Y - y) / L, ny = (X - x) / L, P = [];
  for (let i = 0; i <= m; i++) { const q = i * 3 / L, o = Math.sin(q * 7 - clock * 22) * 6 * Math.sin(Math.min(1, q) * 3.14); P.push([Math.round(x + (X - x) * q + nx * o), Math.round(y + (Y - y) * q + ny * o)]); }
  const [ex, ey] = P[m], a = Math.atan2(Y - y, X - x);
  for (const [c, z] of [['#1a1018', w + 2], ['#a83440', w], ['#e2788c', Math.max(1, w - 3)]]) {
    cx.fillStyle = c; for (const p of P) cx.fillRect(Math.round(p[0] - z / 2), Math.round(p[1] - z / 2), z, z);
    for (const g of [-.6, .6]) for (let j = 0; j < 4; j++) { const r = Math.max(1, z - 1 - (j >> 1)); cx.fillRect(Math.round(ex + Math.cos(a + g) * j * 2.5 - r / 2), Math.round(ey + Math.sin(a + g) * j * 2.5 - r / 2), r, r); }
  }
}
function drawChain(s) {
  const c = Math.cos(s.a), n = Math.sin(s.a), m = Math.max(1, s.len / 6 | 0);
  for (let i = 0; i <= m; i++) {
    const q = i * 6, w = Math.sin(i * .55 - clock * 26) * 5 * (1 - i / m) * Math.min(1, i / 4), x = Math.round(s.x + c * q - n * w), y = Math.round(s.y + n * q + c * w);
    if ((i + (clock * 20 | 0)) % 3 === 0) { cx.fillStyle = i % 2 ? '#f08a30' : '#f8d060'; cx.fillRect(x - 2, y - 5 - (i * 7 % 4), 3, 4); }
    cx.fillStyle = '#d0483a'; cx.fillRect(x - 4, y - 3, 8, 6);
    if (i % 2) { cx.fillStyle = '#1a1018'; cx.fillRect(x - 3, y - 2, 6, 4); cx.fillStyle = '#b3bdc8'; cx.fillRect(x - 3, y - 1, 6, 2); }
    else { cx.fillStyle = '#1a1018'; cx.fillRect(x - 3, y - 3, 6, 6); cx.fillStyle = '#b3bdc8'; cx.fillRect(x - 2, y - 2, 4, 4); cx.fillStyle = '#7e2430'; cx.fillRect(x - 1, y - 1, 2, 2); }
  }
  const x = Math.round(s.x + c * s.len), y = Math.round(s.y + n * s.len); cx.fillStyle = '#f08a30'; cx.fillRect(x - 5, y - 6, 10, 11); cx.fillStyle = '#f8d060'; cx.fillRect(x - 3, y - 4, 6, 7); cx.fillStyle = '#fff'; cx.fillRect(x - 1, y - 2, 3, 3);
}
function drawBike(s) {
  const f = s.vx < 0 ? -1 : 1, y = Math.round(s.y + Math.sin(clock * 40));
  for (let i = 0; i < 9; i++) { const q = (clock * 5 + i * .29) % 1; cx.fillStyle = q < .3 ? '#f8d060' : q < .65 ? '#f08a30' : '#d0483a'; const z = 9 - q * 7; cx.fillRect(Math.round(s.x - f * (12 + q * 34) - z / 2), Math.round(y - 4 - (i % 4) * 5 - q * 8), z, z); }
  shadow(s.x, s.y + 4, 40); cx.save(); cx.translate(Math.round(s.x), y); cx.scale(f, 1); cx.drawImage(SPR.bike, -18, -26, 24 * 1.75, 17 * 1.75); cx.restore();
}

const STONE = {}; // сірі копії ворогів для «Кам’яного погляду»
function stoneOf(k, i) {
  if (STONE[k + i]) return STONE[k + i];
  const src = SPR.foe[k].fr[i], c = canvas(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height); for (let j = 0; j < d.data.length; j += 4) { const v = d.data[j] * .35 + d.data[j + 1] * .45 + d.data[j + 2] * .2, q = v < 30 ? v : 60 + v * .6; d.data[j] = q; d.data[j + 1] = q * 1.02; d.data[j + 2] = Math.min(255, q * 1.1); }
  g.putImageData(d, 0, 0); return STONE[k + i] = c;
}
function drawHound(s) {
  const y = s.y + Math.sin(clock * 16) * 3;
  for (let i = 0; i < 22; i++) { // тіні, що тягнуться за псом
    const q = (clock * 1.7 + i * .171) % 1, z = Math.round(20 * (1 - q)) + 2, X = s.x - 26 - q * 110, Y = y - 34 + (i * 37 % 66) + Math.sin(clock * 9 + i) * 6;
    cx.fillStyle = i % 3 ? '#66718a' : '#b3c6d6'; cx.globalAlpha = 1 - q * .7; cx.fillRect(Math.round(X), Math.round(Y), z + 8, Math.max(2, z >> 1));
  }
  cx.globalAlpha = 1; cx.drawImage(SPR.hound, Math.round(s.x - 48), Math.round(y - 38), 32 * 3.4, 22 * 3.4);
}
function drawRock(s) {
  const h = Math.max(0, s.t) * 430, x = Math.round(s.x), y = Math.round(s.y - 8 - h), r = s.r;
  cx.fillStyle = 'rgba(14,4,18,.4)'; cx.beginPath(); cx.ellipse(s.x, s.y, r, r * .4, 0, 0, 7); cx.fill();
  cx.fillStyle = '#1a1018'; cx.fillRect(x - r, y - r + 2, r * 2, r * 2 - 4); cx.fillRect(x - r + 2, y - r, r * 2 - 4, r * 2);
  cx.fillStyle = '#66718a'; cx.fillRect(x - r + 1, y - r + 3, r * 2 - 2, r * 2 - 6); cx.fillRect(x - r + 3, y - r + 1, r * 2 - 6, r * 2 - 2);
  cx.fillStyle = '#b3bdc8'; cx.fillRect(x - r + 3, y - r + 2, r, 3); cx.fillRect(x - r + 2, y - r + 4, 3, r - 2); cx.fillStyle = '#4d4858'; cx.fillRect(x, y, 4, 2); cx.fillRect(x + 2, y + 2, 2, 3);
}

function draw() {
  if (!B) return;
  cx.setTransform(RES, 0, 0, RES, 0, 0); cx.imageSmoothingEnabled = false;
  if (shake > .2) { cx.translate(Math.round(rnd(-shake, shake) / 2), Math.round(rnd(-shake, shake) / 2)); shake *= .88; }
  drawScene();
  drawTraps(cx, B.trapT > .55); cx.drawImage(castle(), 0, 0); smoke();
  for (const z of B.zones) if (z.fire) {
    const h = Math.min(1, z.t) * 12; cx.fillStyle = `rgba(240,110,40,${.2 * Math.min(1, z.t)})`; cx.beginPath(); cx.ellipse(z.x, z.y, z.r, 6, 0, 0, 7); cx.fill();
    for (let i = 0; i < 4; i++) { const q = h * (.5 + .5 * Math.abs(Math.sin(clock * 9 + i * 1.7 + z.x))), X = Math.round(z.x - 11 + i * 7); cx.fillStyle = '#d0483a'; cx.fillRect(X - 1, Math.round(z.y - q), 5, Math.round(q) + 2); cx.fillStyle = '#f08a30'; cx.fillRect(X, Math.round(z.y - q * .7), 3, Math.round(q * .7) + 2); cx.fillStyle = '#f8d060'; cx.fillRect(X + 1, Math.round(z.y - q * .35), 1, Math.round(q * .35) + 1); }
  } else if (z.pud) {
    const f = Math.min(1, z.t), r = z.r * (z.t > 3.3 ? (3.5 - z.t) * 5 : 1), X = Math.round(z.x), Y = Math.round(z.y);
    cx.globalAlpha = f * .75; cx.fillStyle = '#4a2170'; cx.beginPath(); cx.ellipse(X, Y, r, r * .45, 0, 0, 7); cx.fill();
    cx.fillStyle = '#8a3fc4'; cx.beginPath(); cx.ellipse(X - 1, Y - 1, r * .8, r * .3, 0, 0, 7); cx.fill();
    cx.fillStyle = '#d9a8ff'; for (let i = 0; i < 3; i++) { const q = (clock * .9 + i * .37 + z.x) % 1; cx.fillRect(X + (i - 1) * 6, Math.round(Y - q * 7), q < .7 ? 2 : 1, q < .7 ? 2 : 1); }
    cx.globalAlpha = 1;
  } else { cx.fillStyle = `rgba(154,82,210,${.16 + Math.sin(clock * 6) * .04})`; cx.beginPath(); cx.ellipse(z.x, z.y - 2, z.r, z.r / 1.4, 0, 0, 7); cx.fill(); for (let i = 0; i < 10; i++) { const a = i * 2.4 + clock, q = z.r * ((i * .37) % 1); cx.fillStyle = '#c88cf0'; cx.fillRect(Math.round(z.x + Math.cos(a) * q), Math.round(z.y + Math.sin(a) * q / 1.4 - (clock * 14 + i * 5) % 16), 2, 2); } }
  // команда
  for (const b of B.us) {
    if (b.u.k === 'imp' && riding(b)) continue;
    const bob = Math.sin(clock * 4 + b.x) > .3 ? 1 : 0, s = b.u.lv >= 20 ? 2 : 2, kx = b.kick > 0 ? -2 : 0;
    shadow(b.x, b.y + 9, 24);
    if (b.flash > 0) { cx.fillStyle = PAL[UNITS[b.u.k].col]; cx.globalAlpha = b.flash; cx.beginPath(); cx.arc(b.x, b.y - 6, 26 - b.flash * 20, 0, 7); cx.fill(); cx.globalAlpha = 1; }
    const huge = WEAP[b.u.w.t].huge;
    if (B.raging > 0 && !(b.zerk > 0)) { cx.fillStyle = `rgba(255,90,110,${.24 + Math.sin(clock * 11 + b.x) * .1})`; cx.beginPath(); cx.arc(b.x, b.y - 5, 17, 0, 7); cx.fill(); }
    if (b.zerk > 0) { cx.fillStyle = `rgba(208,40,36,${.3 + Math.sin(clock * 14) * .12})`; cx.beginPath(); cx.arc(b.x, b.y - 5, 19, 0, 7); cx.fill(); }
    if (huge && b.away <= 0) slab(b.x - 6, b.y - 1 + bob, -1.95, Math.min(80, bladeLen(b)), b.zerk > 0);
    if (b.clone > 0) { cx.globalAlpha = .5; cx.drawImage(SPR.mon[b.u.k], Math.round(b.x - 30), Math.round(b.y - 23 + bob), 28, 28); cx.globalAlpha = 1; }
    const big = b.u.k === 'gob' ? 1 : 0; // велетень більший за решту
    if (b.blind > 0) { cx.fillStyle = `rgba(30,14,46,${.55 + Math.sin(clock * 9) * .15})`; cx.beginPath(); cx.arc(b.x, b.y - 6, 21, 0, 7); cx.fill(); }
    if (B.bless > 0) { cx.fillStyle = `rgba(147,216,205,${.16 + Math.sin(clock * 7 + b.y) * .07})`; cx.beginPath(); cx.arc(b.x, b.y - 5, 18, 0, 7); cx.fill(); }
    if (big) cx.drawImage(SPR.mon.gob, Math.round(b.x - 18 + kx), Math.round(b.y - 26 + bob), 36, 36);
    else cx.drawImage(SPR.mon[b.u.k], Math.round(b.x - 14 + kx), Math.round(b.y - 19 + bob), 16 * 1.75, 16 * 1.75);
    if (!SOLO[b.u.k] || WEAP[b.u.w.t].fan || WEAP[b.u.w.t].splash || WEAP[b.u.w.t].duo || WEAP[b.u.w.t].lash && !B.shots.some(s => s.ch && s.b === b)) cx.drawImage(SPR.wep[b.u.w.t], Math.round(b.x + 5 + big * 5 + kx), Math.round(b.y - 7 + bob));
    if (b.muz > 0) { const Y = Math.round(b.y - (b.jk ? 1 : 6)); cx.fillStyle = b.jk ? '#ff6a4a' : '#f8d060'; cx.fillRect(b.x + 17, Y - 3, 7, 6); cx.fillStyle = '#fff'; cx.fillRect(b.x + 17, Y - 1, 4, 2); }
    const f = b.rl > 0 ? 1 - b.rl / b.s.rl : b.ammo / b.s.ammo; cx.fillStyle = '#1a1018'; cx.fillRect(b.x - 11, b.y - 23 - big * 6, 22, 4); cx.fillStyle = b.rl > 0 ? '#f08a30' : '#f6eedb'; cx.fillRect(b.x - 10, b.y - 22 - big * 6, Math.round(20 * f), 2);
  }
  // вороги
  for (const e of [...B.foes].sort((a, b) => a.y - b.y)) {
    const S = SPR.foe[e.gk || e.k], i = e.an % 2 | 0, z = e.big ? 1.5 : .75, Z = (e.gd ? 5 : e.big ? 4 : 2) / 3, im = e.hit > 0 ? S.wh[i] : e.stone > 0 ? stoneOf(e.gk || e.k, i) : S.fr[i], x = snap(e.x - 9 * z), y = snap(e.y - 18 * z);
    if (e.gd) { const q = cx.createRadialGradient(e.x, e.y - 20, 4, e.x, e.y - 20, 46 + Math.sin(clock * 5) * 4); q.addColorStop(0, e.mad ? 'rgba(255,40,30,.6)' : 'rgba(200,90,255,.45)'); q.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = q; cx.fillRect(e.x - 52, e.y - 72, 104, 104); }
    shadow(e.x, e.y, 13 * z); cx.drawImage(im, snap(e.x - S.ax * Z - (e.lunge > 0 ? 3 : 0)), snap(e.y - (S.h - 2) * Z + i * .67), S.w * Z, S.h * Z);
    if (e.slow > 0) { cx.globalAlpha = .75; cx.fillStyle = '#6fe3d6'; cx.fillRect(x + 4 * z, y + 16 * z, 9 * z, z); cx.fillRect(x + 3 * z, y + 13 * z, z, 3 * z); cx.fillRect(x + 13 * z, y + 14 * z, z, 2 * z); cx.globalAlpha = 1; }
    if (e.dots.burn) { cx.fillStyle = clock * 12 % 2 < 1 ? '#f8d060' : '#f08a30'; cx.fillRect(x + 6 * z + (clock * 20 % 4 | 0), y + 6 * z, 2, 4); cx.fillRect(x + 10 * z, y + 10 * z - (clock * 20 % 3 | 0), 2, 3); }
    if (e.tav > B.t) { const tx = e.x | 0, ty = (y - 13) | 0; cx.fillStyle = '#200406'; cx.fillRect(tx - 5, ty - 1, 11, 12); cx.fillStyle = '#ff4a38'; cx.fillRect(tx, ty, 2, 10); cx.fillRect(tx - 4, ty, 2, 2); cx.fillRect(tx - 2, ty + 2, 2, 2); cx.fillRect(tx + 4, ty, 2, 2); cx.fillRect(tx + 2, ty + 2, 2, 2); cx.fillRect(tx - 2, ty + 6, 6, 2); }
 if (e.dots.psn) { cx.fillStyle = '#c88cf0'; cx.fillRect(x + 5 * z + (clock * 9 % 5 | 0), y - (clock * 14 % 5 | 0) + 3, 2, 2); }
    if (e.stun > 0) for (let k = 0; k < 3; k++) { cx.fillStyle = '#f8d060'; cx.fillRect(Math.round(e.x + Math.cos(clock * 6 + k * 2.1) * 7), Math.round(y - 1 + Math.sin(clock * 6 + k * 2.1) * 2), 2, 2); }
    if (e.conf > 0) for (let k = 0; k < 3; k++) { const q = clock * 7 + k * 2.1; cx.fillStyle = '#1a1018'; cx.fillRect(Math.round(e.x + Math.cos(q) * 8) - 1, Math.round(y - 4 + Math.sin(q) * 3) - 1, 4, 4); cx.fillStyle = '#ff4a5e'; cx.fillRect(Math.round(e.x + Math.cos(q) * 8), Math.round(y - 4 + Math.sin(q) * 3), 2, 2); }
    foeMarks(e, e.y - (S.h - 2) * Z);
    if (e.sh > 0) { cx.strokeStyle = '#f8d060'; cx.lineWidth = 2; cx.beginPath(); cx.arc(e.x, e.y - 24, 32, 0, 7); cx.stroke(); }
    if (e.hp < e.max) { const w = 14 * z; cx.fillStyle = '#1a1018'; const hy = snap(e.y - (S.h - 2) * Z) - 3, hx = snap(e.x - w / 2), t = e.big ? 2 : 1; cx.fillRect(hx - .67, hy - .67, w + 1.33, t + 1.33); cx.fillStyle = e.big ? '#d0483a' : '#a8483a'; cx.fillRect(hx, hy, Math.max(1, w * e.hp / e.max), t); }
  }
  mistVeil(); drawBooms();
  // снаряди
  for (const s of B.shots) {
    if (s.L) { drawBlade(s); continue; }
    if (s.sn) { drawSnake(s); continue; }
    if (s.fw) { drawFire(s); continue; }
    if (s.ch) { drawChain(s); continue; }
    if (s.k === 'soul') { drawSoul(s); continue; }
    if (s.tg) { if (s.X !== undefined) drawTongue(s.x, s.y, s.X, s.Y, Math.max(.02, s.t > .19 ? 1 - (s.t - .19) / .11 : Math.min(1, s.t / .16)), 5); continue; }
    if (s.bk) { drawBike(s); continue; }
    if (s.met) { drawMeteor(s); continue; }
    if (s.rk) { drawRock(s); continue; }
    if (s.hd) { drawHound(s); continue; }
    if (s.pl) { drawPillar(s); continue; }
    cx.save(); cx.translate(Math.round(s.x), Math.round(s.y));
    if (s.k === 'guns') { cx.rotate(s.a); const j = s.jk; cx.fillStyle = j ? 'rgba(208,72,58,.6)' : 'rgba(248,208,96,.4)'; cx.fillRect(j ? -20 : -14, -1, j ? 18 : 12, 2); cx.fillStyle = '#1a1018'; cx.fillRect(-4, j ? -3 : -2, j ? 9 : 7, j ? 6 : 4); cx.fillStyle = j ? '#d0483a' : '#f6eedb'; cx.fillRect(-3, j ? -2 : -1, j ? 7 : 5, j ? 4 : 2); }
    else if (s.k === 'chain') { cx.fillStyle = '#d0483a'; cx.fillRect(-5, -4, 9, 8); cx.fillStyle = '#f8d060'; cx.fillRect(-2, -2, 5, 4); }
    else if (s.k === 'tox') { cx.rotate(s.a); cx.fillStyle = '#1a1018'; cx.fillRect(-9, -4, 14, 8); cx.fillStyle = '#7a35b4'; cx.fillRect(-8, -2, 5, 4); cx.fillRect(-4, -3, 8, 6); cx.fillStyle = '#c88cf0'; cx.fillRect(-1, -2, 4, 3); cx.fillStyle = '#fff'; cx.fillRect(1, -2, 1, 1); }
    else if (s.k === 'wand') { cx.fillStyle = PAL[UNITS[s.b.u.k].col]; cx.fillRect(-4, -2, 7, 5); cx.fillStyle = '#fff'; cx.fillRect(-1, -1, 3, 3); }
    else if (WEAP[s.k].spin || s.k === 'bomb') { cx.rotate(clock * (s.k === 'bomb' ? 6 : 18)); cx.drawImage(SPR.wep[s.k], -6, -6, 12, 12); }
    else { cx.rotate(s.a); const L = s.k === 'spear' ? 16 : 10; cx.fillStyle = '#1a1018'; cx.fillRect(-L + 1, -1, L + 2, 3); cx.fillStyle = PAL.n; cx.fillRect(-L + 2, 0, L - 2, 1); cx.fillStyle = PAL.w; cx.fillRect(0, -1, 3, 3); }
    cx.restore();
  }
  for (const s of B.eshots) { cx.fillStyle = PAL[s.c]; if (s.m) { cx.fillRect(s.x - 2, s.y - 2, 5, 5); cx.fillStyle = '#fff'; cx.fillRect(s.x - 1, s.y - 1, 2, 2); } else { cx.fillRect(s.x, s.y, 8, 1); cx.fillStyle = PAL.w; cx.fillRect(s.x - 1, s.y - 1, 2, 3); } }
  for (const l of B.bolts) if (l.hand) drawGrave(l); else if (l.tg) drawTongue(l.x, l.y, l.X, l.Y, Math.max(.02, Math.min(1, l.t / .15)), l.t > .16 ? 5 : 4); else { for (const [w, c] of [[4, 'rgba(111,227,214,.5)'], [1.5, '#fff']]) { cx.strokeStyle = c; cx.lineWidth = w; cx.beginPath(); cx.moveTo(l.x, l.y); for (let i = 1; i < 5; i++) cx.lineTo(l.x + (l.X - l.x) * i / 5 + rnd(-6, 6), l.y + (l.Y - l.y) * i / 5 + rnd(-6, 6)); cx.lineTo(l.X, l.Y); cx.stroke(); } }
  for (const p of B.parts) { cx.fillStyle = PAL[p.c]; cx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
  if (B.sus > 0) { // щит Великої Птахи
    const q = B.sus / B.susM; cx.globalAlpha = (.16 + q * .22) * (B.susHit > 0 ? 2 : 1); cx.fillStyle = '#4a7cc4'; cx.fillRect(GATE - 2, 44, 12, H - 50);
    cx.fillStyle = '#9fd0ff'; cx.fillRect(GATE + 9, 44, 2, H - 50); for (let y = 58; y < H - 14; y += 24) { cx.fillRect(GATE - 2, y + Math.round(Math.sin(clock * 3 + y) * 2), 12, 2); } cx.globalAlpha = 1;
  }
  if (B.gateHit > 0) { cx.fillStyle = 'rgba(208,72,58,.35)'; cx.fillRect(GATE - 16, 28, 20, H); }
  if (B.raging > 0) { cx.fillStyle = `rgba(208,30,50,${.1 * Math.min(1, B.raging)})`; cx.fillRect(0, 0, W, H); }
  weather(); cx.drawImage(dark, 0, 0); flame(GATE - 8, 96, 0); flame(GATE - 8, 204, 1);
  if (!G.opt.nonum) for (const n of B.nums) num(n.v, n.x, n.y, n.c, n.big ? 2 : 1);
  if (B.aim) { const x = Math.round(B.aim.x), y = Math.round(B.aim.y); cx.fillStyle = '#6fe3d6'; for (const [a, b, w, h] of [[-8, 0, 5, 1], [4, 0, 5, 1], [0, -8, 1, 5], [0, 4, 1, 5]]) cx.fillRect(x + a, y + b, w, h); }
  if (B.boss && !B.boss.dead) { cx.fillStyle = '#1a1018'; cx.fillRect(130, 256, 300, 9); cx.fillStyle = '#7e2430'; cx.fillRect(131, 257, 298, 7); cx.fillStyle = '#d0483a'; cx.fillRect(131, 257, Math.max(0, 298 * B.boss.hp / B.boss.max), 7); cx.fillStyle = 'rgba(255,255,255,.25)'; cx.fillRect(131, 257, Math.max(0, 298 * B.boss.hp / B.boss.max), 2); }
}

// ---------- запасні синтезовані звуки (основні в sound.js) ----------
function tone(f, f2, t, v, type = 'square', at = 0) { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g).connect(fxOut); o.start(n); o.stop(n + t); }
function hiss(t, v, f) { const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(), n = ac.currentTime; s.buffer = noise; q.type = 'lowpass'; q.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(q).connect(g).connect(fxOut); s.start(n); s.stop(n + t); }
const SFX = {
  pillar: () => { tone(80, 40, .5, .1, 'square'); hiss(.7, .1, 350); },
  soul: () => { tone(480, 240, .22, .03, 'sine'); hiss(.12, .03, 700); },
  grave: () => { tone(55, 40, .9, .1, 'sawtooth'); tone(330, 160, .8, .04, 'sine', .1); hiss(.7, .06, 300); },
  lick: () => { tone(260, 620, .08, .04, 'triangle'); hiss(.06, .05, 900); },
  gulp: () => { tone(90, 320, .3, .09, 'sawtooth'); tone(420, 90, .35, .06, 'triangle', .25); hiss(.4, .07, 600); },
  gun: () => { hiss(.07, .1, 1800); tone(190, 60, .07, .045, 'square'); },
  hound: () => { tone(70, 45, .8, .09, 'sawtooth'); tone(140, 80, .6, .05, 'sawtooth', .1); hiss(.6, .08, 400); },
  chain: () => { hiss(.1, .08, 2600); tone(520, 180, .09, .03, 'square'); },
  bike: () => { for (let i = 0; i < 7; i++) tone(62 + i * 9, 78 + i * 11, .16, .06, 'sawtooth', i * .13); hiss(.5, .07, 500); },
  spit: () => { hiss(.09, .07, 700); tone(240, 90, .1, .035, 'triangle'); },
  rage: () => { tone(90, 220, .5, .07, 'sawtooth'); tone(180, 440, .5, .04, 'square', .08); },
  block: () => tone(900, 500, .07, .03, 'triangle'),
  swing: () => { hiss(.2, .12, 1400); tone(170, 60, .18, .05, 'sawtooth'); },
  shot: () => tone(520, 240, .06, .025), zap: () => tone(900, 300, .08, .025, 'sawtooth'), die: () => { tone(300, 70, .12, .04); hiss(.08, .04, 1800); },
  gate: () => { hiss(.18, .16, 500); tone(110, 50, .15, .08, 'triangle'); }, boom: () => { hiss(.35, .2, 700); tone(120, 35, .3, .12, 'triangle'); },
  spec: () => [330, 440, 660, 880].forEach((f, i) => tone(f, f * 1.1, .12, .05, 'square', i * .05)), horn: () => { tone(147, 147, .3, .05, 'sawtooth'); tone(196, 196, .45, .05, 'sawtooth', .2); },
  boss: () => { tone(98, 60, .9, .12, 'sawtooth'); tone(104, 62, .9, .1, 'sawtooth'); }, win: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, .22, .06, 'square', i * .12)), lose: () => [330, 294, 220, 147].forEach((f, i) => tone(f, f * .97, .35, .06, 'square', i * .2)),
  coin: () => { tone(988, 988, .06, .05); tone(1319, 1319, .16, .05, 'square', .06); }, click: () => tone(440, 520, .04, .03), learn: () => [523, 659, 988].forEach((f, i) => tone(f, f, .12, .05, 'triangle', i * .07)), forge: () => { tone(1500, 900, .12, .05, 'triangle'); hiss(.05, .08, 4000); }
};

// ---------- збереження ----------
const KEY = 'ostannia-brama-1';
function save() { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} }
const oldSeason = o => !!o && o.v === 1 && Array.isArray(o.units) && (o.se || 1) !== SEASON;
function valid(o) { return o && o.v === 1 && o.se === SEASON && Array.isArray(o.units) && o.units.length && o.units.every(u => UNITS[u.k] && u.w && WEAP[u.w.t]) && Array.isArray(o.inv) && o.inv.every(i => WEAP[i.t] && RAR[i.r] && Array.isArray(i.mods) && i.mods.every(m => MODS[m[0]])) && o.day >= 1 && o.opt && o.stats && o.dun && o.ach; }

// ---------- інтерфейс ----------
let jsel = null, autoT = 0, scr = 'title', tab = 'team', sel = 0, isel = null, res = null, paused = false, toastT;
function toast(t) { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => e.className = '', 2600); }
function confirmBox(text, yes, fn) { $('#modal').innerHTML = `<div class="box"><p>${text}</p><div class="row"><button data-a="no">Ні</button><button class="hot" data-a="yes">${yes}</button></div></div>`; $('#modal').hidden = false; confirmBox.fn = fn; $('#modal [data-a=no]').focus(); }
const closeModal = () => { $('#modal').hidden = true; };

// помічники в крамниці й замкнені кнопки там, де їх умикають
const auLock = (k, n) => `<button class="aul" data-a="auto" title="Помічник «${AUTO[k].n}», ${sparks(AUTO[k].c)}"><i class="lk"></i>${n} <i class="spark"></i>${AUTO[k].c}</button>`;
const auShop = () => `<h2 id="aus">Помічники <small>роблять рутину за вас, куплене лишається назавжди</small></h2><p class="aup"><b><i class="spark"></i>${fmt(G.re.isk)}</b> Іскри пекла дають за переродження, починаючи зі складності «Важка». Що важче й довше життя, то більше іскор, а найбільше їх у «Пеклі».</p>
    <div class="list wide">${Object.keys(AUTO).map(k => { const A = AUTO[k], own = au(k), on = !!G.opt[k]; return `<div class="line aux${own ? ' own' : ''}">${icon(A.i, '#ff8a4a', 60)}<div><strong>${A.n}</strong><p>${A.d.charAt(0).toUpperCase() + A.d.slice(1)}</p></div>${own ? `<button data-a="opt" data-v="${k}" aria-pressed="${on}">${on ? 'Увімкнено' : 'Вимкнено'}</button>` : `<button class="hot" data-a="aubuy" data-v="${k}" ${G.re.isk < A.c ? 'disabled' : ''} aria-label="Купити: ${A.n}, ${sparks(A.c)}"><i class="spark"></i>${A.c}</button>`}</div>`; }).join('')}</div>`;
const TABS = {team: 'Команда', gear: 'Зброя', shop: 'Крамниця', dun: 'Підземелля', lab: 'Лабораторія', ach: 'Досягнення', re: 'Переродження', set: 'Ще'};
const itemName = w => `${WEAP[w.t].n}${w.e ? ' +' + w.e : ''}`;
const weapCell = (w, a, on) => `<button class="cell${on ? ' on' : ''}" style="--r:${RAR[w.r].c}" data-a="${a}" data-v="${w.id}" aria-label="${itemName(w)}, ${RAR[w.r].n}, рівень ${w.l}">${pic('wep', w.t, 42)}<i>${w.l}</i>${w.nw ? '<b>нова</b>' : ''}${w.lk ? '<u></u>' : ''}</button>`;

const jewName = i => `${JEW[i.j].n}${i.e ? ' +' + i.e : ''}`;
const jewCell = (i, on) => `<button class="cell${on ? ' on' : ''}" style="--r:${RAR[i.r].c}" data-a="jew" data-v="${i.id}" aria-label="${jewName(i)}, ${RAR[i.r].n.toLowerCase()} прикраса">${pic('jew', i.j, 42)}${i.nw ? '<b>нова</b>' : ''}${i.lk ? '<u></u>' : ''}</button>`;
const lootCell = i => `<div class="cell" style="--r:${RAR[i.r].c}">${i.j ? pic('jew', i.j, 42) : pic('wep', i.t, 42) + `<i>${i.l}</i>`}</div>`;
function jewPanel(i, u) {
  const J = JEW[i.j], o = G.units.find(x => x[J.s] === i), c = u[J.s], ec = jEnh(i), all = k => JEW[k].all ? ' для всієї зграї' : '';
  return `<div class="wbig" style="--r:${RAR[i.r].c}">${pic('jew', i.j, 84)}</div><h3 style="color:${RAR[i.r].c}">${jewName(i)}</h3><p class="mut">${i.g ? `Реліквія, ${SLOTS[J.s]}. Здобута з вартового ${i.g}-го дня, складність «${DF[i.df].n}»` : `${RAR[i.r].n} прикраса, ${SLOTS[J.s]}`}</p><p class="up">${jTxt(i)}${all(i.j)}</p>${(i.ex || []).map(k => `<p class="up">${jTxt(i, k)}${all(k)}</p>`).join('')}<p class="mut">Лишиться з вами після переродження.</p>${J.all ? '<p>Діє, доки власник у команді.</p>' : ''}
    <p class="mut">${o ? 'Носить: ' + UNITS[o.k].n : c ? `Зараз носить ${UNITS[u.k].n}: ${jewName(c)}, ${jTxt(c)}` : `${UNITS[u.k].n}: гніздо вільне`}</p>
    <div class="col">${o === u ? `<button data-a="unwear" data-v="${J.s}" ${!i.g && jBag() >= JMAX ? 'disabled' : ''}>Зняти</button>` : `<button class="hot" data-a="wear">Дати: ${UNITS[u.k].n}</button>`}<button data-a="jenh" ${i.e >= JENH || G.re.md < ec ? 'disabled' : ''}>${i.e >= JENH ? 'Покращено повністю' : `Покращити до +${i.e + 1} <i class="medal"></i>${ec}`}</button>${i.e < JENH && G.re.md < ec ? `<p class="mut">У вас ${medals(G.re.md)}. Вони падають із вартових кожного 50-го дня.</p>` : ''}${o || i.g ? '' : `<button data-a="jlock" aria-pressed="${!!i.lk}">${i.lk ? 'Зняти замок' : 'Замкнути від продажу'}</button><button data-a="jsell" ${i.lk ? 'disabled' : ''}>Продати <span class="coin"></span>${fmt(jSell(i))}</button>`}</div>`;
}
function weapInfo(w, u) {
  const T = WEAP[w.t], s = stat(u, w), c = u.w === w || !canUse(u, w) ? null : stat(u).dps, d = c ? Math.round((s.dps / c - 1) * 100) : 0;
  const v = x => x >= 1.25 ? 'up' : x < .8 ? 'dn' : '';
  return `<h3 style="color:${RAR[w.r].c}">${itemName(w)}</h3><p class="mut">${RAR[w.r].n}, рівень ${w.l}. Властивостей: ${w.mods.length}</p>
  <dl><dt>Шкода за секунду</dt><dd>${fmt(s.dps)}${c ? ` <span class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '+' : ''}${d}%</span>` : ''}</dd><dt>Шкода</dt><dd>${fmt(s.dmg)}</dd><dt>${T.lash ? 'Ударів' : T.huge || T.fan ? 'Кидків' : 'Пострілів'} за секунду</dt><dd>${s.rate.toFixed(1).replace('.', ',')}</dd><dt>${T.huge ? 'Кидки / перепочинок' : 'Набої / перезарядка'}</dt><dd>${s.ammo} / ${s.rl.toFixed(1).replace('.', ',')} с</dd><dt>Проти броні</dt><dd class="${v(s.arm)}">${Math.round(s.arm * 100)}%</dd><dt>Проти магів</dt><dd class="${v(s.mag)}">${Math.round(s.mag * 100)}%</dd></dl>
  ${T.huge ? '<p>Летить крізь поле й б’є всіх, кого зачепить. Перший удар +70% шкоди, великих ворогів і ватажків рубає двічі.</p>' : T.soul ? '<p>Сама знаходить ціль і проходить крізь ворога до наступного.</p>' : T.tongue ? '<p>Дістає через усе поле й чіпляє ще одного ворога поруч.</p>' : T.duo ? '<p>Кожен другий постріл сильніший на 60% і пробиває ворога.</p>' : T.lash ? '<p>Пронизує всіх на своєму шляху й підпалює.</p>' : T.fan ? `<p>Летять віялом, по ${T.fan} за кидок.</p>` : T.puddle ? '<p>Лишає калюжу, що отруює всіх, хто в неї ступить.</p>' : T.splash ? '<p>Вибух зачіпає ворогів поруч.</p>' : T.pierce ? '<p>Пробиває кількох ворогів.</p>' : ''}${w.mods.map(m => `<p class="up">+${m[1]}% ${MODS[m[0]].n}</p>`).join('')}`;
}

let lnum = 1; // скільки рівнів перка вчити за раз
function awakePanel(u) {
  const n = awLv(u), c = awCost(n), L = awNeed(n), ok = G.seal >= c && u.lv >= L;
  return `<h3>Пробудження ${n ? `<small>ступінь ${n}, +${n * AWD * 100}% шкоди</small>` : ''}</h3>${[1, 2, 3].filter(i => i <= n).map(i => `<p class="up">${awText(u.k, i)}</p>`).join('')}<p>${n ? 'Далі. ' : ''}${awText(u.k, n + 1)}. Ще +${AWD * 100}% шкоди.</p><ul class="need"><li class="${G.seal >= c ? 'ok' : ''}"><i class="seal"></i>печатей ${Math.min(G.seal, c)} з ${c}</li><li class="${u.lv >= L ? 'ok' : ''}">рівень героя ${Math.min(u.lv, L)} з ${L}</li></ul><button class="${ok ? 'hot' : ''}" data-a="awake" ${ok ? '' : 'disabled'}>Пробудити <i class="seal"></i>${c}</button>${G.seal < c ? '<p class="mut">Печаті падають із вартових кожного 50-го дня, а щосотого їх більше.</p>' : ''}`;
}
function perkBtn(u, k) {
  const S = SKILLS[k], l = u.sk[k] || 0, full = l >= S.max, lock = full ? '' : lockOf(u, k), [tn, tc] = PTYPE[S.c];
  return `<button class="perk${l ? ' has' : ''}${full ? ' full' : ''}${lock ? ' lock' : ''}" style="--c:${tc}" data-a="learn" data-v="${k}" ${canLearn(u, k) ? '' : 'disabled'}>${icon(PICO[k], tc, 56)}<strong>${S.n}</strong><em>${l}/${S.max}</em><span>${S.d(Math.max(1, l), u.k)}${l && !full ? `<br><b>далі: ${S.d(l + 1, u.k)}</b>` : ''}</span><small>${tn}${lock ? ', відкриється: ' + lock : ''}</small></button>`;
}
function perkTree(u) {
  const all = Object.keys(PERKS[u.k]), own = all.filter(k => !SKILLS[k].lg), com = Object.keys(SKILLS).filter(k => !SKILLS[k].u && !SKILLS[k].lg), lg = Object.keys(SKILLS).filter(k => SKILLS[k].lg && (!SKILLS[k].u || SKILLS[k].u === u.k)), T = t => own.filter(k => SKILLS[k].t === t).map(k => perkBtn(u, k)).join('');
  return `<h2>Перки: ${UNITS[u.k].n} <small>вільних очок: ${u.sp}</small></h2>
  <div class="row"><button class="hot" data-a="autolearn" ${u.sp ? '' : 'disabled'}>Розподілити за мене</button><button data-a="respec" ${Object.keys(u.sk).length && G.gold >= respecCost(u) ? '' : 'disabled'}>Скинути перки <span class="coin"></span>${fmt(respecCost(u))}</button><span class="seg" role="group" aria-label="Рівнів за раз">${[1, 10, 100].map(n => `<button data-a="lnum" data-v="${n}" aria-pressed="${lnum === n}">×${n}</button>`).join('')}</span></div>
  <h3>Власні</h3><div class="tree">${T(1)}</div><div class="tree">${T(2)}</div><div class="tree cap">${T(3)}</div><h3>Загальні</h3><div class="tree">${com.map(k => perkBtn(u, k)).join('')}</div><h3>Довгий шлях <small>до 9999 рівнів</small></h3><div class="tree">${lg.map(k => perkBtn(u, k)).join('')}</div>
  <h3>Лють зграї</h3><p class="mut">Шкала в бою росте від ударів по брамі, а трохи й від убивств. Коли вона повна, уся зграя ${(RAGE.t + aura('grudge') * .8 + re('long') * .3).toFixed(1).replace('.0', '').replace('.', ',')} с має +${RAGE.dmg * 100}% шкоди й +${RAGE.rate * 100}% темпу атаки.</p>`;
}

const VIEW = {
  team() {
    const us = G.units, u = us[sel] || us[0], s = stat(u), D = UNITS[u.k], hc = hireCost(), off = Object.keys(UNITS).filter(k => !us.some(x => x.k === k)), n = team().length;
    return `${campView('team', u)}<div class="two"><section>${perkTree(u)}
    <h2>Найм <small>місць зайнято ${n} з ${slots()}</small></h2>
    ${off.length ? `<div class="list">${off.map(k => `<div class="line">${pic('mon', k, 48)}<div><strong>${UNITS[k].n}</strong><p class="up">${UNITS[k].role}</p><p>${UNITS[k].trait}</p></div><button ${G.gold < hc ? 'disabled' : ''} data-a="hire" data-v="${k}" aria-label="Найняти: ${UNITS[k].n}, ${hc} золота"><span class="coin"></span>${fmt(hc)}</button></div>`).join('')}</div><p class="mut">Ціна однакова для всіх і росте з кожним найнятим.</p>` : '<p>Усі герої вже у вас на службі.</p>'}
    <h2>Синергії</h2><div class="list">${SYN.map((y, i) => `<div class="line syn${hasSyn(i) ? ' on' : ''}"><div class="duo">${pic('mon', y.u[0], 32)}${pic('mon', y.u[1], 32)}</div><div><strong>${y.n}</strong><p>${y.d}</p></div><span>${hasSyn(i) ? 'діє' : ''}</span></div>`).join('')}</div></section>
    <section class="panel"><div class="who">${pic('mon', u.k, 96)}<div><h2>${D.n}</h2><p>${D.role}, рівень ${u.lv}</p><div class="bar"><i style="width:${u.xp / xpNeed(u.lv) * 100}%"></i></div><p class="mut">Досвід ${Math.floor(u.xp)} / ${xpNeed(u.lv)}</p></div></div>
    <p>${D.trait}</p><p><strong>${D.sn}.</strong> ${D.sd} Перезарядка ${s.cd.toFixed(0)} с.</p>
    <p class="mut">Улюблена зброя: ${FAV[u.k].map(w => WEAP[w].n.toLowerCase()).join(', ')}.</p>
    <div class="wep" style="--r:${RAR[u.w.r].c}">${pic('wep', u.w.t, 42)}<div>${itemName(u.w)}, рівень ${u.w.l}<br><strong>${fmt(s.dps)} шкоди за секунду</strong></div><button data-a="togear">Змінити</button></div>
    ${awakePanel(u)}
    ${u === us[0] ? '<p class="mut">Веде зграю: у бою стріляє туди, куди ви тиснете, і тоді б’є на 25% сильніше.</p>' : `<button class="gap" data-a="bench">${u.on ? 'Відправити на відпочинок' : 'Повернути в команду'}</button>`}</section></div>`;
  },
  gear() {
    const u = G.units[sel] || G.units[0], w = [...G.inv, ...G.units.map(x => x.w)].find(i => i.id === isel) || u.w, own = G.units.find(x => x.w === w), ji = jCur();
    const inv = [...G.inv].sort((a, b) => canUse(u, b) - canUse(u, a) || stat(u, b).dps - stat(u, a).dps), ec = enhCost(w);
    return `${campView('gear', u, ji || w)}<div class="two"><section><h2>Спорядження <small>${UNITS[u.k].n}</small></h2><div class="bag">${weapCell(u.w, 'item', !ji && u.w === w)}${Object.keys(SLOTS).map(s => u[s] ? jewCell(u[s], u[s] === ji) : `<div class="cell none"><span>${SLOTS[s]}</span></div>`).join('')}</div>
    <h2>Торба <small>${G.inv.length} з ${bagMax()}</small></h2>
    ${inv.length ? `<div class="bag">${inv.map(i => weapCell(i, 'item', !ji && i === w)).join('')}</div>` : '<p>Порожньо. Зброя випадає з ворогів, найкраща — з ватажків.</p>'}
    <div class="row"><button class="hot" data-a="auto" ${inv.length || G.jew.length ? '' : 'disabled'}>Роздати найкраще</button><button data-a="sellall" ${inv.some(i => !i.lk) ? '' : 'disabled'}>Продати все незамкнене</button></div>
    <label class="opt">Одразу продавати здобич <select id="autosell"><option value="0">ніколи</option><option value="1">звичайну</option><option value="2">до магічної</option><option value="3">до рідкісної</option></select></label>
    <h2>Прикраси <small>${jBag()} з ${JMAX}, реліквії місця не займають</small></h2>${G.jew.length ? `<div class="bag">${[...G.jew].sort((a, b) => b.r - a.r || jScore(b) - jScore(a)).map(i => jewCell(i, i === ji)).join('')}</div>` : '<p>Порожньо. Прикраси випадають з ватажків, а наймогутніші дають вартові кожного 25-го дня.</p>'}</section>
    <section class="panel">${ji ? jewPanel(ji, u) + '</section></div>' : `<div class="wbig" style="--r:${RAR[w.r].c}">${pic('wep', w.t, 84)}</div>${weapInfo(w, own || u)}
    <p class="mut">${own ? 'В руках: ' + UNITS[own.k].n : 'Порівняно зі зброєю: ' + UNITS[u.k].n}</p>
    <div class="col">${own ? '' : `<button class="hot" data-a="equip" ${canUse(u, w) ? '' : 'disabled'}>${canUse(u, w) ? 'Дати: ' + UNITS[u.k].n : WEAP[w.t].only ? 'Підніме лише ' + UNITS[WEAP[w.t].only].n : UNITS[u.k].n + ' бере тільки: ' + WEAP[SOLO[u.k]].n.toLowerCase()}</button>`}<button data-a="enh" ${w.e >= 10 || G.gold < ec ? 'disabled' : ''}>${w.e >= 10 ? 'Загартовано повністю' : `Загартувати до +${w.e + 1} <span class="coin"></span>${fmt(ec)}`}</button>${w.r < 4 ? `<button data-a="grade" ${G.gold < gradeCost(w) ? 'disabled' : ''}>Грейд «${RAR[w.r + 1].n}» і ще одна властивість <span class="coin"></span>${fmt(gradeCost(w))}</button>` : ''}${own ? '' : `<button data-a="lock" aria-pressed="${!!w.lk}">${w.lk ? 'Зняти замок' : 'Замкнути від продажу'}</button><button data-a="sell" ${w.lk ? 'disabled' : ''}>Продати <span class="coin"></span>${fmt(sellPrice(w))}</button>`}</div></section></div>`}`;
  },
  shop() {
    const S = shop(), rc = rerollCost(); S.seen = 1;
    const row = i => { const p = price(i), full = !roomFor(i), b = bestFor(i), n = itemName(i); return `<div class="line good${i.keep ? ' kept' : ''}">${lootCell(i)}<div><strong style="color:${RAR[i.r].c}">${n}</strong><p>${RAR[i.r].n}, рівень ${i.l}</p>${i.mods.length ? `<p>${i.mods.map(m => `+${m[1]}% ${MODS[m[0]].n}`).join(', ')}</p>` : ''}${b ? b[1] > .005 ? `<p class="up">${UNITS[b[0].k].n}: +${Math.round(b[1] * 100)}% шкоди за секунду</p>` : '<p>Слабша за те, що вже є в команди</p>' : '<p>Зараз нікому в команді не підходить</p>'}</div><div class="buy"><button ${G.gold < p || full ? 'disabled' : ''} data-a="buy" data-v="${i.id}" aria-label="Купити: ${n}, ${p} золота">${full ? 'Немає місця' : `<span class="coin"></span>${fmt(p)}`}</button><button class="keep" data-a="keep" data-v="${i.id}" aria-pressed="${!!i.keep}" aria-label="${i.keep ? 'Зняти замок' : 'Відкласти'}: ${n}"><i class="lk"></i>${i.keep ? 'Замкнено' : 'Замкнути'}</button></div></div>`; };
    const K = S.it.filter(i => i.keep), W = S.it.filter(i => !i.keep);
    return `${campView('shop')}<div class="row"><p>Новий товар після кожного прожитого дня. Зброя тут рідкісніша, ніж випадає в бою. Замкнене чекає на вас за тією самою ціною, доки не купите.</p><button data-a="reroll" ${G.gold < rc ? 'disabled' : ''}>Оновити товар <span class="coin"></span>${fmt(rc)}</button></div>
    ${K.length ? `<h2>Відкладено <small>${K.length} з ${KEEP}</small></h2><div class="list wide">${K.map(row).join('')}</div>` : ''}<h2>Товар ${G.day}-го дня</h2>${W.length ? `<div class="list wide">${W.map(row).join('')}</div>` : '<p>Усе розкуплено. Наступний завіз після прожитого дня.</p>'}${auShop()}`;
  },
  dun() {
    return `${HALL.dun.html()}
    <div class="list wide">${Object.keys(DUN).map(k => { const D = DUN[k], l = dun(k), c = dunCost(k), m = l >= D.max, nx = nextLook(k, l), n = Math.min(10, D.max - l), cn = dunCost(k, n); return `<div class="line bld${l ? '' : ' no'}"><div class="pic"><img class="px" alt="" src="${buildArt(k, Math.max(1, l)).toDataURL()}" width="136" height="120"><b>${l || ''}</b></div><div><strong>${D.n}</strong><p>${D.d(l)}</p>${m ? '' : `<p class="up">Далі: ${D.d(l + 1)}</p>`}${nx > 1 ? `<p class="lk">${nx === l + 1 ? 'Наступний рівень змінить вигляд' : `Новий вигляд на ${nx}-му рівні`}</p>` : ''}</div>${m ? '<span>найвищий рівень</span>' : `<div class="buy"><button ${G.gold < c ? 'disabled' : ''} data-a="build" data-v="${k}" aria-label="${l ? 'Покращити' : 'Збудувати'}: ${D.n}, ${c} золота"><em>${l ? 'Покращити' : 'Збудувати'}</em><span class="coin"></span>${fmt(c)}</button>${n > 1 ? `<button class="x10" ${G.gold < cn ? 'disabled' : ''} data-a="build" data-v="${k}:${n}" aria-label="${D.n}: одразу ${n} рівнів, ${cn} золота">×${n} <span class="coin"></span>${fmt(cn)}</button>` : ''}</div>`}</div>`; }).join('')}</div>`;
  },
  lab: () => HALL.lab.html() + labView(),
  ach() {
    const gs = [0, 1, 2, 3].map(i => (Math.ceil(G.day / 25) + i) * 25);
    const guards = `<h2>Вартові <small>приходять кожного 25-го дня</small></h2><div class="list wide">${gs.map(d => { const R = relicAt(d) ? mkRelic(d) : null; if (R) G.nid--; const m = medalsAt(d), s = sealsAt(d), g = guardIx(d); return `<div class="line grd"><img class="px" alt="" src="${IMG.foe['g' + g]}"><div><strong>День ${d}: ${guardName(d)}</strong><p class="dn">${GUARDS[g].d || BOSS_INFO[FOES[GUARDS[g].b].boss]}</p><p>${R ? `<span class="up">Реліквія: ${JEW[R.j].n}, ${jTxt(R)}</span>` : 'Реліквію вже здобуто, вдруге її не буде'}</p>${m ? `<p><i class="medal"></i>${medals(m)}${s ? `, <i class="seal"></i>${seals(s)}` : ''}</p>` : ''}</div></div>`; }).join('')}</div>
    <h3>Усі вартові</h3><div class="gal">${GUARDS.map((g, i) => { const seen = Object.keys(G.re.gd).some(q => (+q.split(':')[1] / 25 - 1) % GUARDS.length === i); return `<figure class="${seen ? '' : 'un'}" title="${seen ? g.d || BOSS_INFO[FOES[g.b].boss] : ''}"><img class="px" alt="" src="${IMG.foe['g' + i]}"><figcaption>${seen ? g.n : `День ${(i + 1) * 25}`}</figcaption></figure>`; }).join('')}</div>`;
    const val = a => Math.min(a[3](G.stats, G.re), a[4]), card = a => { const st = G.ach[a[0]], v = st ? a[4] : val(a), c = TIER_C[a[8]], md = achMd(a); return `<div class="ac${st === 2 ? ' done' : st ? ' rdy' : ''}" style="--c:${c}">${a[7].startsWith('m:') ? `<span class="gl mn">${pic('mon', a[7].slice(2), 48)}</span>` : icon(a[7], c, 60)}<div><strong>${a[1]}</strong><p>${a[2]}</p>${st === 2 ? '' : `<div class="bar"><i style="width:${v / a[4] * 100}%"></i></div>`}</div>${st === 2 ? '<span>отримано</span>' : st === 1 ? `<button class="hot" data-a="claim" data-v="${a[0]}"><span class="coin"></span>${fmt(G.av[a[0]] || achGold(a))}${md ? `<br><i class="medal"></i>${md}` : ''}</button>` : `<span>${fmt(v)} / ${fmt(a[4])}</span>`}</div>`; };
    const rdy = ACH.filter(a => G.ach[a[0]] === 1), got = L => L.filter(a => G.ach[a[0]]).length, near = () => ACH.filter(a => !G.ach[a[0]]).map(a => [a, val(a) / a[4]]).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]), L = achf === 'near' ? near() : ACH.filter(a => a[6] === achf && G.ach[a[0]] !== 1).sort((a, b) => (G.ach[a[0]] || 0) - (G.ach[b[0]] || 0));
    return `${HALL.ach.html()}<h2>Досягнення <small>здобуто ${got(ACH)} з ${ACH.length}, лишаються з вами після переродження</small></h2>
    ${rdy.length ? `<div class="row"><h3>Чекають на вас: ${rdy.length}</h3><button class="hot" data-a="claimall">Забрати все</button></div><div class="acs">${rdy.slice(0, 12).map(card).join('')}</div>` : ''}
    <div class="chips" role="group" aria-label="Розділ">${[['near', 'Найближчі', 'target star', '#8fd6cc'], ...Object.keys(ACH_C).map(k => [k, ...ACH_C[k]])].map(([k, n, ic, c]) => { const Q = ACH.filter(a => a[6] === k); return `<button data-a="achf" data-v="${k}" aria-pressed="${achf === k}">${icon(ic, c, 34)}${n}${Q.length ? ` <small>${got(Q)}/${Q.length}</small>` : ''}</button>`; }).join('')}</div><div class="acs">${L.map(card).join('')}</div>${guards}`;
  },
  re() {
    const R = G.re, ok = canRe(), g = reGain(), nt = (Math.floor(G.day / 10) + 1) * 10;
    const seg = `<div class="chips" role="group" aria-label="Розділ">${[['tree', 'Дерево', 'gem root', '#8fd3f0'], ['q', 'Завдання', 'scroll', '#d2a04a']].map(([k, n, ic, c]) => `<button data-a="rtab" data-v="${k}" aria-pressed="${rtab === k}">${icon(ic, c, 34)}${n}${k === 'q' && QUESTS.some(questOk) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>`;
    return `${HALL.re.html()}<section class="panel altar"><div><h2>${ok ? `Переродитися й отримати ${stones(g)}${sparkGain() ? ` та ${sparks(sparkGain())} пекла` : ''}` : 'Переродження ще спить'}</h2>
    <p>${ok ? G.day >= LONG.days ? 'Ви пройшли весь шлях із нагородами: далі каменів не більшає.' : `Зараз ${G.day}-й день. На ${nt}-му буде ${stones(reGain(nt))}. Кожні 10 днів додають більше за попередні, і так до ${LONG.days}-го.` : `Дійдіть до ${RE_DAY}-го дня за одне життя. Лишилося ${days(RE_DAY - G.day)}.`}</p>
    <p class="mut">Почнете з першого дня. Знову оберете героя. Зникнуть золото, зброя, споруди, герої з перками й пробудженням, печаті та лабораторія. Лишаться намиста, персні, медалі, досягнення, камені й куплене за них.</p></div>
    <div class="col"><p class="have"><i class="stone"></i>${fmt(R.st)}<small>каменів у вас</small></p><button class="fight" data-a="rebirth" ${ok ? '' : 'disabled'}>Переродитися</button></div></section>
    ${seg}${rtab === 'tree' ? reTree() : `<h2>Завдання <small>рахуються за всі життя</small></h2><div class="list wide">${[...QUESTS].sort((a, b) => questOk(b) - questOk(a) || (R.q[a.id] || 0) - (R.q[b.id] || 0)).map(q => { const x = Math.min(q.f(R), q.need), dn = R.q[q.id]; return `<div class="line${dn ? ' done' : ''}"><div><strong>${q.n}</strong><p>${q.d}</p><div class="bar"><i style="width:${x / q.need * 100}%"></i></div></div>${dn ? '<span>отримано</span>' : questOk(q) ? `<button class="hot" data-a="quest" data-v="${q.id}" aria-label="Забрати ${stones(q.st)}"><i class="stone"></i>${q.st}</button>` : `<span>${x} / ${q.need}<br><i class="stone"></i>${q.st}</span>`}</div>`; }).join('')}</div>`}`;
  },
  set() {
    const o = G.opt;
    return `<div class="two"><section><h2>Звук</h2><div class="vols">${volRow()}</div><h3>Звук убивства</h3><div class="row chips" role="group" aria-label="Звук убивства">${DIES.map((d, i) => `<button data-a="dies" data-v="${i}" aria-pressed="${i === (o.die || 0)}">${d[0]}</button>`).join('')}</div>
    <h2>Зручності</h2><div class="row">${Object.keys(AUTO).filter(k => AUTO[k].o).map(k => au(k) ? `<button data-a="opt" data-v="${k}" aria-pressed="${!!o[k]}">${AUTO[k].o}: ${o[k] ? 'так' : 'ні'}</button>` : auLock(k, AUTO[k].o)).join('')}<button data-a="opt" data-v="nonum" aria-pressed="${!!o.nonum}">Ховати числа шкоди: ${o.nonum ? 'так' : 'ні'}</button></div>
    ${foeList()}<h2>Як грати</h2><p>Усі механіки, герої, вороги й погода описані в пораднику. Там же вмикають і вимикають навчання.</p><button data-a="book">Відкрити порадник</button></section>
    <section class="panel"><h2>Збереження</h2><p>Гра зберігається сама в цьому браузері. Щоб перенести її на інший пристрій, скопіюйте код.</p><textarea id="code" rows="4" spellcheck="false" aria-label="Код збереження" placeholder="Код збереження"></textarea><div class="row"><button data-a="copy">Скопіювати мій код</button><button data-a="load">Завантажити код</button></div><h3>Почати спочатку</h3><p>Весь поступ буде стерто, разом із каменями й підсиленнями.</p><button data-a="reset">Нова гра</button></section></div>`;
  }
};

function renderBase() {
  const pts = team().reduce((s, u) => s + u.sp, 0), nw = G.inv.some(i => i.nw) || G.jew.some(i => i.nw), cl = Object.values(G.ach).includes(1), rc = repairCost(), hurt = G.hp < maxHp() - .5, boss = G.day % 5 === 0;
  $('#base').innerHTML = `<header><button class="home" data-a="home" title="На головний екран" aria-label="На головний екран"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 2.5 1.8 11.4l1.7 1.9L5 12v9.5h5.2v-6h3.6v6H19V12l1.5 1.3 1.7-1.9L18.5 8V3.5h-3v2Z" fill="currentColor"/></svg></button><div class="day"><h1>День ${G.day}</h1><p>${G.re.n ? `Життя ${G.re.n + 1}. ` : ''}${guardAt(G.day) ? `Сьогодні вартовий: ${guardName(G.day)}` : boss ? 'Сьогодні йде ' + FOES[['chief', 'pala', 'archm'][(G.day / 5 - 1) % 3]].n : 'Хвиль: ' + Math.min(4 + (G.day / 5 | 0), 8)}${freshFoe(G.day) ? `. Уперше йде ${FOES[freshFoe(G.day)].n.toLowerCase()}` : ''}</p></div>
  <div class="gold"><span class="coin"></span>${fmt(G.gold)}<small>платня ${fmt(payTotal())} на день</small></div>
  <div class="cur"><span title="Медалі"><i class="medal"></i>${fmt(G.re.md)}</span><span title="Печаті"><i class="seal"></i>${fmt(G.seal)}</span><span title="Камені"><i class="stone"></i>${fmt(G.re.st)}</span>${G.re.isk || G.df >= SPARK ? `<span title="Іскри пекла"><i class="spark"></i>${fmt(G.re.isk)}</span>` : ''}</div>
  <div class="hp"><div class="hpb" id="bhp"><canvas aria-hidden="true"></canvas></div><small>Брама ${fmt(Math.ceil(G.hp))} / ${fmt(maxHp())}</small>${hurt ? `<button data-a="repair" ${G.gold < 1 ? 'disabled' : ''} title="Полагодити браму" aria-label="Полагодити браму">${icon('hammer', '#d2a04a', 26)}<span class="rw">Полагодити</span> <span class="coin"></span>${fmt(Math.min(rc, G.gold))}</button>` : ''}</div>
  <div class="go"><button class="diff" data-a="diff" aria-pressed="${G.df > 1}" aria-expanded="${dfo}" aria-controls="dfm"><span><small>Складність</small>${df().n}</span><i class="car"></i></button>${dfo ? dfMenu() : ''}<button class="fight" data-a="fight">У бій</button></div></header>
  <nav>${Object.keys(TABS).map(k => `<button data-a="tab" data-v="${k}" class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${icon(...TAB_I[k], 34)}<span>${TABS[k]}</span>${(k === 'team' && pts) || (k === 'gear' && nw) || (k === 'shop' && !shop().seen && tab !== 'shop') || (k === 'ach' && cl) || (k === 'lab' && !G.lab.cur && !G.opt.lab) || (k === 're' && QUESTS.some(questOk)) ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav><main><div class="wxr">${wxChip(G.day)}<button data-a="book">${icon('scroll', '#d2a04a', 26)}Порадник</button></div>${VIEW[tab]()}</main>`;
  const a = $('#autosell'); if (a) a.value = G.opt.sell; campFit(); baseBar(0);
}

function stuckTip() { // після двох поразок на одному дні гра підказує, що робити
  if (canRe()) return `<div class="relic"><i class="stone"></i><div><h3>Схоже, ця команда далі не пройде</h3><p class="up">Переродження зараз дасть ${stones(reGain())}. Якщо вкласти їх у «${RE.dmg.n}», шкода зросте на ${fmt(reBoost(reGain()))}%.</p></div><button data-a="tore">До переродження</button></div>`;
  const sp = team().reduce((a, u) => a + u.sp, 0), t = [sp && `вивчіть перки (вільних очок: ${sp})`, team().length < slots() && 'найміть монстра на вільне місце', 'покращте споруди й зброю'].filter(Boolean).join(', ');
  return `<p class="up">Команді бракує сили: ${t}. Переродження відкриється на ${RE_DAY}-му дні.</p>`;
}
function renderResult() {
  const r = res, m = Math.max(1, ...r.done.map(d => d[1])); $('#result').className = r.win ? '' : 'lost';
  $('#result').innerHTML = `<div class="box big"><h1>${r.win ? `День ${r.day} пережито` : 'Браму проламано'}</h1><p>${r.win ? (r.hurt ? `Брама втратила ${fmt(r.hurt)} міцності.` : 'Брама ціла, ані подряпини!') : r.tired ? `Поразок на дні ${r.day}: ${r.fails}. Повтори дають лише 30% золота, досвіду й здобичі.` : `Монстри відбудували браму. Половина золота й здобичі вціліла, спробуйте ще раз.${r.fails === 2 ? ' Наступна поразка на цьому дні дасть лише 30%.' : ''}`}</p>${r.open ? '<p class="up">Відкрилося переродження: можна почати нове життя з постійними підсиленнями.</p>' : !r.win && r.fails > 1 ? stuckTip() : ''}
  ${r.relic ? `<div class="relic">${pic('jew', r.relic.j, 64)}<div><h3>Реліквія: ${JEW[r.relic.j].n}</h3><p class="up">${[r.relic.j, ...r.relic.ex].map(k => jTxt(r.relic, k)).join(', ')}</p></div></div>` : ''}${r.df ? `<p class="up">Відкрилася складність «${r.df}». Її можна обрати для наступного життя.</p>` : ''}
  <div class="two"><section><h3>Хто скільки шкоди завдав</h3>${r.done.map(d => `<div class="dmg">${pic('mon', d[0], 32)}<div class="bar"><i style="width:${d[1] / m * 100}%"></i></div><span>${fmt(d[1])}</span></div>`).join('')}
  ${(r.lab || []).map(n => `<p class="up">Вивчено: ${n}</p>`).join('')}${r.ups.map(u => `<p class="up">${UNITS[u[0]].n}: рівень ${u[1]}</p>`).join('')}${r.ach.slice(0, 5).map(a => `<p class="up">Досягнення: ${a[1]}</p>`).join('')}${r.ach.length > 5 ? `<p class="up">І ще досягнень: ${r.ach.length - 5}</p>` : ''}</section>
  <section><h3>Скарбниця</h3><dl><dt>Переможено героїв</dt><dd>${r.kills}</dd><dt>Золото з бою</dt><dd>+${fmt(r.gold)}</dd>${r.md ? `<dt>Медалі</dt><dd><i class="medal"></i>+${r.md}</dd>` : ''}${r.seal ? `<dt>Печаті</dt><dd><i class="seal"></i>+${r.seal}</dd>` : ''}${r.bank ? `<dt>Скарбниця</dt><dd>+${fmt(r.bank)}</dd>` : ''}${r.stat ? `<dt>Статуї слави</dt><dd>+${fmt(r.stat)}</dd>` : ''}${r.fix ? `<dt>Ремонт брами</dt><dd>−${fmt(r.fix)}</dd>` : ''}${r.sold ? `<dt>Продано здобичі</dt><dd>+${fmt(r.sold)}</dd>` : ''}${r.pay ? `<dt>Платня монстрам</dt><dd>−${fmt(r.pay)}</dd>` : ''}</dl></section></div>
  ${r.loot.length ? `<h3>Здобич</h3><div class="bag">${r.loot.map(lootCell).join('')}</div>` : ''}
  ${autoT > 0 ? `<button class="fight" data-a="fight">Далі через <span id="cnt">${Math.ceil(autoT)}</span></button>` : ''}<div class="row ends"><button class="${autoT > 0 ? '' : 'fight'}" data-a="tocamp">До підземелля</button>${r.win && au('next') ? `<button data-a="nextauto" aria-pressed="${!!G.opt.next}">${G.opt.next ? 'Зупинити автостарт' : 'Далі самому, без зупинок'}</button>` : ''}</div></div>`;
}

const armNext = () => { autoT = G.opt.next && res && res.win && !res.open && !res.df ? 2 : 0; }; // автостарт чекає 2 с; після поразки не діє
function show(s) {
  scr = s; for (const k of ['title', 'pick', 'base', 'battle', 'result']) $('#' + k).hidden = k !== s;
  if (s === 'title') renderTitle(); if (s === 'pick') { pkL = null; renderPick(); } if (s === 'base') renderBase(); if (s === 'result') { armNext(); renderResult(); } if (s === 'battle') { hudBuild(); fit(); }
}
let dfo = false; // чи розгорнуто список складностей
function dfMenu() {
  const R = G.re, d1 = G.day === 1, cho = d1 ? G.df : R.df;
  return `<div class="dfm" id="dfm" role="group" aria-label="Складність"><p>${d1 ? 'Можна змінити, поки не минув перший день.' : 'Вибір почне діяти з наступного життя.'}</p>${DF.map((D, i) => { const op = dfOpen(i), now = !d1 && i === G.df; return `<button data-a="df" data-v="${i}" aria-pressed="${i === cho}" ${op ? '' : 'disabled'} style="--c:${D.c}"><b>${i > 5 ? ROM[i - 6] : i + 1}</b><span><strong>${D.n}</strong><small>Здоров’я ×${mul(D.hp)}, удари ×${mul(D.dmg)}</small>${op ? R.best[i] ? `<small>Найкраще життя: ${days(R.best[i])}</small>` : '' : `<small class="dn">Закрито: ${DF_DAY} днів на «${DF[i - 1].n}»</small>`}</span><em>${i === cho ? now || d1 ? 'обрано' : 'далі' : now ? 'зараз' : ''}<i><i class="stone"></i>×${mul(D.st)}</i>${sparkK(i) ? `<i title="Іскри пекла за переродження"><i class="spark"></i>×${sparkK(i)}</i>` : ''}</em></button>`; }).join('')}</div>`;
}
const dfClose = () => { if (!dfo) return; dfo = false; const m = $('#dfm'); if (m) m.remove(); const b = $('.diff'); if (b) b.setAttribute('aria-expanded', false); };
document.addEventListener('click', e => { if (!e.target.closest('.dfm,.diff')) dfClose(); }, true);
let rtab = 'tree', had = false, pk = {k: 'guts', re: 0}, achf = 'near'; // had — чи є збережена гра; pk — вибір героя: re — камені, якщо це переродження
function renderTitle() {
  $('#tbtn').innerHTML = had ? `<button class="fight" data-a="play">Продовжити</button><p class="sv">День ${G.day}${G.re.n ? `, життя ${G.re.n + 1}` : ''}. Веде ${UNITS[G.units[0].k].n}</p><button data-a="fresh">Нова гра</button>` : '<button class="fight" data-a="fresh">Почати гру</button>';
  const L = ['ghost', 'imp', 'garg', 'guts', 'gob', 'mad', 'mush', 'bat', 'eye'], a = had ? L.indexOf(G.units[0].k) : 4; if (a >= 0) [L[a], L[4]] = [L[4], L[a]]; // ватаг збереженої гри стоїть посередині
  $('#mob').innerHTML = L.map((k, i) => `<button data-a="poke" data-v="${k}" aria-label="${UNITS[k].n}" style="--d:${-(i * .37).toFixed(2)}s"><img class="px" alt="" src="${IMG.mon[k]}"></button>`).join(''); $('#quip').hidden = true; titleFit();
}
function hudBuild() {
  $('#specs').innerHTML = B.us.map((b, i) => `<button data-a="spec" data-v="${i}" aria-label="${UNITS[b.u.k].sn}">${pic('mon', b.u.k, 40)}<span>${UNITS[b.u.k].sn}</span><i></i><kbd>${i + 1}</kbd></button>`).join('');
  hudOpts();
}
function hudOpts() { $('#bspd').textContent = '×' + G.opt.speed; $('#bpause').textContent = paused ? 'Далі' : 'Пауза'; $('#bauto').setAttribute('aria-pressed', G.opt.auto); if (paused && $('#pause').hidden) $('#pvol').innerHTML = volRow(); $('#pause').hidden = !paused; }
function hud() {
  $('#hhp span').textContent = `${fmt(Math.ceil(G.hp))} / ${fmt(maxHp())}`;
  const rg = B.raging > 0; $('#hrage span').textContent = rg ? `Лють! ${Math.ceil(B.raging)} с` : `Лють ${Math.floor(Math.min(99, B.rage))}%`;
  $('#hw').textContent = `Хвиля ${B.wave} / ${B.waves}`; $('#hg').textContent = fmt(B.gold); $('#hl').textContent = B.loot.length; $('#hn').textContent = B.foes.length;
  [...$('#specs').children].forEach((e, i) => { const b = B.us[i]; e.lastElementChild.previousElementSibling.style.height = b.cd / b.s.cd * 100 + '%'; e.classList.toggle('rdy', b.cd <= 0); });
  const t = B.over ? (B.over === 'win' ? 'Загарбників розбито!' : 'Браму проламано') : B.banner > 0 ? `День ${B.day}` : B.noteT > 0 ? B.note : ''; const n = $('#note'); if (n.textContent !== t) n.textContent = t; n.className = t ? t.length > 26 ? 'on long' : 'on' : '';
}
function fit() { const f = $('#field'), r = Math.min(f.clientWidth / W, f.clientHeight / H); $('#stage').style.width = Math.floor(W * r) + 'px'; $('#stage').style.height = Math.floor(H * r) + 'px'; cv.style.imageRendering = W * r * devicePixelRatio >= cv.width ? 'pixelated' : 'auto'; }
const fitRO = new ResizeObserver(fit); fitRO.observe($('#field'));

// ---------- дії ----------
const uCur = () => G.units[sel] || G.units[0];
const plur = (n, a, b, c) => `${fmt(n)} ${n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c}`;
const medals = n => plur(n, 'медаль', 'медалі', 'медалей'), seals = n => plur(n, 'печать', 'печаті', 'печатей'), days = n => plur(n, 'день', 'дні', 'днів'), mul = v => v < 100 ? String(+v.toFixed(1)).replace('.', ',') : fmt(v);
const stones = n => `${fmt(n)} ${n % 10 === 1 && n % 100 !== 11 ? 'камінь' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'камені' : 'каменів'}`;
const jCur = () => jsel == null ? null : [...G.jew, ...G.units.flatMap(x => [x.nk, x.rg])].find(i => i && i.id === jsel) || null;
const iCur = () => [...G.inv, ...G.units.map(x => x.w)].find(i => i.id === isel) || uCur().w;
const pay = c => { if (G.gold < c) { toast('Бракує золота'); return false; } G.gold -= c; return true; };
const endTest = () => { if (B && B.test) { G = JSON.parse(B.test); B = null; } };
const ACT = {
  play() { show('base'); if (moved) { moved = false; save(); toast('Перки оновлено: усі очки повернуто, розподіліть їх заново'); } },
  fresh() { const go = () => { pk = {k: pk.k, re: 0}; show('pick'); $('#pick').scrollTop = 0; }; if (had) confirmBox(`Почати нову гру? Коли оберете героя й почнете, збережена гра (день ${G.day}) зникне назавжди, разом із каменями й досягненнями.`, 'Почати нову', go); else go(); },
  hero(k) { pkQ = 0; pk.k = k; renderPick(); }, hstep(d) { pickStep(+d); }, hpoke() { pickPoke(); }, pback() { show(pk.re || pk.set ? 'base' : 'title'); },
  pgo() { sel = 0; isel = jsel = null; if (pk.re) { rebirth(pk.re, pk.k); tab = 're'; save(); show('base'); $('#base').scrollTop = 0; fx.sound('rage'); toast(`Життя ${G.re.n + 1} почалося`); return; } const o = G && had ? G.opt : null; newGame(pk.k); if (o) for (const k of ['mute', 'music', 'vs', 'vm', 'die', 'speed']) if (o[k] != null) G.opt[k] = o[k]; if (o && o.gd && o.gd.no) G.opt.gd = o.gd; had = true; tab = 'team'; save(); startBattle(); paused = false; show('battle'); },
  keep(v) { const i = shop().it.find(x => x.id === +v); if (i) toast(keepItem(i) ? i.keep ? 'Товар відкладено: він чекатиме на вас' : 'Замок знято: завтра товар може зникнути' : `Відкласти можна не більше ${KEEP} товарів`); },
  lsel(id) { LT.sel = id; }, lz(v) { if (v === 'all') ltFit(); else if (v === 'big') LT.big = !LT.big; else ltScale(+v); if (v !== 'big') return 1; },
  achf(k) { achf = k; }, claimall() { let g = 0, n = 0; for (const a of ACH) if (G.ach[a[0]] === 1) { g += claimAch(a); n++; } if (n) { campHit(); fx.sound('coin'); toast(`Досягнень: ${n}, золота: +${fmt(g)}`); } },
  tab(v) { sold = -1; hopK = null; if (tab === 'gear') [...G.inv, ...G.jew].forEach(i => i.nw = 0); tab = v; isel = jsel = null; $('#base').scrollTop = 0; }, sel(v) { sel = +v; hopK = G.units[sel].k; }, selg(v) { sel = +v; isel = jsel = null; hopK = G.units[sel].k; }, camp(k) { return campTap(k); }, look(id) { return campLook(id); }, togear() { tab = 'gear'; isel = jsel = null; },
  hire(k) { if (!pay(hireCost())) return; const u = newHire(k); u.on = team().length < slots(); G.units.push(u); sel = G.units.length - 1; fx.sound('coin'); toast(u.on ? `${UNITS[k].n} тепер у команді` : 'Найнято, але в казармі немає місця. Розбудуйте її в підземеллі.'); },
  learn(k) { if (learn(uCur(), k, lnum)) fx.sound('learn'); }, lnum(n) { lnum = +n; },
  awake() { const u = uCur(); if (!awaken(u)) return; fx.shake(6); fx.sound('rage'); toast(`${UNITS[u.k].n}: пробудження, ступінь ${u.aw}`); },
  study(id) { if (!labOpen(id)) return; G.lab.cur = id; brew++; campHit(); fx.sound('learn'); }, df(i) { i = +i; if (!dfOpen(i)) return; dfo = false; G.re.df = i; if (G.day === 1) G.df = i; toast(G.day === 1 ? `Складність: ${DF[i].n}` : `«${DF[i].n}» почнеться з наступного життя`); },
  grade() { const w = iCur(); if (w.r >= 4 || !pay(gradeCost(w))) return; gradeUp(w); fx.sound('forge'); campHit(); toast(`Грейд «${RAR[w.r].n}»: +${w.mods[w.mods.length - 1][1]}% ${MODS[w.mods[w.mods.length - 1][0]].n}`); }, autolearn() { if (autoLearn(uCur())) fx.sound('learn'); },
  respec() { const u = uCur(), c = respecCost(u); confirmBox(`Скинути всі перки й повернути очки за ${fmt(c)} золота?`, 'Скинути', () => { if (pay(c)) { respec(u); G.hp = Math.min(G.hp, maxHp()); fx.sound('forge'); } }); },
  bench() { const u = uCur(); if (!u.on && team().length >= slots()) return toast('Немає вільного місця. Розбудуйте казарму.'); u.on = !u.on; },
  jew(v) { jsel = +v; jCur().nw = 0; }, wear() { wear(uCur(), jCur()); G.hp = Math.min(G.hp, maxHp()); fx.sound('forge'); }, unwear(s) { takeOff(uCur(), s); G.hp = Math.min(G.hp, maxHp()); },
  jenh() { const i = jCur(); if (i.e >= JENH || G.re.md < jEnh(i)) return; G.re.md -= jEnh(i); i.e++; G.stats.enh++; fx.sound('forge'); }, jlock() { const i = jCur(); i.lk = i.lk ? 0 : 1; },
  jsell() { const i = jCur(); if (i.lk || i.g || !G.jew.includes(i)) return; G.gold += jSell(i); G.jew.splice(G.jew.indexOf(i), 1); jsel = null; fx.sound('coin'); },
  buy(v) { const i = shop().it.find(x => x.id === +v); if (i && buyItem(i)) { sold = Math.random() * SOLD.length | 0; campHit(); fx.sound('coin'); toast(`Куплено: ${itemName(i)}. Чекає у вкладці «Зброя»`); } },
  reroll() { if (!pay(rerollCost())) return; stock(shop().n + 1); hawk++; sold = -1; campHit(); fx.sound('coin'); },
  item(v) { jsel = null; isel = +v; const w = iCur(); w.nw = 0; }, equip() { const w = iCur(); if (!canUse(uCur(), w)) return; equip(uCur(), w); isel = w.id; fx.sound('forge'); },
  enh() { const w = iCur(); if (w.e >= 10 || !pay(enhCost(w))) return; w.e++; G.stats.enh++; fx.sound('forge'); campHit(); },
  lock() { const w = iCur(); w.lk = w.lk ? 0 : 1; }, sell() { const w = iCur(); if (w.lk) return; G.gold += sellPrice(w); G.inv.splice(G.inv.indexOf(w), 1); isel = null; fx.sound('coin'); },
  sellall() { const s = G.inv.reduce((a, w) => a + (w.lk ? 0 : sellPrice(w)), 0); confirmBox(`Продати всю незамкнену зброю з торби за ${fmt(s)} золота? Те, що в руках у монстрів, лишиться.`, 'Продати', () => { G.gold += s; G.inv = G.inv.filter(w => w.lk); isel = null; fx.sound('coin'); }); },
  auto() { const n = autoEquip(); isel = jsel = null; fx.sound('forge'); toast(n ? 'Найкраще спорядження роздано' : 'У команди вже найкраще спорядження'); },
  build(v) { const k = v.split(':')[0], n = +(v.split(':')[1] || 1); if (dun(k) + n > DUN[k].max || !pay(dunCost(k, n))) return; const was = tierOf(k), hp = maxHp(); G.dun[k] = dun(k) + n; G.stats.bld += n; if (tierOf(k) > was) toast(was ? DUN[k].n + ': новий вигляд на полі бою' : DUN[k].n + ': тепер на полі бою'); G.hp += maxHp() - hp; fx.sound('forge'); builtK = k; campHit(); },
  repair() { repairGate(); fx.sound('forge'); },
  claim(k) { claimAch(ACH.find(a => a[0] === k)); fx.sound('coin'); },
  rtab(v) { rtab = v; }, diff() { dfo = !dfo; }, opt(k) { if (AUTO[k] && !au(k)) return; G.opt[k] = !G.opt[k]; },
  fight() { [...G.inv, ...G.jew].forEach(i => i.nw = 0); startBattle(); paused = false; show('battle'); }, tocamp() { tab = G.units.some(u => u.sp && u.on) ? 'team' : tab; const i = G.units.findIndex(u => u.sp && u.on); if (i >= 0) sel = i; show('base'); },
  copy() { const c = btoa(unescape(encodeURIComponent(JSON.stringify(G)))); $('#code').value = c; navigator.clipboard.writeText(c).then(() => toast('Код скопійовано'), () => { $('#code').select(); toast('Скопіюйте код із поля'); }); return 1; },
  load() { let o; try { o = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); } catch (e) {} if (!valid(o)) { toast(oldSeason(o) ? 'Це код минулого сезону, він уже не діє' : 'Це не схоже на код збереження'); return 1; } confirmBox(`Завантажити гру з ${+o.day}-го дня? Поточний поступ буде замінено.`, 'Завантажити', () => { G = o; migrate(G); sel = 0; isel = null; toast('Гру завантажено'); }); return 1; },
  rebuy(k) { const c = reCost(k); if (re(k) >= RE[k].max || G.re.st < c || reLock(k)) return; G.re.st -= c; const m = maxHp(); G.re.up[k] = re(k) + 1; G.hp += maxHp() - m; fx.sound('learn'); },
  quest(id) { const q = QUESTS.find(x => x.id === id); if (!questOk(q)) return; G.re.q[id] = 1; G.re.st += q.st; fx.sound('coin'); toast('Отримано ' + stones(q.st)); },
  rebirth() { if (!canRe()) return; const g = reGain(); confirmBox(`Закінчити це життя на ${G.day}-му дні й отримати ${stones(g)}${sparkGain() ? ` та ${sparks(sparkGain())} пекла` : ''}? Золото, зброя, споруди, герої, печаті й лабораторія зникнуть, прикраси, медалі й досягнення лишаться. Далі оберете героя.`, 'Обрати героя', () => { pk = {k: G.units[0].k, re: g}; show('pick'); $('#pick').scrollTop = 0; }); },
  tore() { tab = 're'; show('base'); $('#base').scrollTop = 0; },
  auto() { tab = 'shop'; show('base'); const e = $('#aus'); if (e) e.scrollIntoView(); return 1; },
  aubuy(k) { const A = AUTO[k]; if (!A || au(k) || G.re.isk < A.c) return; G.re.isk -= A.c; G.re.au[k] = 1; G.opt[k] = true; fx.sound('learn'); toast(`${A.n} береться до роботи`); },
  nextauto() { if (!au('next')) return; G.opt.next = !G.opt.next; armNext(); save(); renderResult(); },
  reset() { confirmBox('Почати нову гру? Коли оберете героя й почнете, поточний поступ зникне назавжди, разом із каменями й підсиленнями.', 'Почати нову', () => { pk = {k: pk.k, re: 0, set: 1}; show('pick'); $('#pick').scrollTop = 0; }); },
  yes() { closeModal(); confirmBox.fn(); }, no: closeModal,
  spec(v) { const b = B.us[+v]; if (b && !paused && !special(b)) toast(b.cd > 0 ? `${UNITS[b.u.k].sn}: ще ${Math.ceil(b.cd)} с` : 'Ворогів ще немає'); },
  poke(k) { quip(k); }, dies(i) { G.opt.die = +i; for (let n = 0; n < 4; n++) setTimeout(() => fx.sound('die'), 150 + n * 230); }, speed() { G.opt.speed = {1: 2, 2: 3, 3: 5}[G.opt.speed] || 1; hudOpts(); }, pause() { paused = !paused; hudOpts(); }, autos() { G.opt.auto = !G.opt.auto; hudOpts(); },
  home() { if (scr !== 'battle') return show('title'); confirmBox('Вийти на головний екран? Бій перерветься, здобич цього дня пропаде.', 'Вийти', () => { endTest(); B = null; paused = false; show('title'); }); },
  quit() { confirmBox('Покинути бій? Здобич цього дня пропаде.', 'Покинути', () => { endTest(); B = null; paused = false; show('base'); }); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; audio();
  const a = b.dataset.a, v = b.dataset.v; if (a !== 'spec') fx.sound('click');
  if (ACT[a](v) === 1) return;
  if (scr === 'base' && G) { checkAch(); save(); const y = $('#base').scrollTop; renderBase(); $('#base').scrollTop = a === 'tab' ? 0 : y; const f = document.querySelector(`#base [data-a="${a}"]${v != null ? `[data-v="${v}"]` : ''}`); if (f && $('#modal').hidden) f.focus({preventScroll: true}); }
});
document.addEventListener('change', e => { if (e.target.id === 'autosell') { G.opt.sell = +e.target.value; save(); } });
const pt = e => { const r = cv.getBoundingClientRect(); return {x: clamp((e.clientX - r.left) / r.width * W, GATE, W), y: clamp((e.clientY - r.top) / r.height * H, 40, H)}; };
cv.addEventListener('pointerdown', e => { audio(); if (B) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} B.aim = pt(e); } });
cv.addEventListener('pointermove', e => { if (B && B.aim) B.aim = pt(e); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { if (B) B.aim = null; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) return closeModal();
  if (e.key === 'Escape' && dfo) { dfClose(); const b = $('.diff'); if (b) b.focus(); return; }
  if (scr !== 'battle' || !$('#modal').hidden) return;
  if (e.key >= '1' && e.key <= '6') ACT.spec(e.key - 1); else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) ACT.pause(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && B && !paused) ACT.pause(); });

// ---------- цикл ----------
let prev = 0, acc = 0, moved = false;
function frame(t) {
  const dt = Math.min(.05, (t - prev) / 1000 || 0); prev = t;
  if (B && scr === 'battle') {
    if (!paused && $('#modal').hidden && !gdHold()) { clock += dt; acc += dt * G.opt.speed; while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; } }
    draw(); hud();
    if (B.over && B.endT <= 0) { if (B.test) { endTest(); show('base'); } else { res = settle(); save(); if (res.win && typeof lbSend === 'function') lbSend(); show('result'); } }
  }
  if (scr === 'result' && autoT > 0 && !gdC && $('#modal').hidden) { autoT -= dt; const c = $('#cnt'); if (c) c.textContent = Math.max(1, Math.ceil(autoT)); if (autoT <= 0) { ACT.fight(); save(); } }
  if (!still.matches) { if (scr === 'title') drawTitle(dt); if (scr === 'pick') drawPick(dt); if (scr === 'base') drawCamp(dt); }
  if (scr === 'battle' && B) battleBars(paused ? 0 : dt); if (scr === 'base' && G) baseBar(dt); drawBack(dt);
  music(); gdTick(); requestAnimationFrame(frame);
}

function start(d) {
  let o = d && d.G; if (!valid(o)) { try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { o = null; } }
  const past = oldSeason(o); if (past) try { localStorage.setItem(KEY + '-s' + (o.se || 1), JSON.stringify(o)); localStorage.removeItem(KEY); } catch (e) {} // запасна копія минулого сезону
  had = !!valid(o); if (had) { G = o; moved = migrate(G); } else newGame();
  if (d && d.G && had) show('base'); else show('title');
  if (past) { $('#modal').innerHTML = '<div class="box"><h2>Новий сезон</h2><p>Гру оновлено, і всі гравці починають із першого дня.</p><div class="row"><button class="hot" data-a="no">Зрозуміло</button></div></div>'; $('#modal').hidden = false; $('#modal [data-a=no]').focus(); }
  requestAnimationFrame(frame);
}
