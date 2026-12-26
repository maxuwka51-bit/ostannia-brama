// Таблиця лідерів: гра сама надсилає найкращий результат після кожного пережитого дня.
// LBC (lbconf.js) — адреса бази. Порожня — вкладки немає, гра працює як завжди.
const LB = {key: 'ostannia-brama-lb', me: null, rows: null, own: null, err: '', busy: 0, tok: null, exp: 0, sending: 0, at: 0};
try { LB.me = JSON.parse(localStorage.getItem(LB.key)); } catch (e) {}
if (!LB.me || typeof LB.me !== 'object') LB.me = {name: '', sent: {}}; if (!LB.me.sent || LB.me.se !== SEASON) LB.me = {name: LB.me.name || '', sent: {}}; LB.me.se = SEASON; // новий сезон — новий рядок, ім’я лишається
const lbOn = () => typeof LBC === 'object' && !!(LBC && LBC.key && LBC.project);
const lbSave = () => { try { localStorage.setItem(LB.key, JSON.stringify(LB.me)); } catch (e) {} };
const lbEsc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lbName = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} ._’'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
const lbDb = () => `${LBC.db || 'https://firestore.googleapis.com'}/v1/projects/${LBC.project}/databases/(default)/documents`;
const lbDoc = (df, uid) => `projects/${LBC.project}/databases/(default)/documents/boards/${df}/scores/${uid}`;

async function lbFetch(url, body, tok, form) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(url, {method: 'POST', signal: c.signal, headers: {'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json', ...(tok ? {Authorization: 'Bearer ' + tok} : {})}, body: form ? body : JSON.stringify(body)});
    const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error('http ' + r.status); e.code = r.status; throw e; } return j;
  } finally { clearTimeout(t); }
}
async function lbToken() { // безіменний обліковий запис: без пошти й пароля, лише щоб ніхто не переписав чужий рядок
  if (LB.tok && Date.now() < LB.exp) return LB.tok;
  let j;
  if (LB.me.rt) {
    try { const q = await lbFetch(`${LBC.tok || 'https://securetoken.googleapis.com'}/v1/token?key=${LBC.key}`, 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(LB.me.rt), null, 1); j = {t: q.id_token, r: q.refresh_token, u: q.user_id, e: q.expires_in}; }
    catch (e) { if (e.code !== 400) throw e; LB.me.sent = {}; } // запис видалено: заводимо новий
  }
  if (!j) { const q = await lbFetch(`${LBC.auth || 'https://identitytoolkit.googleapis.com'}/v1/accounts:signUp?key=${LBC.key}`, {returnSecureToken: true}); j = {t: q.idToken, r: q.refreshToken, u: q.localId, e: q.expiresIn}; }
  LB.tok = j.t; LB.exp = Date.now() + (+j.e - 120) * 1000; LB.me.rt = j.r; LB.me.uid = j.u; lbSave(); return LB.tok;
}
async function lbSend() { // надсилає все, що стало кращим; без зв'язку спробує після наступного дня
  if (!lbOn() || !LB.me.name || !G || LB.sending) return; LB.sending = 1;
  try {
    const life = Math.min(99999, G.re.n + 1), top = Math.max(...Object.keys(G.re.best).filter(d => G.re.best[d] >= 1)); // у рейтингу видно рядок найвищої складності, тож переродження оновлюємо в ньому
    for (const d in G.re.best) {
      const df = +d, day = Math.min(99999, Math.floor(G.re.best[d] || 0)), s = LB.me.sent[df] || {}; if (!DF[df] || day < 1 || day < (s.day || 0) || day === s.day && s.name === LB.me.name && (df !== top || s.life === life)) continue;
      const tok = await lbToken(), I = v => ({integerValue: String(Math.floor(v))}), here = df === G.df, old = day === s.day && s.hero; // той самий рекорд: герой лишається той, що його поставив
      const hero = old ? s.hero : G.units[0].k, tm = old ? s.team : (here ? team() : [G.units[0]]).map(u => u.k).join(' ');
      const fields = {name: {stringValue: LB.me.name}, day: I(day), life: I(life), hero: {stringValue: hero}, team: {stringValue: tm}, kills: I(Math.min(1e12, G.stats.kills || 0))};
      await lbFetch(lbDb() + ':commit', {writes: [{update: {name: lbDoc(df, LB.me.uid), fields}, updateTransforms: [{fieldPath: 'ts', setToServerValue: 'REQUEST_TIME'}]}]}, tok);
      LB.me.sent[df] = {day, name: LB.me.name, life, hero, team: tm}; lbSave(); LB.at = 0;
    }
    LB.bad = '';
  } catch (e) { LB.bad = e.code === 403 ? 'Таблиця не прийняла цей результат.' : 'Немає зв’язку. Результат надішлеться після наступного дня.'; }
  LB.sending = 0; if (scr === 'base' && tab === 'lead') { lbLoad(); lbDraw(); }
}
const lbRow = (d, df) => { const f = d.fields || {}, n = k => +(f[k] && f[k].integerValue || 0), s = k => String(f[k] && f[k].stringValue || ''); return {uid: d.name.split('/').pop(), df, name: lbName(s('name')) || 'Безіменний', day: n('day'), ts: Date.parse(f.ts && f.ts.timestampValue) || 0, re: Math.max(0, n('life') - 1), hero: UNITS[s('hero')] ? s('hero') : 'gob'}; };
const LBTOP = 100; // скільки місць показуємо
const lbBoard = async df => (await lbFetch(`${lbDb()}/boards/${df}:runQuery`, {structuredQuery: {from: [{collectionId: 'scores'}], orderBy: [{field: {fieldPath: 'day'}, direction: 'DESCENDING'}], limit: LBTOP}})).filter(x => x.document).map(x => lbRow(x.document, df)).filter(r => r.ts >= Date.parse(SEASON_AT));
const lbCmp = (a, b) => b.df - a.df || b.day - a.day || a.re - b.re; // важча складність вище, далі дні, далі менше перероджень
function lbMerge(all) { // один рядок на гравця: його найкращий результат, а переродження найсвіжіші
  const m = new Map(), re = new Map(); for (const r of all) re.set(r.uid, Math.max(re.get(r.uid) || 0, r.re));
  for (const r of all) { const o = m.get(r.uid); if (!o || r.df > o.df) m.set(r.uid, r); }
  return [...m.values()].map(r => ({...r, re: re.get(r.uid)})).sort(lbCmp).slice(0, LBTOP);
}
async function lbLoad() {
  if (!lbOn() || LB.busy) return; LB.busy = 1; LB.err = '';
  try {
    const got = await Promise.all([0, 1, 2].map(lbBoard)), all = got.flat(); let q = got[2];
    for (let d = 3; d < DF.length && q.length && q[0].day >= DF_DAY; d++) all.push(...q = await lbBoard(d)); // далі є кому бути, лише якщо хтось пройшов попередню
    const rows = lbMerge(all), sent = LB.me.sent; let own = null;
    const top = Math.max(-1, ...Object.keys(sent).map(Number));
    if (top >= 0 && !rows.some(r => r.uid === LB.me.uid)) {
      const mine = sent[top].day; own = {day: mine, df: top};
      if (top === 1 && mine < DF_DAY) { // усі, хто грає важче, мають тут щонайменше DF_DAY днів, тому рахунок точний
        const c = await lbFetch(`${lbDb()}/boards/1:runAggregationQuery`, {structuredAggregationQuery: {structuredQuery: {from: [{collectionId: 'scores'}], where: {fieldFilter: {field: {fieldPath: 'day'}, op: 'GREATER_THAN', value: {integerValue: String(mine)}}}, limit: 1000}, aggregations: [{alias: 'n', count: {}}]}}); own.place = +c[0].result.aggregateFields.n.integerValue + 1;
      }
    }
    LB.rows = rows; LB.own = own;
  } catch (e) { LB.err = 'Не вдалося завантажити таблицю. Перевірте інтернет.'; }
  LB.at = Date.now(); LB.busy = 0; lbDraw();
}
function lbList() {
  if (LB.err) return `<p class="dn">${LB.err}</p><button data-a="lbre">Спробувати ще раз</button>`;
  if (!LB.rows) return '<p>Завантажую таблицю…</p>';
  if (!LB.rows.length) return '<p>Тут ще нікого немає. Переживіть день і станьте першим!</p>';
  let place = 0, last = null; // однаковий результат — однакове місце
  const o = LB.own;
  return `<table class="lbl"><thead><tr><th>Місце</th><th>Гравець</th><th>Днів</th><th>Складність</th><th><span class="wd">Перероджень</span><abbr class="nw" title="Перероджень">Перер.</abbr></th></tr></thead><tbody>${LB.rows.map((r, i) => { if (!last || lbCmp(last, r)) place = i + 1; last = r; const me = r.uid === LB.me.uid; return `<tr class="${me ? 'me ' : ''}${place < 4 ? 'p' + place : ''}"${me ? ' aria-current="true"' : ''}><td>${place}</td><td><div>${pic('mon', r.hero, 40)}<strong>${lbEsc(r.name)}${me ? ' <small>це ви</small>' : ''}</strong></div></td><td>${fmt(r.day)}</td><td style="color:${DF[r.df].c}">${DF[r.df].n}</td><td>${fmt(r.re)}</td></tr>`; }).join('')}</tbody></table>${o ? `<p class="lbo">${o.place ? `Ваше місце: <b>${fmt(o.place)}</b>` : `Ви поки нижче ${LBTOP}-го місця`}. Ваш результат: ${days(o.day)}, ${DF[o.df].n}</p>` : ''}`;
}
function lbDraw() { const e = $('#lbl'); if (e) e.innerHTML = lbList(); const b = $('#lbb'); if (b) b.textContent = LB.bad || ''; }
function lbView() {
  if (Date.now() - LB.at > 60000) setTimeout(lbLoad); // не частіше разу на хвилину
  const n = LB.me.name;
  return `<section class="panel lbm">${n && !LB.edit ? `<p>Ви граєте як <strong>${lbEsc(n)}</strong>. Результат записується сам після кожного пережитого дня.</p><button data-a="lbedit">Змінити ім’я</button>` : `<div><h2>Ваше ім’я в таблиці</h2><p>Гра сама записуватиме ваш найкращий день, складність, кількість перероджень, убитих і героїв. Це побачать усі гравці. Краще вигадане ім’я, ніж справжнє.</p></div><div class="lbf"><input id="lbn" maxlength="16" autocomplete="off" aria-label="Ім’я в таблиці" placeholder="Від 2 до 16 літер" value="${lbEsc(n)}"><button class="hot" data-a="lbname">${n ? 'Зберегти' : 'Увійти в таблицю'}</button></div>`}</section><p class="dn" id="lbb" role="status">${LB.bad || ''}</p>
  <h2>Рейтинг гравців <small>спершу важча складність, потім більше днів</small></h2><div id="lbl" aria-live="polite">${lbList()}</div>`;
}
if (lbOn()) {
  const keep = {...TABS}; for (const k in keep) delete TABS[k]; for (const k in keep) { if (k === 're') TABS.lead = 'Лідери'; TABS[k] = keep[k]; } // між досягненнями й переродженням
  TAB_I.lead = ['horn', '#e8a45a']; VIEW.lead = lbView; document.documentElement.classList.add('lb');
  const reset = () => { LB.rows = LB.own = null; LB.err = ''; LB.at = 0; };
  Object.assign(ACT, {
    lbre() { reset(); }, lbedit() { LB.edit = 1; setTimeout(() => $('#lbn') && $('#lbn').focus()); },
    lbname() { const v = lbName($('#lbn').value); if (v.length < 2) { toast('Ім’я має бути від 2 до 16 літер'); return 1; } LB.me.name = v; LB.edit = 0; lbSave(); toast('Готово! Результат записується сам'); lbSend(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'lbn') { const b = $('[data-a=lbname]'); if (b) b.click(); } });
  const lead1 = LESSONS.find(L => L.d === 11); lead1.s.push({s: 'base', tab: 'lead', e: '.lbm', t: 'У таблиці лідерів видно, хто зайшов найдалі: дні, складність і переродження. Введіть ім’я один раз, і далі гра сама записує ваш найкращий результат.'}); GDL.push({...lead1.s[lead1.s.length - 1], id: '11.' + (lead1.s.length - 1), d: 11, L: lead1}); GDL.sort((a, b) => a.d - b.d);
}

// ---------- запуск ----------
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => scr === 'title' || scr === 'pick' && !had ? {} : {G});
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});

setTimeout(lbSend, 3000); // що не надіслалося минулого разу
