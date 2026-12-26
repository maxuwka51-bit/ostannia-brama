// ---------- вибір героя: зал із п'єдесталом ----------
const AURA = { // колір героя й що літає навколо
  gob: ['#86c04c', 'leaf'], mush: ['#b678e6', 'bubble'], garg: ['#a9c0c0', 'dust'], guts: ['#e0483c', 'spark'], ghost: ['#74e2da', 'wisp'], imp: ['#ff8c2e', 'ember'], mad: ['#5b93e0', 'petal'], bat: ['#a9b8c8', 'dust'], eye: ['#e8a24a', 'eye']
};
const HSND = {great: 'swing', tox: 'spit', chain: 'chain', guns: 'gun', tongue: 'lick', soul: 'soul', wand: 'zap'};
let PS = null, pkL = null, pkQ = 0, HB = null; // PS — сцена, pkL — останній показаний герой, HB — числа героїв на 1 рівні
function heroBase() {
  if (HB) return HB; const g = G; HB = {};
  for (const k in UNITS) { newGame(k); const u = G.units[0], s = stat(u); HB[k] = {w: u.w.t, dmg: s.dmg, rate: s.rate, arm: s.arm, mag: s.mag}; }
  G = g; return HB;
}
const rgba = (c, a) => `rgba(${[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join()},${a})`;
const num1 = v => String(+v.toFixed(1)).replace('.', ',');
function renderPick() {
  const k = pk.k, U = UNITS[k], el = $('#pick'), H = heroBase(), h = H[k], top = f => Math.max(...Object.values(H).map(x => x[f]));
  if (!$('#pkw')) {
    el.innerHTML = `<div id="pkw"><canvas id="pkfx" aria-hidden="true"></canvas><h1></h1><div class="pks"><button class="pkar" data-a="hstep" data-v="-1" aria-label="Попередній герой">‹</button><button id="pkh" data-a="hpoke"></button><button class="pkar" data-a="hstep" data-v="1" aria-label="Наступний герой">›</button></div>
    <div class="pkt" role="group" aria-label="Герої">${Object.keys(UNITS).map(q => `<button data-a="hero" data-v="${q}" style="--c:${AURA[q][0]}" aria-label="${UNITS[q].n}" title="${UNITS[q].n}">${pic('mon', q, 64)}</button>`).join('')}</div>
    <section class="panel pki" aria-live="polite"></section><div class="pke"><button data-a="pback">Назад</button><button class="fight" data-a="pgo"></button></div></div>`;
    pkRO.disconnect(); pkRO.observe($('#pkw')); pkRO.observe($('#pkh'));
  }
  const own = Object.keys(PERKS[k]).filter(q => !SKILLS[q].lg), bar = (n, v, m, t) => `<dt>${n}</dt><dd><i style="width:${Math.round(v / m * 100)}%"></i></dd><dd>${t}</dd>`;
  $('#pkw h1').textContent = pk.re ? `Хто поведе життя ${G.re.n + 2}?` : 'Оберіть героя'; $('#pkw .fight').textContent = pk.re ? 'Переродитися' : 'Почати';
  $('#pkw').style.setProperty('--c', AURA[k][0]); $('#pkh').setAttribute('aria-label', `${U.n}: показати удар`);
  for (const b of document.querySelectorAll('.pkt button')) { b.classList.toggle('on', b.dataset.v === k); b.setAttribute('aria-pressed', b.dataset.v === k); }
  $('.pki').innerHTML = `<h2>${U.n}</h2><p class="pkr">${U.role}</p><p class="pkq">«${QUIP[k][pkQ % QUIP[k].length]}»</p>
    <dl class="pkb">${bar('Сила удару', h.dmg, top('dmg'), num1(h.dmg))}${bar('Ударів за секунду', h.rate, top('rate'), num1(h.rate))}${bar('Проти броні', h.arm, top('arm'), Math.round(h.arm * 100) + '%')}${bar('Проти магів', h.mag, top('mag'), Math.round(h.mag * 100) + '%')}</dl>
    <p>${U.trait}</p><p><strong>${U.sn}.</strong> ${U.sd}</p><div class="hperk${own.length > 8 ? ' n9' : ''}">${own.map(q => { const S = SKILLS[q]; return `<span title="${S.n}: ${S.d(1, k)}">${icon(PICO[q], PTYPE[S.c][1], 44)}<small>${S.n}</small></span>`; }).join('')}</div>`;
  if (pkL !== k || !PS) { pkL = k; pickFit(); if (PS) { PS.in = 0; PS.land = 0; PS.hit = 9; PS.bits = []; } if (still.matches && PS) { PS.in = 1; PS.land = 1; drawPick(0); } }
}
function pickStep(d) { const L = Object.keys(UNITS); pkQ = 0; pk.k = L[(L.indexOf(pk.k) + d + L.length) % L.length]; renderPick(); }
function pickPoke() { if (PS) PS.hit = 0; pkQ++; const q = $('.pkq'); q.textContent = `«${QUIP[pk.k][pkQ % QUIP[pk.k].length]}»`; const s = HSND[heroBase()[pk.k].w] || 'shot'; fx.sound(s); if (still.matches) drawPick(0); }

