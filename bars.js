// ---------- смуги: кров брами й лють зграї; малюються дрібним полотном 1:2, тож усе лишається піксельним ----------
const HEART = pixArt(['..kkk...kkk..', '.krrrk.krrrk.', 'krwwrrkrrrrDk', 'krwrrrrrrrrDk', 'krrrrrrrrrrDk', 'krrrrrrrrrDDk', '.krrrrrrrDDk.', '..krrrrrDDk..', '...krrrDDk...', '....krDDk....', '.....kDk.....', '......k......'], {k: '#0b0506', r: '#d93a30', D: '#861619', w: '#ffb9a6'});
const SKULL = pixArt(['k.............k', 'kk...........kk', 'khk.kkkkkkk.khk', 'khhkbbbbbbbkhhk', '.khkbBBBBBbkhk.', '..kbBBBBBBBbk..', '..kbkkBBBkkSk..', '..kbkkBBBkkSk..', '..kbBBBkBBBSk..', '...kbBkkkBSk...', '....kbBBBSk....', '....kBkBkBk....', '....kBkBkBk....', '.....kkkkk.....'], {k: '#0b0506', h: '#8a6a4a', b: '#f4ecd6', B: '#d5c9a8', S: '#8f8266'});
const newBar = v => ({v, lag: v, hold: 0, hit: 9, heal: 9, bits: [], t: 0, on: false});
let BR = {}, brB = null;
const mixBar = (a, b, q) => { const n = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = n(a), C = n(b); return `rgb(${A.map((x, i) => Math.round(x + (C[i] - x) * q)).join()})`; };
function barCanvas(box) { const c = box.firstElementChild, w = Math.round(box.clientWidth / 2); if (c.width !== w || c.height !== 24) { c.width = w; c.height = 24; } c.style.width = w * 2 + 'px'; return c; }
function barFrame(g, w) { // коване залізо із заклепками
  const R = (x, y, a, b, f) => { g.fillStyle = f; g.fillRect(x, y, a, b); };
  R(0, 6, w, 15, '#050809'); R(1, 7, w - 2, 13, '#465659'); R(1, 7, w - 2, 1, '#93a8a6'); R(1, 19, w - 2, 1, '#222d30'); R(2, 8, w - 4, 11, '#050809'); R(3, 9, w - 6, 9, '#170a0c'); R(3, 9, w - 6, 2, '#0a0405');
}
function barBits(S, g, dt) { S.bits = S.bits.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; g.globalAlpha = Math.min(1, b.t * 3); g.fillStyle = b.c; g.fillRect(Math.round(b.x), Math.round(b.y), 1, 1); return (b.t -= dt) > 0; }); g.globalAlpha = 1; }

