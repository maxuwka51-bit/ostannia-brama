// ---------- сцени інших вкладок: будівництво, лабораторія, зал трофеїв, вівтар ----------
const DOCTOR = pixArt([
  '.....kkkkkk.....', '.....kttttk.....', '.....kttttk.....', '..kkkkrrrrkkkk..', '..kttttttttttk..', '...kkwwwwwwkk...', '...kwwkwwkwwk...', '...kwkykkykwkk..',
  '....kwkwwkwwwwk.', '....kkwwwwwwwbwk', '...kGGkwwkkkkkk.', '..kGggGkkggGk...', '..kGgggggggGk...', '.kGgkggLLggkGk..', '.kwwkggggggkwwk.', '..kkGggggggGkk..'],
  {k: '#090c0b', t: '#23292b', r: '#8c2b2b', w: '#d9d2ba', b: '#a39a80', y: '#8ff0c4', G: '#3f6650', g: '#294639', L: '#dba23f'});
const MASON = [0, 1].map(i => pixArt(['..yyyy..', '.yYYYYy.', '.kgekek.', 'gkggggkg', '..kggk..', '.kbbbbk.', 'gkbLLbkg', '..bbbb..', i ? '.kk..k..' : '..k..kk.'], {k: '#0b1210', y: '#f0c25e', Y: '#c98a2e', g: '#76a646', e: '#fff3c0', b: '#6b4a2e', L: '#a97f55'}));
const BREW = ['Не нюхайте. Просто повірте.', 'Минулого разу вибухнуло красивіше.', 'Наука потребує жертв. Добровольців теж беру.', 'Якщо запахне фіалками, тікайте.', 'Це ліки. Або суп. Скоро дізнаємося.'], IDLE = ['Котел холоне. Оберіть, що вивчати.', 'Без завдання я просто чоловік у масці.'];
let brew = 0, builtK = null, tapAt = null;
document.addEventListener('pointerdown', e => { tapAt = [e.clientX, e.clientY]; }, true);
const DSPOT = {wall: 84, slot: 130, forge: 202, bank: 274, train: 346, rep: 418, store: 468, trap: 112, drill: 36, statue: 12}; // де на картинці замку що стоїть
const hall = (k, label, say = '', act = 'camp') => `<section class="camp hall ${k}"><canvas id="campfx" aria-hidden="true"></canvas>${say ? `<p class="csay" aria-live="polite">${say}</p>` : ''}<button class="cm" data-a="${act}" data-v="${k}" aria-label="${label}"></button></section>`;
const labSay = () => { const L = G.lab.cur ? BREW : IDLE; return L[brew % L.length]; };
const guardSeen = () => { const s = new Set(Object.keys(G.re.gd).map(q => (+q.split(':')[1] / 25 - 1) % GUARDS.length)); return s; };
const achReady = () => Object.values(G.ach).filter(v => v === 1).length;
const wisp = (g, x, y, p, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(x - p, y - p, p * 2, p * 2); g.fillStyle = '#fff'; g.fillRect(x - p / 2, y - p / 2, p, p); g.globalAlpha = 1; };
const halo = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(c, a)); q.addColorStop(1, rgba(c, 0)); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; };

