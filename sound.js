// ---------- звук: записані звуки (snd/sfx.mp3, усі в одному файлі) й музика ----------
// Джерела й ліцензії — snd/credits.txt. Поки файл не завантажився, грають прості синтезовані звуки SFX з view.js.
const CLIPS = { // [початок, довжина] у секундах, кілька варіантів на звук
  swing: [[.6, .201], [.921, .173], [1.215, .194]], shot: [[1.529, .162], [1.811, .109], [2.04, .133]], zap: [[2.293, .409], [2.822, .409], [3.351, .409]],
  soul: [[3.88, .5], [4.5, .5], [5.12, .5]], lick: [[5.74, .122], [5.982, .182], [6.284, .154]], spit: [[6.559, .238], [6.917, .254], [7.291, .272]], gulp: [[7.683, .699], [8.502, .522]],
  gun: [[9.145, .44], [9.704, .402], [10.226, .447]], chain: [[10.793, .329], [11.242, .38], [11.742, .147]], hound: [[12.009, .939]], bike: [[13.068, 1.556]], pillar: [[14.743, 1.2]],
  grave: [[16.063, 1.427], [17.611, 1.193]], rage: [[18.924, .893], [19.937, 1.006]], block: [[21.063, .435], [21.618, .268]], gate: [[22.006, .329], [22.455, .244], [22.819, .548], [23.487, .278]],
  boom: [[23.885, .736], [24.741, .587], [25.448, .921], [26.489, 1.059]], spec: [[27.668, .568], [28.355, 1]], boss: [[29.475, .95], [30.546, .822], [31.488, .81]],
  hit: [[36.623, .197], [36.939, .185], [37.245, .2], [37.565, .2], [37.885, .2]],
  cut: [[38.205, .216], [38.541, .229], [38.89, .25]], coin: [[39.26, .6], [39.98, .255], [40.355, .26]], click: [[40.735, .136]], learn: [[40.992, .616], [41.728, .694]], forge: [[42.542, .586], [43.248, .428]],
  win: [[43.796, 1.816]], lose: [[45.732, 2.5]], horn: [[48.352, 1.5]]
};
// звук убивства: гравець обирає варіант у налаштуваннях (G.opt.die), великі вороги звучать нижче
const DIES = [['Глухий удар', [[50.152, .368], [50.641, .368], [51.129, .368], [51.618, .368]]], ['Розруб', [[52.106, .35], [52.576, .35], [53.046, .35], [53.516, .35]]], ['Хрускіт кісток', [[53.986, .304], [54.41, .304], [54.834, .304], [55.258, .304]]], ['Подих душі', [[55.683, .46], [56.263, .46], [56.843, .46], [57.423, .46]]]];
const VOL = {dieb: .75, swing: .55, shot: .3, zap: .3, soul: .3, lick: .35, spit: .35, gun: .35, chain: .4, hit: .22, cut: .22, die: .4, gate: .6, block: .35, boom: .75, click: .3, coin: .5, learn: .55, forge: .5, horn: .55, boss: 1, rage: .9, win: .9, lose: .9, hound: .8, grave: .7, spec: .6}; // решта .7
const GAP = {hit: 90, cut: 90, die: 110, dieb: 150, gate: 130, boom: 90, shot: 70, block: 120}; // найменша пауза між однаковими звуками, мс
const TRACKS = {camp: {len: 94.3097, v: .8}, battle: {len: 70, v: .42}, boss: {len: 123.4286, v: .5}}; // len — довжина кола; у файлі по .3 с запасу з обох боків

// гучність: G.opt.vs — звуки, G.opt.vm — музика, 0–100; 70 — звична, 100 — удвічі голосніша
const vol = k => { const v = G.opt[k]; return v == null ? (G.opt.mute || k === 'vm' && G.opt.music === false ? 0 : 70) : v; }, loud = k => (vol(k) / 70) ** 2; // у старих збереженнях були лише вимикачі
let volT = 0; // коли востаннє рухали повзунок
function volRow() { return [['vm', 'Музика'], ['vs', 'Звуки']].map(([k, n]) => `<label class="vol"><span>${n}</span><input type="range" min="0" max="100" step="5" data-vol="${k}" value="${vol(k)}" style="--v:${vol(k)}%" aria-label="Гучність: ${n.toLowerCase()}"><b>${vol(k) ? vol(k) + '%' : 'Вимк.'}</b></label>`).join(''); }
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.vol; if (!k) return;
  const v = G.opt[k] = +e.target.value; volT = performance.now(); audio();
  e.target.style.setProperty('--v', v + '%'); e.target.nextElementSibling.textContent = v ? v + '%' : 'Вимк.'; if (k === 'vs') fx.sound('coin');
});
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.vol) save(); });