function pickFit() {
  const c = $('#pkfx'), wr = $('#pkw'); if (!c || !wr.offsetWidth) return;
  const w = wr.offsetWidth, h = Math.max(wr.offsetHeight, $('#pick').clientHeight), d = Math.min(2, devicePixelRatio || 1), a = wr.getBoundingClientRect(), r = $('#pkh').getBoundingClientRect(), p = w < 700 ? 2 : 3;
  if (PS && PS.w === w && PS.h === h && PS.bx === r.left - a.left && PS.by === r.top - a.top && PS.bh === r.height) return;
  c.width = w * d; c.height = h * d; c.style.height = h + 'px';
  const z = Math.max(4, Math.floor(Math.min(r.width * .68, r.height * .72) / 16)), cx = Math.round(r.left - a.left + r.width / 2), floor = Math.round(r.bottom - a.top - p * 13), old = PS || {in: 0, land: 0, hit: 9, bits: [], t: 0};
  PS = {...old, w, h, d, p, z, cx, floor, bx: r.left - a.left, by: r.top - a.top, bh: r.height, half: $('.pks').offsetWidth / 2, wall: wallArt(w, h + 60, p, 1e5), hall: null, eyes: Array.from({length: 11}, () => ({x: Math.random(), y: Math.random(), o: Math.random() * 9, s: 1 + (Math.random() * 2 | 0)}))};
  PS.hall = hallArt(PS); if (still.matches) drawPick(0);
}
function hallArt(S) { // нерухоме тло: стіна, ніша, підлога, п'єдестал — малюється один раз
  const c = tcan(S.w, S.h), g = c.getContext('2d'), {p, cx, floor, z} = S, R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }; g.imageSmoothingEnabled = false;
  g.drawImage(S.wall.c, 0, -S.wall.up - p * 8, S.wall.c.width * p, S.wall.c.height * p); R(0, 0, S.w, S.h, '#05090b9c');
  const hw = Math.round(z * 10.5 / p), leg = z * 8.8 / p, T = 6, arc = (x, r, k) => Math.round(Math.sqrt(Math.max(0, 1 - (x / r) ** 2)) * k); // арка: зовнішній і внутрішній край
  for (let x = -hw - T; x <= hw + T; x++) { const X = cx + x * p, o = floor - Math.round(leg + arc(x, hw + T + .5, hw * 1.12 + T)) * p, n = Math.abs(x) <= hw ? floor - Math.round(leg + arc(x, hw + .5, hw * 1.12)) * p : floor; R(X, o, p, n - o, '#35494e'); R(X, o, p, p, '#6d8788'); if (n < floor) { R(X, n, p, floor - n, '#0a1316'); R(X, n, p, p * 2, '#04080a'); } }
  R(0, floor, S.w, S.h - floor, '#0c1417'); for (let y = floor, i = 0; y < S.h; y += p * (6 + i * 3), i++) { R(0, y, S.w, p, i ? '#060b0d' : '#40565a'); for (let x = -((i * 37) % 60) * p; x < S.w; x += p * (26 + i * 9)) R(x, y, p, p * (6 + i * 3), '#060b0d'); }
  const v = g.createLinearGradient(0, floor, 0, Math.min(S.h, floor + 260)); v.addColorStop(0, '#04080a00'); v.addColorStop(1, '#04080ae0'); R(0, floor, S.w, S.h - floor, v);
  [[z * 9.4, 0, 5], [z * 8, 4, 5], [z * 6.6, 8, 5]].forEach(([W, up, hh], i) => { const x = cx - W, y = floor + p * (8 - up) - 0; R(x, y, W * 2, p * hh, ['#26363b', '#2f4247', '#3a5055'][i]); R(x, y, W * 2, p, ['#50676b', '#5f787b', '#7f9998'][i]); R(x, y + p * (hh - 1), W * 2, p, '#0a1214'); for (let q = x + p * 9; q < cx + W - p * 4; q += p * 15) R(q, y + p, p, p * (hh - 2), '#16232700'); });
  return c;
}
function drawPick(dt) {
  const S = PS, el = $('#pkfx'); if (!S || !el || !S.hall) return; const g = el.getContext('2d'), k = pk.k, [col, kind] = AURA[k], {w, h, p, z, cx, floor} = S; S.t += dt; const t = S.t;
  S.in = Math.min(1, S.in + dt / .28); S.hit += dt; g.setTransform(S.d, 0, 0, S.d, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.drawImage(S.hall, 0, 0);
  const feet = floor - 0, mid = feet - z * 8, pul = .85 + .15 * Math.sin(t * 1.7);
  if (kind === 'eye') for (const e of S.eyes) { const b = Math.sin(t * .7 + e.o); if (b < -.2) continue; const o = Math.min(1, (b + .2) * 4), x = e.x * w, y = 40 + e.y * (floor - 90), q = p * e.s; g.fillStyle = rgba(col, .8); g.fillRect(x, y + q * (1 - o), q * 4, q * 2 * o); g.fillStyle = '#0a1013'; g.fillRect(x + q * (1.5 + Math.sin(t + e.o)), y + q * (1 - o), q, q * 2 * o); }
  g.globalCompositeOperation = 'lighter'; // сяйво героя й промінь згори
  let q = g.createRadialGradient(cx, mid, 0, cx, mid, z * 17); q.addColorStop(0, rgba(col, .5 * pul)); q.addColorStop(.45, rgba(col, .15 * pul)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(cx - z * 17, mid - z * 17, z * 34, z * 34);
  q = g.createLinearGradient(0, 0, 0, feet); q.addColorStop(0, 'rgba(210,235,235,.2)'); q.addColorStop(1, 'rgba(210,235,235,.02)'); g.fillStyle = q; g.beginPath(); g.moveTo(cx - z * 2.4, 0); g.lineTo(cx + z * 2.4, 0); g.lineTo(cx + z * 8, feet); g.lineTo(cx - z * 8, feet); g.fill();
  g.globalCompositeOperation = 'source-over';
  const bw = Math.round(z * 4.2), bx = Math.min(z * 15.2, Math.max(S.half - bw / 2, w < 700 && S.half > w * .3 ? z * 15.2 : 0)), by = Math.max(p * 4, Math.min(feet - z * 20, S.by + S.bh / 2 - 42 - z * 10.5)); // стяги зі зброєю
  if (cx - bx - bw / 2 > -bw * .4) for (const s of [-1, 1]) { const x = cx + s * bx - bw / 2, L = z * 10; g.fillStyle = '#20292b'; g.fillRect(x - p * 2, by - p * 2, bw + p * 4, p * 2); for (let i = 0; i < bw; i += p) { const sw = Math.sin(t * 1.4 + i * .05 + s) * p * 1.2, cut = Math.abs(i - bw / 2) / bw * z * 3; g.fillStyle = i < p * 2 || i > bw - p * 3 ? '#1a1212' : rgba(col, 1); g.fillRect(x + i, by, p, L - cut + sw); g.fillStyle = `rgba(4,8,10,${.5 + .1 * Math.sin(t * 1.4 + i * .08)})`; g.fillRect(x + i, by, p, L - cut + sw); } const W = bw * .72; g.globalAlpha = .9; g.drawImage(SPR.wep[heroBase()[k].w], x + (bw - W) / 2, by + z * 2.4, W, W); g.globalAlpha = 1; }
  for (const s of [-1, 1]) { const x = cx + s * z * 11.4, y = feet + p * 6; g.fillStyle = '#d8d0b6'; g.fillRect(x - p * 2, y - p * 9, p * 4, p * 9); g.fillStyle = '#a39a80'; g.fillRect(x + p, y - p * 9, p, p * 9); g.fillStyle = '#2b3335'; g.fillRect(x - p * 4, y, p * 8, p * 2); const f = Math.sin(t * 11 + s * 2) * .5; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8 + f * .2; const R = p * 34; g.imageSmoothingEnabled = true; g.drawImage(GLOW, x - R, y - p * 11 - R, R * 2, R * 2); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#f08a2a'; g.fillRect(x - p, y - p * 12, p * 2, p * 3); g.fillStyle = '#ffe9a8'; g.fillRect(x - p * .5 + f * p, y - p * 14, p, p * 4); }
  const runes = pul * (S.hit < .6 ? 1.6 : 1); g.fillStyle = rgba(col, Math.min(1, .75 * runes)); for (let i = -3; i <= 3; i++) { const x = cx + i * z * 1.9, y = feet + p * 5; g.fillRect(x, y, p, p * 3); g.fillRect(x + (i % 2 ? -p : p), y + (i + 3) % 3 * p, p, p); }
  if (dt) { // частинки
    const n = {leaf: 5, bubble: 7, dust: 9, spark: 12, wisp: 8, ember: 22, petal: 9, bat: 1.4, eye: 3}[kind]; if (Math.random() < n * dt) { const up = !['leaf', 'dust', 'petal', 'bat'].includes(kind); S.bits.push({x: cx + (Math.random() - .5) * z * (up ? 13 : 24), y: up ? feet - Math.random() * z * 3 : kind === 'bat' ? feet - z * (6 + Math.random() * 12) : Math.random() * z * 3, o: Math.random() * 9, t: kind === 'bat' ? 5 : 3.2, s: Math.random() < .5 ? -1 : 1, r: 1 + (Math.random() * 2 | 0)}); }
  }
  const bits = front => { for (const b of S.bits) { if ((b.r === 1) === front) continue; const a = Math.min(1, b.t); g.globalAlpha = a; const s = p * b.r; g.fillStyle = col;
    if (kind === 'bat') { g.fillStyle = '#150a0f'; batArt(g, b.x, b.y, t * 16 + b.o, p); } else if (kind === 'bubble') { g.strokeStyle = col; g.lineWidth = p * .7; g.strokeRect(b.x, b.y, s * 2, s * 2); } else if (kind === 'wisp') { g.fillRect(b.x, b.y, s, s * 2); g.globalAlpha = a * .4; g.fillRect(b.x - Math.sin(t * 3 + b.o) * p, b.y + s * 2, s, s * 2); } else if (kind === 'petal' || kind === 'leaf') g.fillRect(b.x, b.y, s * (Math.sin(t * 5 + b.o) > 0 ? 2 : 1), s); else if (kind === 'ember' || kind === 'spark') { g.fillStyle = b.t > 2 ? '#ffe08a' : col; g.fillRect(b.x, b.y, s, s); } else g.fillRect(b.x, b.y, p, p); } g.globalAlpha = 1; };
  for (const b of S.bits) { b.t -= dt; const sw = Math.sin(t * 2 + b.o); if (kind === 'bat') { b.x += b.s * z * 5 * dt; b.y += sw * z * dt; } else if (kind === 'ember') { b.y -= z * 5.5 * dt; b.x += sw * z * dt; } else if (kind === 'spark') { b.y -= z * 3.5 * dt; b.x += b.s * z * dt; } else if (kind === 'wisp' || kind === 'bubble' || kind === 'eye') { b.y -= z * 2.4 * dt; b.x += sw * z * .8 * dt; } else { b.y += z * (kind === 'dust' ? 4 : 5) * dt; b.x += (kind === 'petal' ? -z * 3 : sw * z * 1.4) * dt; } }
  S.bits = S.bits.filter(b => b.t > 0); bits(false);
  const e = S.in, fall = still.matches ? 0 : (1 - e * e) * z * 13, hop = S.hit < .35 ? Math.sin(S.hit / .35 * Math.PI) * z : 0, sq = S.land && S.land < .22 ? Math.sin(S.land / .22 * Math.PI) * .13 : Math.sin(t * 2.6) * .012, iw = 16 * z * (1 + sq), ih = 16 * z * (1 - sq);
  if (e >= 1) { if (!S.land && dt) { fx.sound('gate'); for (let i = 0; i < 22; i++) S.puff = [...(S.puff || []), {x: cx + (Math.random() - .5) * z * 9, y: feet, vx: (Math.random() - .5) * z * 26, vy: -Math.random() * z * 7, t: .5 + Math.random() * .3}]; } S.land += dt || 1; }
  g.fillStyle = `rgba(0,0,0,${.45 * e})`; g.fillRect(cx - z * 5.4, feet - p, z * 10.8, p * 2); g.fillRect(cx - z * 4.4, feet - p * 2, z * 8.8, p * 4);
  g.drawImage(SPR.mon[k], cx - iw / 2, feet - ih - fall - hop + z * .5, iw, ih);
  const atk = S.hit < .75 ? Math.sin(S.hit / .75 * Math.PI) : 0, W = z * 7, wx = cx + z * 9.4 + atk * z * 1.8, wy = mid + z * 1.5 + Math.sin(t * 2.1) * z * .45 - atk * z * 2; // зброя ширяє поруч, на дотик — замах
  if (e >= 1) { g.save(); g.translate(wx, wy); g.rotate(Math.sin(t * 1.3) * .08 + (S.hit < .75 ? S.hit / .75 * Math.PI * 4 : 0)); g.shadowColor = col; g.shadowBlur = 18; g.drawImage(SPR.wep[heroBase()[k].w], -W / 2, -W / 2, W, W); g.restore(); }
  if (S.puff) { S.puff = S.puff.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .93; g.globalAlpha = Math.max(0, b.t); g.fillStyle = '#9fb0ac'; g.fillRect(b.x, b.y, p * 2, p * 2); return (b.t -= dt) > 0; }); g.globalAlpha = 1; }
  if (S.land && S.land < .25 && !still.matches) { g.globalCompositeOperation = 'lighter'; q = g.createRadialGradient(cx, feet, 0, cx, feet, z * 14); const a = 1 - S.land / .25; q.addColorStop(0, rgba(col, .7 * a)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(cx - z * 14, feet - z * 14, z * 28, z * 28); g.globalCompositeOperation = 'source-over'; }
  bits(true);
}
const pkRO = new ResizeObserver(() => { if (scr === 'pick') pickFit(); });
document.addEventListener('keydown', e => { if (scr !== 'pick' || !$('#modal').hidden || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; e.preventDefault(); audio(); fx.sound('click'); pickStep(e.key === 'ArrowLeft' ? -1 : 1); });