function hpBar(box, S, val, dt) { // S.lag — світлий слід щойно втраченого
  const c = barCanvas(box), g = c.getContext('2d'), w = c.width, x0 = 11, L = w - x0 - 3, mv = still.matches ? 0 : 1; S.t += dt; S.hit += dt; S.heal += dt; const t = S.t * mv;
  if (val < S.v - .0005) { if (S.hold <= 0 && S.lag <= S.v + .002) S.lag = S.v; S.hold = .45; S.hit = 0; for (let i = 0; i < 5 && S.bits.length < 40 && mv && dt; i++) S.bits.push({x: x0 + val * L, y: 10 + Math.random() * 6, vx: Math.random() * 34, vy: -18 - Math.random() * 30, g: 130, t: .6, c: '#e8483a'}); S.v = val; }
  else if (val > S.v + .0005) { S.heal = 0; S.v = dt ? Math.min(val, S.v + Math.max(.15, (val - S.v) * 5) * dt) : val; }
  if ((S.hold -= dt) <= 0) S.lag = Math.max(S.v, S.lag - dt * .55);
  g.clearRect(0, 0, w, 24); barFrame(g, w); const low = val < .3, pul = low ? .5 + .5 * Math.sin(t * 7) : 0, fl = S.hit < .09, X = S.v * L;
  if (S.lag > S.v) { g.fillStyle = '#f7dfae'; g.fillRect(x0, 9, Math.round(S.lag * L), 9); g.fillStyle = '#c98f55'; g.fillRect(x0, 15, Math.round(S.lag * L), 3); }
  for (let r = 0; r < 9; r++) { const q = r / 8, e = val >= .999 ? L : Math.max(0, Math.min(L, X + (X > 2 ? Math.sin(t * 5 + r * .8) * 1.1 : 0))), a = r < 1 ? '#ff9c84' : r < 3 ? '#e8493a' : r < 6 ? '#c22b26' : '#8a1519'; g.fillStyle = fl ? '#fff1dc' : low ? mixBar(a, '#ff5a3a', pul * .55) : S.heal < .5 ? mixBar(a, '#8ff0a8', .5 * (1 - S.heal * 2)) : a; g.fillRect(x0 - 2, 9 + r, Math.round(e) + 2, 1); if (e > 3 && e < L) { g.fillStyle = '#ffc3ad'; g.fillRect(x0 + Math.round(e) - 1, 9 + r, 1, 1); } }
  if (mv) for (let i = 0; i < 7; i++) { const q = (t * (.1 + i % 3 * .05) + i * .37) % 1, x = ((i * 53) % 97) / 97 * L; if (x < X - 3) { g.fillStyle = '#ffb09a88'; g.fillRect(x0 + Math.round(x), 17 - Math.round(q * 7), 1, 1); } }
  if (mv) { const s = (t * .22 % 1.6) * L; g.fillStyle = '#ffffff2e'; for (let r = 0; r < 9; r++) { const x = Math.round(s - r); if (x > 0 && x + 4 < X) g.fillRect(x0 + x, 9 + r, 4, 1); } }
  for (let i = 1; i < 10; i++) { g.fillStyle = i === 5 ? '#0b0506d0' : '#0b050670'; g.fillRect(x0 + Math.round(L * i / 10), 9, 1, i === 5 ? 4 : 2); }
  if (val < .6) { const n = val < .3 ? 5 : val < .45 ? 3 : 1; g.fillStyle = '#050809'; for (let i = 0; i < n; i++) { let x = Math.round(w * [.62, .34, .84, .48, .73][i]), y = i % 2 ? 19 : 7; for (let k = 0; k < 5; k++) { g.fillRect(x, y, 1, 1); x += k % 2 ? 1 : i % 2 ? -1 : 1; y += (i % 2 ? -1 : 1) * (k % 2); } } } // тріщини
  const rate = low ? 7.5 : 3, b = mv && Math.sin(t * rate) > .72 ? 1 : 0; g.drawImage(HEART, 0 - b, 8 - b, 13 + b * 2, 12 + b * 2); barBits(S, g, dt); box.classList.toggle('low', low); box.classList.toggle('hurt', S.hit < .16 && mv > 0);
}
function rageBar(box, S, val, on, dt) {
  const c = barCanvas(box), g = c.getContext('2d'), w = c.width, L = w - 15, mv = still.matches ? 0 : 1; S.t += dt; S.hit += dt; const t = S.t * mv; if (on && !S.on) { S.hit = 0; S.v = 1; } S.on = on; S.v += (val - S.v) * Math.min(1, dt ? dt * (on ? 20 : 9) : 1);
  const hot = on ? 1 : S.v, X = Math.max(0, Math.min(1, S.v)) * L, fl = S.hit < .14; g.clearRect(0, 0, w, 24);
  const fire = on ? 6 : S.v > .75 ? 3 : 0; barFrame(g, w);
  for (let r = 0; r < 9; r++) { const e = Math.max(0, Math.min(L, X + (X > 2 && X < L - 1 ? Math.sin(t * (on ? 13 : 4) + r) * 1.2 : 0))), a = ['#ffb45a', '#f07a2a', '#e0601f', '#c94a1a', '#b43c18', '#a03016', '#8a2614', '#741d12', '#5e160f'][r], k = ['#fff6c8', '#ffe88a', '#ffd35a', '#ffb83a', '#ff9a2a', '#fa7d22', '#ee621c', '#d84a18', '#b83614'][r]; g.fillStyle = fl ? '#ffffff' : on ? k : mixcHex(a, k, Math.max(0, hot - .4) * .9); g.fillRect(3, 9 + r, Math.round(e), 1); }
  for (let i = 0; i < w / 7; i++) { const x = 3 + (i * 7.3 + t * (on ? 34 : 6)) % Math.max(1, L), y = 11 + (i * 5 % 6); if (x < X && !fl) { g.fillStyle = i % 2 ? '#3a0d0866' : '#fff0a866'; g.fillRect(Math.round(x), y, 3, 1); } }
  for (let i = 1; i < 4; i++) { g.fillStyle = '#0b050690'; g.fillRect(3 + Math.round(L * i / 4), 9, 1, 3); }
  if (fire) for (let x = 3; x < X + 2; x++) { const q = Math.sin(x * .7 + t * 9) + Math.sin(x * .33 - t * 6.3) + Math.sin(x * 1.9 + t * 14) * .6, H = Math.round(fire * (.42 + q * .24)); for (let y = 0; y < H; y++) { g.fillStyle = y > H - 2 ? '#e2461a' : y > H - 4 ? '#ff9a2e' : '#ffe07a'; g.fillRect(x, 8 - y, 1, 1); } }
  if (mv && dt && Math.random() < dt * (on ? 40 : S.v > .5 ? 7 : 0)) S.bits.push({x: 3 + Math.random() * X, y: 8, vx: (Math.random() - .5) * 14, vy: -9 - Math.random() * 16, g: 0, t: .5, c: Math.random() < .5 ? '#ffd873' : '#ff8a2e'});
  const j = mv && (on || S.v > .8) ? Math.round(Math.sin(t * 37)) * (on ? 1 : .5) : 0, sx = w - 16 + Math.round(j), sy = 6; g.drawImage(SKULL, sx, sy); // очі черепа розгоряються разом зі шкалою
  const eye = on ? '#fff3a8' : S.v > .12 ? mixBar('#4a0f0c', '#ff8a2a', S.v) : '#0b0506'; g.fillStyle = eye; g.fillRect(sx + 4, sy + 6, 2, 2); g.fillRect(sx + 9, sy + 6, 2, 2); if (on) { g.fillStyle = '#ff7a2a'; g.fillRect(sx + 4, sy + 5, 1, 1); g.fillRect(sx + 10, sy + 5, 1, 1); }
  barBits(S, g, dt); box.classList.toggle('on', on); box.classList.toggle('near', !on && S.v > .8);
}
const mixcHex = (a, b, q) => { const n = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = n(a), C = n(b); return '#' + A.map((x, i) => Math.round(x + (C[i] - x) * Math.min(1, q)).toString(16).padStart(2, '0')).join(''); };
function battleBars(dt) {
  const hp = clamp(G.hp / maxHp(), 0, 1), on = B.raging > 0; if (brB !== B) { brB = B; BR = {hp: newBar(hp), rg: newBar(0)}; }
  hpBar($('#hhp'), BR.hp, hp, dt); rageBar($('#hrage'), BR.rg, on ? B.raging / B.rageT : clamp(B.rage / 100, 0, 1), on, dt);
}
let BH0 = null; // смуга в таборі
function baseBar(dt) { const b = $('#bhp'); if (!b) return; const v = clamp(G.hp / maxHp(), 0, 1); if (!BH0 || !dt && BH0.g !== G) { BH0 = newBar(v); BH0.g = G; } hpBar(b, BH0, v, dt); }