const HALL = {
  dun: {
    html() { const all = Object.keys(DUN).reduce((s, k) => s + dun(k), 0); return hall('dun', 'Ваш замок') + `<p class="ccap">${all ? `Ваш замок, усього рівнів: ${all}. Торкніться будівлі, щоб перейти до неї.` : 'Поки що тут самі руїни. Усе збудоване з’явиться на полі бою.'}</p>`; },
    key: () => Object.keys(DUN).map(dun).join(), art() { const c = this.pic = canvas(W, 104), g = c.getContext('2d'); g.drawImage(bg, 0, 0); drawTraps(g, 1); g.drawImage(castle(), 0, 0); },
    pan(S) { const z = Math.max(S.w / W, S.h / 104), m = W - S.w / z; return [z, m > 1 ? (S.px == null ? m * (.5 - .5 * Math.cos(S.t * .16)) : S.px) : 0, m]; },
    tap() { if (!CS || !tapAt) return; const [z, x] = this.pan(CS), X = (tapAt[0] - CS.c.getBoundingClientRect().left) / z + x, k = Object.keys(DSPOT).reduce((a, b) => Math.abs(DSPOT[b] - X) < Math.abs(DSPOT[a] - X) ? b : a); toCard(document.querySelector(`.bld [data-a=build][data-v="${k}"]`), '.bld'); fx.sound('click'); },
    draw({S, g, dt, t, w, h, glow}) {
      const [z, px] = this.pan(S), all = Object.keys(DUN).reduce((s, k) => s + dun(k), 0), P = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
      g.save(); g.scale(z, z); g.translate(-px, 0); g.drawImage(this.pic, 0, 0);
      const ft = tierOf('forge'); if (ft) { [[46, 21], [17, 26], [32, 12]].slice(0, ft).forEach(([x, y], j) => { for (let i = 0; i < 5; i++) { const q = (t * .28 + i / 5 + j * .13) % 1, s = 2 + q * 6; P(PLOT.forge + x + Math.sin(q * 5 + i) * 2 + q * 9 - s / 2, y - q * 20 - s / 2, s, s, `rgba(150,160,165,${.4 * (1 - q)})`); } }); halo(g, PLOT.forge + 31, 53, 34, '#ff7828', .36 + Math.sin(t * 8) * .08); }
      if (tierOf('bank') && Math.sin(t * 1.7) > .5) { P(PLOT.bank + 31, 20, 1, 5, '#fff6cc'); P(PLOT.bank + 29, 22, 5, 1, '#fff6cc'); }
      const n = all ? Math.min(7, 2 + (all / 14 | 0)) : 1; // муляри носять каміння
      for (let i = 0; i < n; i++) { const L = 330, q = (t * (9 + i * 1.3) + i * 97) % (L * 2), back = q > L, x = 130 + (back ? L * 2 - q : q), y = 74 + (i * 7) % 22, f = MASON[(t * 5 + i | 0) % 2]; P(x - 4, y + 8.5, 9, 1.5, '#0006'); g.save(); g.translate(x, y); if (back) g.scale(-1, 1); g.drawImage(f, -4, 0); if (!back) { P(-3, -4, 7, 4, '#0b1417'); P(-2, -4, 5, 3, '#8fa1a3'); P(-2, -4, 5, 1, '#c3d0cf'); } g.restore(); }
      if (builtK) { const x = DSPOT[builtK], y = 50; if (S.hit < 1.4) { const q = S.hit / 1.4; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = q * (14 + i % 5 * 5); P(x + Math.cos(a) * r - 2, y - Math.abs(Math.sin(a)) * r * .7, 4 * (1 - q) + 1, 4 * (1 - q) + 1, `rgba(196,190,168,${.8 * (1 - q)})`); } halo(g, x, 34, 40, '#ffd070', .7 * (1 - q)); } else builtK = null; }
      g.restore(); if (!S.rain) S.rain = Array.from({length: 46}, () => [Math.random() * w, Math.random() * h, 380 + Math.random() * 260]);
      g.strokeStyle = '#c4dcde2e'; g.lineWidth = 1; g.beginPath(); for (const r of S.rain) { r[1] += r[2] * dt; r[0] -= r[2] * dt * .14; if (r[1] > h) { r[1] = -14; r[0] = Math.random() * w * 1.1; } g.moveTo(r[0], r[1]); g.lineTo(r[0] + 2, r[1] - 13); } g.stroke();
      g.imageSmoothingEnabled = true; g.globalAlpha = .7; for (let i = 0; i < 4; i++) { const W2 = 380, x = ((t * (9 + i * 4) + i * 330) % (w + W2)) - W2; g.drawImage(FOG, x, h * .42 + i % 2 * 24, W2, 130); } g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    }
  },
  lab: {
    html() { return hall('lab', 'Алхімік', labSay()); }, tap() { brew++; const q = $('.csay'); if (q) q.textContent = labSay(); fx.sound('spit'); },
    art({g, R, box, w, h, p, X, fl, WOOD}) {
      const W0 = wallArt(w, h + 60, p, 1e5); g.drawImage(W0.c, 0, -W0.up - p * 7, W0.c.width * p, W0.c.height * p); R(0, 0, w, h, '#07110fb0'); R(0, fl, w, h, '#1c1a16'); R(0, fl, w, p, '#4f4a3a'); for (let x = 0; x < w; x += p * 20) R(x, fl + p, p, h, '#0c0b09');
      const C = ['#b678e6', '#6fd67c', '#e0705c', '#5fb8e6', '#e8c04e', '#e07ab8'], bottle = (x, y, i) => { const c = C[i % 6]; if (i % 3 === 0) { R(x, y - p * 7, p * 5, p * 7, '#0a0f0e'); R(x + p, y - p * 6, p * 3, p * 5, c); R(x + p, y - p * 6, p, p * 5, '#ffffff66'); R(x + p, y - p * 9, p * 3, p * 2, '#8a6240'); } else if (i % 3 === 1) { R(x - p, y - p * 5, p * 7, p * 5, '#0a0f0e'); R(x, y - p * 4, p * 5, p * 3, c); R(x + p, y - p * 9, p * 3, p * 4, '#0a0f0e'); R(x + p * 2, y - p * 8, p, p * 4, '#cfe3dc55'); R(x, y - p * 4, p, p * 2, '#ffffff66'); } else { R(x, y - p * 8, p * 6, p * 8, ['#5c3030', '#2f4d5c', '#4d5c30'][i % 9 / 3 | 0]); R(x + p, y - p * 8, p, p * 8, '#0005'); R(x, y - p * 6, p * 6, p, '#c9a45a'); } };
      const sw = Math.min(w / 2 - p * 34, p * 120); for (const s of [-1, 1]) for (let r = 0; r < 2; r++) { const x = s < 0 ? X - p * 40 - sw : X + p * 40, y = fl - p * (r ? 44 : 27); if (sw < p * 14) continue; box(x, y, sw, p * 3, WOOD); for (let q = 0, i = r * 4 + (s > 0 ? 3 : 0); q < sw - p * 9; q += p * 10, i++) if ((i * 7 + r) % 5) bottle(x + q + p * 2, y, i); }
      for (const s of [-1, 1]) { const x = X + s * p * (w < 700 ? 58 : 84) - p * 22; box(x, fl - p * 12, p * 44, p * 3, WOOD); for (const q of [3, 37]) R(x + p * q, fl - p * 9, p * 4, p * 9, '#3a2618'); if (s < 0) { bottle(x + p * 5, fl - p * 12, 0); bottle(x + p * 15, fl - p * 12, 4); R(x + p * 27, fl - p * 15, p * 13, p * 3, '#c9c0a4'); R(x + p * 33, fl - p * 15, p, p * 3, '#7a6f55'); } else { R(x + p * 5, fl - p * 19, p * 8, p * 6, '#d9d2ba'); R(x + p * 6, fl - p * 13, p * 6, p, '#d9d2ba'); R(x + p * 6, fl - p * 17, p * 2, p * 2, '#0a0f0e'); R(x + p * 10, fl - p * 17, p * 2, p * 2, '#0a0f0e'); bottle(x + p * 18, fl - p * 12, 1); bottle(x + p * 30, fl - p * 12, 3); } }
      for (let x = p * 12; x < w; x += p * 37) { if (Math.abs(x - X) < p * 40) continue; R(x, 0, p, p * 6, '#7a6a4a'); for (let i = 0; i < 6; i++) R(x - p * (i % 3) + p, p * (5 + i), p * 3, p, i % 2 ? '#4f7040' : '#36522e'); }
    },
    draw({S, g, dt, t, h, p, X, fl, hot, glow}) {
      const c = LNODE[G.lab.cur], col = c ? c.b ? LAB[c.b].c : '#93d8cd' : '#5f7a74', on = c ? 1 : .35, P = (x, y, a, b, f) => { g.fillStyle = f; g.fillRect(x, y, a, b); }, cy = fl - p * 22, z = p * 1.9;
      halo(g, X, cy, h * (hot ? 1.1 : .85), col, .42 * on + .05 * Math.sin(t * 3)); if (c || hot) { glow(X, fl, p * 34, .75); for (const i of [-8, 0, 8]) campFire(g, X + i * p, fl + p * 3, p, t + i, 4); }
      for (const s of [-1, 1]) P(X + s * p * 11 - p, fl - p * 5, p * 3, p * 7, '#0a0f10');
      for (let y = 0; y < 17; y++) { const a = Math.round(Math.sqrt(1 - ((y - 6) / 12) ** 2) * 16); P(X - a * p, cy + y * p, a * 2 * p, p, y > 13 ? '#141b1d' : '#222d30'); P(X - a * p, cy + y * p, p * 3, p, '#46575a'); } P(X - p * 17, cy - p, p * 34, p * 4, '#0a0f10'); P(X - p * 16, cy - p, p * 32, p * 2, '#5a6d70'); P(X - p * 14, cy - p, p * 28, p, col);
      for (let i = 0; i < 6; i++) { const q = (t * (.7 + i * .11) + i * .37) % 1; if (!c && i > 1) continue; const r = p * (1.5 + (i % 3)), x = X + (i * 5 - 12.5) * p; g.globalAlpha = 1 - q * .6; P(x - r, cy - p - r * 2 * Math.sin(q * Math.PI), r * 2, r * 2 * Math.sin(q * Math.PI), col); P(x - r, cy - p - r * 2 * Math.sin(q * Math.PI), p, p, '#fff'); g.globalAlpha = 1; }
      const dx = X - p * 50, sw = Math.sin(t * (hot ? 9 : 2.2)); g.drawImage(DOCTOR, dx, fl - z * 16 + p * 2 + Math.round(Math.sin(t * 2)) * p * .5, z * 16, z * 16); // мішає довгою ложкою
      g.strokeStyle = '#0a0f0e'; g.lineWidth = p * 3; g.beginPath(); g.moveTo(dx + z * 13, fl - z * 2.4); g.lineTo(X - p * 6 + sw * p * 6, cy - p); g.stroke(); g.strokeStyle = '#a97f55'; g.lineWidth = p * 1.4; g.stroke(); P(dx + z * 12, fl - z * 3.2, z * 2, z * 1.6, '#d9d2ba');
      if (dt && Math.random() < dt * (hot ? 60 : c ? 7 : 1)) S.bits.push({x: X + (Math.random() - .5) * p * 24, y: cy, vx: (Math.random() - .5) * 16, vy: -22 - Math.random() * (hot ? 120 : 35), t: 1.6, c: col});
    }
  },
  ach: {
    html() { const n = achReady(); return hall('ach', n ? `Скриня: забрати всі нагороди, їх ${n}` : 'Скриня трофеїв', '', n ? 'claimall' : 'camp'); }, key: () => [...guardSeen()].join(), tap() { fx.sound('click'); },
    art({g, R, box, w, h, p, X, fl, WOOD}) {
      const W0 = wallArt(w, h + 60, p, 1e5); g.drawImage(W0.c, 0, -W0.up - p * 7, W0.c.width * p, W0.c.height * p); R(0, 0, w, h, '#0b0a12a8'); R(0, fl, w, h, '#1d2023'); R(0, fl, w, p, '#59646a'); for (let x = 0; x < w; x += p * 24) R(x, fl + p, p, h, '#0c0e10');
      for (let y = 0; y < h - fl; y += p) { const a = p * 22 + y * 1.5; R(X - a, fl + y, a * 2, p, '#6b1f25'); R(X - a, fl + y, p * 2, p, '#c79a45'); R(X + a - p * 2, fl + y, p * 2, p, '#c79a45'); }
      const st = p * (w < 700 ? 27 : 38), n = Math.max(1, Math.min(6, (w / 2 - p * 24) / st | 0)), seen = guardSeen(), from = clamp(Math.max(-1, ...seen) - n * 2 + 2, 0, Math.max(0, GUARDS.length - n * 2)), zz = p * (w < 700 ? .42 : .6); // вартові по колу, непереможені лишаються тінями
      for (let i = 0; i < n * 2; i++) { const s = i < n ? -1 : 1, j = i < n ? n - 1 - i : i - n, x = X + s * (p * 24 + st * (j + .5)), k = from + i; if (k >= GUARDS.length) break; const f = SPR.foe['g' + k].fr[0], ok = seen.has(k), a = f.width * zz, b = f.height * zz;
        for (let r = 0; r < p * 46; r += p) { const q = r / (p * 46), e = Math.sqrt(1 - Math.max(0, 1 - q * 3.2) ** 2) * st * .44; R(x - e, fl - p * 54 + r, e * 2, p, ok ? '#2b2a3a' : '#101118'); } if (ok) halo(g, x, fl - p * 26, st * .7, '#e2b04e', .32);
        const o = tcan(f.width, f.height), q = o.getContext('2d'); q.drawImage(f, 0, 0); if (!ok) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#1b1d27f2'; q.fillRect(0, 0, f.width, f.height); } g.drawImage(o, x - a / 2, fl - p * 8 - b, a, b);
        box(x - st * .42, fl - p * 8, st * .84, p * 8, ok ? ['#e8c877', '#8a6a34', '#3f2e14'] : ['#6a767b', '#3a4448', '#1b2225']); g.font = `700 ${w < 700 ? 11 : 14}px "Alegreya Sans",sans-serif`; g.textAlign = 'center'; g.fillStyle = ok ? '#1b1206' : '#b8c4c4'; g.fillText((w < 700 ? '' : 'день ') + (k + 1) * 25, x, fl - p * 2.4); }
      for (const s of [-1, 1]) { const x = X + s * p * 19; R(x - p * 5, 0, p * 10, fl - p * 34, '#6b1f25'); R(x - p * 5, 0, p, fl - p * 34, '#c79a45'); R(x + p * 4, 0, p, fl - p * 34, '#c79a45'); for (let i = 0; i < 5; i++) R(x - p * (5 - i), fl - p * (34 - i), p * (10 - i * 2), p, '#6b1f25'); R(x - p * 2, p * 14, p * 4, p * 4, '#e8c877'); R(x - p, p * 12, p * 2, p * 8, '#e8c877'); }
    },
    draw({S, g, dt, t, p, X, fl, hot, glow}) {
      const n = achReady(), open = n || hot, P = (x, y, a, b, f) => { g.fillStyle = f; g.fillRect(X + x * p, fl + y * p, a * p, b * p); }, by = n ? Math.max(0, Math.sin(t * 6)) * (Math.sin(t * .9) > .4 ? 1 : 0) : 0;
      if (open) halo(g, X, fl - p * 12, p * 52, '#ffcf5a', .55 + .1 * Math.sin(t * 3)); g.save(); g.translate(0, -by * p);
      if (open) { P(-13, -22, 26, 9, '#160d08'); P(-12, -21, 24, 7, '#5a3c26'); P(-12, -21, 24, 1, '#a97f55'); P(-12, -17, 24, 1, '#dba23f'); for (let i = 0; i < 9; i++) P(-11 + i * 2.5, -14 - (i * 5 % 3), 3, 3, i % 2 ? '#ffd86a' : '#c98a2e'); } else { P(-13, -17, 26, 6, '#160d08'); P(-12, -16, 24, 5, '#7a5236'); P(-12, -16, 24, 1, '#b98a5a'); }
      P(-13, -12, 26, 13, '#160d08'); P(-12, -11, 24, 11, '#6b4a2e'); P(-12, -11, 24, 1, '#a97f55'); P(-12, -4, 24, 1, '#3a2618'); for (const x of [-10, 7]) { P(x, -11, 3, 11, '#c98a2e'); P(x, -11, 1, 11, '#ffd86a'); } P(-2, -9, 4, 5, '#e8c877'); P(-1, -7, 2, 2, '#160d08'); g.restore();
      for (const s of [-1, 1]) { const x = X + s * p * 20, y = fl - p * 16; g.fillStyle = '#2b3335'; g.fillRect(x - p, y, p * 2, p * 16); g.fillRect(x - p * 4, y, p * 8, p * 2); campFire(g, x, y, p, t + s, 3.4); glow(x, y - p * 4, p * 34, .6 + .08 * Math.sin(t * 9 + s)); }
      if (n) { g.font = `700 ${p * 8}px "Spectral SC",serif`; g.textAlign = 'center'; g.fillStyle = '#04080a'; g.fillText('+' + n, X, fl - p * 25 + p * .7); g.fillStyle = '#ffe6a0'; g.fillText('+' + n, X, fl - p * 25); }
      if (dt && open && Math.random() < dt * (hot ? 50 : 7)) S.bits.push({x: X + (Math.random() - .5) * p * 20, y: fl - p * 15, vx: (Math.random() - .5) * (hot ? 150 : 24), vy: -30 - Math.random() * (hot ? 170 : 40), g: hot, t: 1.3});
    }
  },
  re: {
    html() { return hall('re', 'Камінь переродження'); }, tap() { fx.sound('soul'); }, key: () => canRe() ? 1 : 0,
    art({g, R, box, w, h, p, X, fl}) {
      const ok = canRe(), q = g.createLinearGradient(0, 0, 0, fl); q.addColorStop(0, '#090a1a'); q.addColorStop(.6, ok ? '#1f3560' : '#1a2438'); q.addColorStop(1, ok ? '#3f6f9a' : '#33475c'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < w / 7; i++) R(Math.random() * w, Math.random() * fl, p / 2, p / 2, Math.random() < .25 ? '#fff' : '#8fb2d8');
      for (let x = 0; x < w; x += p) { const a = Math.sin(x * .011) * p * 6 + Math.sin(x * .029 + 1) * p * 3; R(x, fl - p * 14 + a, p, h, '#14202e'); } R(0, fl, w, h, '#0f171f'); R(0, fl, w, p, '#3d566a');
      const stone = (x, a, b, i) => { for (let y = 0; y < b; y++) { const e = a / 2 - (y < 3 ? 3 - y : 0) + Math.sin(y * .8 + i) * .6; R(x - e * p, fl + p * 2 - (b - y) * p, e * 2 * p, p, '#2c3a48'); R(x - e * p, fl + p * 2 - (b - y) * p, p * 2, p, '#58708a'); R(x + e * p - p * 2, fl + p * 2 - (b - y) * p, p * 2, p, '#172029'); } }; let i = 0; for (const s of [-1, 1]) for (let d = 36; d * p < w / 2 + p * 8; d += 27) { stone(X + s * d * p, 13, 40 - d * .12 + (i * 5) % 9, i); this.st = this.st || []; i++; }
      [[30, 0, 4], [24, 4, 4], [18, 8, 4]].forEach(([a, b, c], j) => box(X - a * p, fl + p * (3 - b), a * 2 * p, p * c, [['#546a7e', '#334454', '#18222c'], ['#647c92', '#3e5164', '#1d2935'], ['#7d97ae', '#4a6076', '#243240']][j]));
    },
    draw({S, g, dt, t, w, h, p, X, fl, hot}) {
      const ok = canRe(), prog = Math.min(1, G.day / RE_DAY), col = ok ? '#6fc4f2' : '#6a8cab', cy = Math.round(fl - p * 38 + Math.sin(t * 1.4) * p * 1.6), r = 13, pw = (ok ? 1 : .35) + (hot ? .6 : 0);
      for (let i = 0; i < 3; i++) { g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(['#4f9bff', '#7a5cff', '#4fe0d0'][i], .05 * (pw + .4)); g.beginPath(); g.moveTo(-30, h * .2); for (let x = -30; x <= w + 48; x += 24) g.lineTo(x, h * (.16 + i * .08) + Math.sin(x * .008 + t * .4 + i * 2) * p * 9); for (let x = w + 48; x >= -30; x -= 24) g.lineTo(x, h * (.42 + i * .1) + Math.sin(x * .006 + t * .3 + i) * p * 12); g.fill(); g.globalCompositeOperation = 'source-over'; }
      halo(g, X, cy, p * (46 + Math.sin(t * 2) * 3), col, Math.min(.9, .5 * pw + .1)); if (ok) { g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(col, .1 + .03 * Math.sin(t * 3)); g.fillRect(X - p * 9, 0, p * 18, fl); g.globalCompositeOperation = 'source-over'; }
      const k0 = [[-1, '#d6f3ff', '#8fd0ee', '#62b2de'], [1, '#62b2de', '#3f86bd', '#1f4f86']], K = ok ? k0 : [[-1, '#b9c8d2', '#8499a8', '#647887'], [1, '#6f8494', '#4d6070', '#2f3d49']]; // кристал із граней
      for (let y = -19; y <= 19; y++) { const a = Math.round(y < -r * .5 ? (y + r * 1.5) : y > r * .5 ? (r * 1.5 - y) : r), sh = Math.round(Math.sin(t * .9) * a * .45), Y = cy + y * p, z = y < -r * .5 ? 1 : y > r * .5 ? 3 : 2; g.fillStyle = '#060c14'; g.fillRect(X - (a + 1) * p, Y, (a + 1) * 2 * p, p); g.fillStyle = K[0][z]; g.fillRect(X - a * p, Y, (a + sh) * p, p); g.fillStyle = K[1][z]; g.fillRect(X + sh * p, Y, (a - sh) * p, p); if (z === 2) { g.fillStyle = K[0][1]; g.fillRect(X + (sh - a * .45) * p, Y, a * .35 * p, p); } }
      for (let i = 0; i < 10; i++) { const a = (i - 4.5) * p * 5.4, lit = prog >= (i + 1) / 10, y = fl + p * 4; g.fillStyle = lit ? rgba('#9fe0ff', .75 + .25 * Math.sin(t * 2 + i)) : '#1d2935'; g.fillRect(X + a - p, y, p * 2, p * 2); g.fillRect(X + a + (i % 2 ? p : -p * 2), y - (i % 3 - 1) * p, p, p * 2); }
      const n = Math.round(4 + prog * 12); for (let i = 0; i < n; i++) { const q = (t * .09 + i / n) % 1, a = i * 2.4 + t * (.5 + q), d = (1 - q) * Math.min(w * .46, p * 130) + p * 8; wisp(g, X + Math.cos(a) * d, cy + p * 8 + Math.sin(a) * d * .22 - Math.sin(q * 3) * p * 7, p * (hot ? 1.4 : 1), i % 3 ? col : '#a48cff', Math.min(1, q * 4) * Math.min(1, (1 - q) * 6) * .85); }
      const hz = p * 1.15, im = SPR.mon[G.units[0].k]; for (const s of [-1]) { const hx = X + s * p * 47; g.fillStyle = '#0008'; g.fillRect(hx - p * 8, fl + p * 4, p * 16, p * 2); g.drawImage(im, hx - hz * 8, fl + p * 5 - hz * 16 + Math.round(Math.sin(t * 2)) * p * .4, hz * 16, hz * 16); }
      if (dt && Math.random() < dt * (hot ? 70 : 5)) S.bits.push({x: X + (Math.random() - .5) * p * 40, y: fl, vx: 0, vy: -20 - Math.random() * (hot ? 130 : 30), t: 1.6, c: col});
    }
  }
};
function toCard(b, sel) { const e = b && b.closest(sel); if (e) { e.scrollIntoView({block: 'center', behavior: still.matches ? 'auto' : 'smooth'}); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); } }