let ac = null, out = null, fxOut = null, noise, sfxBuf = null, sfxAt = 0, voices = 0;
const last = {}, tracks = new Map();
const getBuf = async f => ac.decodeAudioData(await (await fetch(f)).arrayBuffer());
function audio() { // браузер дозволяє звук лише після дотику або кліку
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
  try {
    ac = new AudioContext(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.connect(ac.destination); fxOut = ac.createGain(); fxOut.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    getBuf('snd/sfx.mp3').then(b => { const q = b.getChannelData(0); let i = 0; while (i < q.length && Math.abs(q[i]) < .3) i++; if (i < b.sampleRate) { sfxAt = i / b.sampleRate - .2; sfxBuf = b; } }).catch(() => {}); // мітка на .2 с показує, на скільки декодер зсунув файл
  } catch (e) { ac = null; }
}
fx.sound = k => {
  const lv = G && loud('vs'); if (!ac || !lv || document.hidden) return; fxOut.gain.value = lv;
  const n = performance.now(); if (n - (last[k] || 0) < (GAP[k] || 55)) return; last[k] = n;
  if (!sfxBuf) { if (SFX[k]) SFX[k](); return; }
  if (voices > 22 && (k === 'hit' || k === 'cut' || k === 'die' || k === 'shot')) return;
  const D = k === 'die' || k === 'dieb', C = D ? (DIES[G.opt.die || 0] || DIES[0])[1] : CLIPS[k], c = C[Math.random() * C.length | 0], s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = sfxBuf; s.playbackRate.value = k === 'click' || k === 'win' || k === 'lose' || k === 'horn' ? 1 : .92 + Math.random() * .16; g.gain.value = VOL[k] || .7;
  if (D) { s.playbackRate.value = (k === 'dieb' ? .62 : .88) + Math.random() * .2; g.gain.value /= 1 + voices * .08; } // що густіший бій, то тихіша кожна смерть
  s.connect(g).connect(fxOut); voices++; s.onended = () => { voices--; }; s.start(0, Math.max(0, c[0] + sfxAt), c[1] + .03);
};

function thunder() { // далекий грім на головному екрані: сповільнений вибух, тихо
  const lv = loud('vs'); if (!ac || !sfxBuf || !lv || document.hidden) return; fxOut.gain.value = lv;
  const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = sfxBuf; s.playbackRate.value = .38; q.type = 'lowpass'; q.frequency.value = 260; g.gain.value = .5; s.connect(q).connect(g).connect(fxOut); s.start(0, 25.448 + sfxAt, .95);
}

// ---------- музика ----------
let song = null; // {k, s, g} — що грає зараз
function wantSong() {
  if (!G || !vol('vm')) return null;
  if (scr !== 'battle' || !B) return 'camp';
  return B.boss && !B.over ? 'boss' : song && song.k === 'boss' ? 'boss' : 'battle';
}
function music() { // щокадру: вмикає потрібний трек і плавно змінює гучність
  if (!ac) return;
  const k = wantSong();
  if ((song ? song.k : null) !== k) {
    if (song) { const o = song, n = ac.currentTime; o.g.gain.cancelScheduledValues(n); o.g.gain.setTargetAtTime(0, n, .35); if (o.s) o.s.stop(n + 2); song = null; }
    if (k) startSong(k);
  }
  if (song) { const v = TRACKS[song.k].v * loud('vm') * (scr === 'battle' && paused && performance.now() - volT > 2500 ? .35 : 1); if (v !== song.v) { const quick = performance.now() - volT < 400; song.v = v; song.g.gain.setTargetAtTime(v, ac.currentTime, quick ? .06 : .5); } }
}
function startSong(k) {
  const me = song = {k, g: ac.createGain(), s: null, v: -1}; me.g.gain.value = 0; me.g.connect(out);
  let p = tracks.get(k); tracks.delete(k); if (!p) { p = getBuf(`snd/${k}.mp3`); p.catch(() => tracks.delete(k)); }
  tracks.set(k, p); while (tracks.size > 2) tracks.delete(tracks.keys().next().value); // у пам’яті тримаємо два останні треки
  p.then(b => { if (song !== me) return; const s = me.s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .15; s.loopEnd = .15 + TRACKS[k].len; s.connect(me.g); s.start(0, .3); }).catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });