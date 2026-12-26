// Таблиця лідерів: гра сама надсилає найкращий результат після кожного пережитого дня.
// LBC (lbconf.js) — адреса бази. Порожня — вкладки немає, гра працює як завжди.
const LB = {key: 'ostannia-brama-lb', me: null, df: null, rows: null, own: null, err: '', busy: 0, tok: null, exp: 0, sending: 0, at: 0};
try { LB.me = JSON.parse(localStorage.getItem(LB.key)); } catch (e) {}
if (!LB.me || typeof LB.me !== 'object') LB.me = {name: '', sent: {}}; if (!LB.me.sent || LB.me.se !== SEASON) LB.me.sent = {}; LB.me.se = SEASON;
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
    for (const d in G.re.best) {
      const df = +d, day = Math.min(99999, Math.floor(G.re.best[d] || 0)), s = LB.me.sent[df] || {}; if (!DF[df] || day < 1 || day < (s.day || 0) || day === s.day && s.name === LB.me.name) continue;
      const tok = await lbToken(), I = v => ({integerValue: String(Math.floor(v))}), here = df === G.df;
      const fields = {name: {stringValue: LB.me.name}, day: I(day), life: I(Math.min(99999, G.re.n + 1)), hero: {stringValue: G.units[0].k}, team: {stringValue: (here ? team() : [G.units[0]]).map(u => u.k).join(' ')}, kills: I(Math.min(1e12, G.stats.kills || 0))};
      await lbFetch(lbDb() + ':commit', {writes: [{update: {name: lbDoc(df, LB.me.uid), fields}, updateTransforms: [{fieldPath: 'ts', setToServerValue: 'REQUEST_TIME'}]}]}, tok);
      LB.me.sent[df] = {day, name: LB.me.name}; lbSave(); LB.at = 0;
    }
    LB.bad = '';
  } catch (e) { LB.bad = e.code === 403 ? 'Таблиця не прийняла цей результат.' : 'Немає зв’язку. Результат надішлеться після наступного дня.'; }
  LB.sending = 0; if (scr === 'base' && tab === 'lead') { lbLoad(); lbDraw(); }
}
const lbRow = d => { const f = d.fields || {}, n = k => +(f[k] && f[k].integerValue || 0), s = k => String(f[k] && f[k].stringValue || ''); return {uid: d.name.split('/').pop(), name: lbName(s('name')) || 'Безіменний', day: n('day'), life: n('life'), kills: n('kills'), hero: UNITS[s('hero')] ? s('hero') : 'gob', team: s('team').split(' ').filter(k => UNITS[k]).slice(0, 6)}; };
async function lbLoad() {
  if (!lbOn() || LB.busy) return; const df = LB.df; LB.busy = 1; LB.err = '';
  try {
    const q = await lbFetch(`${lbDb()}/boards/${df}:runQuery`, {structuredQuery: {from: [{collectionId: 'scores'}], orderBy: [{field: {fieldPath: 'day'}, direction: 'DESCENDING'}], limit: 100}});
    const rows = q.filter(x => x.document).map(x => lbRow(x.document)); let own = null;
    const mine = (LB.me.sent[df] || {}).day; if (mine && !rows.some(r => r.uid === LB.me.uid)) { const c = await lbFetch(`${lbDb()}/boards/${df}:runAggregationQuery`, {structuredAggregationQuery: {structuredQuery: {from: [{collectionId: 'scores'}], where: {fieldFilter: {field: {fieldPath: 'day'}, op: 'GREATER_THAN', value: {integerValue: String(mine)}}}, limit: 1000}, aggregations: [{alias: 'n', count: {}}]}}); own = {place: +c[0].result.aggregateFields.n.integerValue + 1, day: mine}; }
    if (df === LB.df) { LB.rows = rows; LB.own = own; LB.at = Date.now(); }
  } catch (e) { if (df === LB.df) { LB.err = 'Не вдалося завантажити таблицю. Перевірте інтернет.'; LB.at = Date.now(); } }
  LB.busy = 0; if (df !== LB.df) return lbLoad(); lbDraw();
}
function lbList() {
  if (LB.err) return `<p class="dn">${LB.err}</p><button data-a="lbre">Спробувати ще раз</button>`;
  if (!LB.rows) return '<p>Завантажую таблицю…</p>';
  if (!LB.rows.length) return '<p>Тут ще нікого немає. Переживіть день на цій складності й станьте першим!</p>';
  let place = 0, last = null; // однаковий день — однакове місце
  return `<ol class="lbl">${LB.rows.map((r, i) => { if (r.day !== last) { place = i + 1; last = r.day; } return `<li class="line${r.uid === LB.me.uid ? ' me' : ''}${place < 4 ? ' p' + place : ''}"><b>${place}</b>${pic('mon', r.hero, 44)}<div><strong>${lbEsc(r.name)}${r.uid === LB.me.uid ? ' <small>це ви</small>' : ''}</strong><p>${UNITS[r.hero].n}, життя ${fmt(r.life)}, убито ${fmt(r.kills)}</p></div><span class="lt">${r.team.filter(k => k !== r.hero).map(k => pic('mon', k, 24)).join('')}</span><em>${fmt(r.day)}<small>${days(r.day).replace(/^\S+\s/, '')}</small></em></li>`; }).join('')}</ol>${LB.own ? `<p class="lbo">Ваше місце: <b>${fmt(LB.own.place)}</b>, найкращий день ${fmt(LB.own.day)}</p>` : ''}`;
}
function lbDraw() { const e = $('#lbl'); if (e) e.innerHTML = lbList(); const b = $('#lbb'); if (b) b.textContent = LB.bad || ''; }
function lbView() {
  if (LB.df == null) LB.df = G.df; if (Date.now() - LB.at > 60000) setTimeout(lbLoad); // не частіше разу на хвилину
  const n = LB.me.name, op = DF.map((_, i) => i).filter(i => i < 5 || dfOpen(i));
  return `<section class="panel lbm">${n && !LB.edit ? `<p>Ви граєте як <strong>${lbEsc(n)}</strong>. Результат записується сам після кожного пережитого дня.</p><button data-a="lbedit">Змінити ім’я</button>` : `<div><h2>Ваше ім’я в таблиці</h2><p>Гра сама записуватиме ваш найкращий день, героїв, номер життя й кількість убитих. Це побачать усі гравці. Краще вигадане ім’я, ніж справжнє.</p></div><div class="lbf"><input id="lbn" maxlength="16" autocomplete="off" aria-label="Ім’я в таблиці" placeholder="Від 2 до 16 літер" value="${lbEsc(n)}"><button class="hot" data-a="lbname">${n ? 'Зберегти' : 'Увійти в таблицю'}</button></div>`}</section><p class="dn" id="lbb" role="status">${LB.bad || ''}</p>
  <h2>Таблиця лідерів <small>найкращий пережитий день</small></h2><div class="chips" role="group" aria-label="Складність">${op.map(i => `<button data-a="lbdf" data-v="${i}" aria-pressed="${i === LB.df}" style="--c:${DF[i].c}">${DF[i].n}</button>`).join('')}</div><div id="lbl" aria-live="polite">${lbList()}</div>`;
}
if (lbOn()) {
  const keep = {...TABS}; for (const k in keep) delete TABS[k]; for (const k in keep) { if (k === 're') TABS.lead = 'Лідери'; TABS[k] = keep[k]; } // між досягненнями й переродженням
  TAB_I.lead = ['horn', '#e8a45a']; VIEW.lead = lbView; document.documentElement.classList.add('lb');
  const reset = () => { LB.rows = LB.own = null; LB.err = ''; LB.at = 0; };
  Object.assign(ACT, {
    lbdf(i) { if (LB.df === +i) return; LB.df = +i; reset(); }, lbre() { reset(); }, lbedit() { LB.edit = 1; setTimeout(() => $('#lbn') && $('#lbn').focus()); },
    lbname() { const v = lbName($('#lbn').value); if (v.length < 2) { toast('Ім’я має бути від 2 до 16 літер'); return 1; } LB.me.name = v; LB.edit = 0; lbSave(); toast('Готово! Результат записується сам'); lbSend(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'lbn') { const b = $('[data-a=lbname]'); if (b) b.click(); } });
  const lead1 = LESSONS.find(L => L.d === 11); lead1.s.push({s: 'base', tab: 'lead', e: '.lbm', t: 'У таблиці лідерів видно, хто протримався найдовше. Введіть ім’я один раз, і далі гра сама записує ваш найкращий день. Для кожної складності таблиця своя.'}); GDL.push({...lead1.s[lead1.s.length - 1], id: '11.' + (lead1.s.length - 1), d: 11, L: lead1}); GDL.sort((a, b) => a.d - b.d);
}

// ---------- запуск ----------
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => scr === 'title' || scr === 'pick' && !had ? {} : {G});
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});

setTimeout(lbSend, 3000); // що не надіслалося минулого разу
