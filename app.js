(() => {
'use strict';

/* ---------- Basics ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const h = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
const nf1 = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 1});
const nf0 = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 0});
const kgStr = n => String(Math.round((+n || 0) * 100) / 100).replace('.', ',');
const fmt = (n, d = 1) => (n == null || !isFinite(n)) ? '–' : (d ? nf1 : nf0).format(n);
const fmtPct = d => d == null || !isFinite(d) ? '–' : (d > 0.0005 ? '+' : d < -0.0005 ? '−' : '±') + nf1.format(Math.abs(d * 100)) + ' %';
const dcls = d => d == null ? 'flat' : d > 0.0005 ? 'up' : d < -0.0005 ? 'down' : 'flat';
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dLong = iso => new Date(iso).toLocaleDateString('de-DE', {weekday: 'long', day: 'numeric', month: 'long'});
const dShort = iso => new Date(iso).toLocaleDateString('de-DE', {day: '2-digit', month: '2-digit'});
const dMed = iso => new Date(iso).toLocaleDateString('de-DE', {day: 'numeric', month: 'short', year: '2-digit'});
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({code: 'timeout'}), ms))]);
const APP_VERSION = '3.1.1';
const APP_URL = 'https://googleearth991.github.io/gym-logbuch/';

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
// Aktives Logbuch (Code XXXX-XXXX-XXXX). Lokale Daten liegen getrennt pro Code.
const CODE = LS.get('gt.code', null);
const ns = CODE ? '.' + CODE : '';
const K = {cache: 'gt.cache.v1' + ns, backup: 'gt.backup.v1' + ns, queue: 'gt.queue.v1' + ns, active: 'gt.active.v1' + ns, ui: 'gt.ui.v1', chat: 'gt.chat.v1'};

const GROUPS = ['Brust', 'Rücken', 'Schultern', 'Bizeps', 'Trizeps', 'Quadrizeps', 'Beinbeuger', 'Gesäß', 'Waden', 'Bauch', 'Unterer Rücken'];
const KINDS = {w: 'Zusatzgewicht (Hantel/Maschine)', bw: 'Körpergewicht (+ optional Zusatzgewicht)'};

const zsvg = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
const ZI = {
  download: zsvg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  upload: zsvg('<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>'),
  copy: zsvg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>'),
  paste: zsvg('<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9z"/>'),
  link: zsvg('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'),
  reload: zsvg('<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>'),
  swap: zsvg('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
  plans: zsvg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>'),
  dumbbell: zsvg('<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>'),
  settings: zsvg('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  legend: zsvg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>')
};
const ICON = {
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
};

/* ---------- State ---------- */
const S = {
  ex: {}, plans: {}, workouts: {},
  settings: {restOn: false, restSec: 120, profile: '', lastPlanId: null, bodyweight: 80},
  active: null,
  ui: Object.assign({tab: 'train', planId: null, editPlanId: null, progEx: null, progView: 'chart', theme: 'auto'}, LS.get(K.ui, {})),
  drafts: {},
  db: null, live: {}, liveAll: false, slow: false, syncErr: null,
  sample: true, canTools: false, dict: null, downloads: null, // sample: Coach läuft über „Prompt kopieren“
  chat: LS.get(K.chat, []),
  clar: null
};
let Q = LS.get(K.queue, []);
const saveUi = () => LS.set(K.ui, S.ui);
const store = c => c === 'exercises' ? S.ex : c === 'plans' ? S.plans : S.workouts;
const setStore = (c, v) => { if (c === 'exercises') S.ex = v; else if (c === 'plans') S.plans = v; else S.workouts = v; };

/* ---------- Local cache + backup ---------- */
(function loadCache() {
  const c = LS.get(K.cache, null);
  if (c) { S.ex = c.ex || {}; S.plans = c.plans || {}; S.workouts = c.workouts || {}; Object.assign(S.settings, c.settings || {}); }
  const a = LS.get(K.active, null);
  if (a && a.status === 'active') S.active = a;
})();
let cacheT = null;
function saveCache() {
  clearTimeout(cacheT);
  cacheT = setTimeout(() => {
    const snap = {ex: S.ex, plans: S.plans, workouts: S.workouts, settings: S.settings, savedAt: Date.now()};
    LS.set(K.cache, snap);
    // backup: additive merge — never loses a workout because of a remote snapshot
    const b = LS.get(K.backup, {ex: {}, plans: {}, workouts: {}, settings: {}});
    Object.assign(b.ex, S.ex); Object.assign(b.plans, S.plans); Object.assign(b.workouts, S.workouts);
    b.settings = S.settings; b.savedAt = Date.now();
    (b.deleted || []).forEach(p => { const [c, id] = p.split('/'); if (c === 'workouts') delete b.workouts[id]; });
    if (!LS.set(K.backup, b)) console.warn('Lokales Backup: Speicher voll');
  }, 250);
}
function markDeletedInBackup(path) {
  const b = LS.get(K.backup, null); if (!b) return;
  b.deleted = (b.deleted || []).concat(path).slice(-200); LS.set(K.backup, b);
}

/* ---------- Write queue (offline-safe) ---------- */
function enqueue(path, op, data) {
  Q = Q.filter(x => x.path !== path);
  Q.push({path, op, data: data ? clone(data) : null, t: Date.now()});
  LS.set(K.queue, Q);
  flush();
}
function putDoc(c, id, data) { store(c)[id] = data; saveCache(); enqueue(c + '/' + id, 'set', data); }
function delDoc(c, id) { delete store(c)[id]; saveCache(); markDeletedInBackup(c + '/' + id); enqueue(c + '/' + id, 'del'); }
function putSettings(patch) {
  let changed = false;
  for (const k in patch) if (JSON.stringify(S.settings[k]) !== JSON.stringify(patch[k])) { S.settings[k] = patch[k]; changed = true; }
  if (!changed) return;
  saveCache(); enqueue('settings/main', 'set', S.settings);
}
let flushing = false, retryT = null;
async function flush() {
  if (!S.db || flushing || !Q.length) { updateSync(); return; }
  flushing = true; updateSync();
  while (Q.length) {
    const item = Q[0];
    try {
      const ref = S.db.doc(item.path);
      if (item.op === 'del') await withTimeout(ref.delete(), 20000); else await withTimeout(ref.set(item.data), 20000);
      Q = Q.filter(x => x !== item); LS.set(K.queue, Q); S.syncErr = null;
    } catch (e) {
      const code = e && e.code;
      if (code === 'invalid_argument' || code === 'transform_error' || code === 'quota_exceeded') {
        Q = Q.filter(x => x !== item); LS.set(K.queue, Q);
        S.syncErr = code;
        toast(code === 'quota_exceeded' ? 'Cloud-Speicher voll – lokal gesichert.' : 'Cloud hat eine Änderung abgelehnt – lokal gesichert.');
        continue;
      }
      S.syncErr = code || 'offline'; flushing = false; updateSync();
      clearTimeout(retryT); retryT = setTimeout(flush, 15000);
      return;
    }
  }
  flushing = false; updateSync();
}
window.addEventListener('online', () => flush());
document.addEventListener('visibilitychange', () => { if (!document.hidden) flush(); });

function updateSync() {
  const el = $('#sync'), t = $('#syncTxt');
  let s = 'local', txt = CODE ? 'Offline · lokal gespeichert' : 'Lokal';
  if (S.db) {
    if (Q.length) { s = 'pending'; txt = (S.syncErr && S.syncErr !== 'timeout' ? 'Offline · ' : 'Sync · ') + Q.length + ' lokal gesichert'; }
    else if (S.syncErr === 'revoked' || S.syncErr === 'invalid_argument') { s = 'error'; txt = 'Cloud-Fehler · lokal gesichert'; }
    else if (!S.liveAll && S.slow) { s = 'slow'; txt = 'Verbinde … lokal verfügbar'; }
    else if (S.liveAll) { s = 'ok'; txt = 'Synchronisiert'; }
    else { s = 'pending'; txt = 'Verbinde …'; }
  }
  el.dataset.s = s; t.textContent = txt;
}

/* ---------- Cloud subscription ---------- */
function subscribe() {
  const timer = setTimeout(() => { S.slow = true; updateSync(); }, 10000);
  const doneLive = () => { if (['exercises', 'plans', 'workouts', 'settings'].every(c => S.live[c])) { S.liveAll = true; clearTimeout(timer); } updateSync(); };
  ['exercises', 'plans', 'workouts'].forEach(c => {
    S.db.collection(c).onSnapshot(snap => {
      applySnap(c, snap);
      if (!snap.metadata.fromCache) { S.live[c] = true; doneLive(); }
    }, err => { S.syncErr = err && err.code; S.live[c] = true; clearTimeout(timer); updateSync(); });
  });
  S.db.doc('settings/main').onSnapshot(d => {
    if (d.exists && !Q.some(q => q.path === 'settings/main')) {
      const v = d.data(); const before = JSON.stringify(S.settings);
      Object.assign(S.settings, v);
      if (JSON.stringify(S.settings) !== before) { saveCache(); scheduleRender(); }
    }
    if (!d.metadata.fromCache) { S.live.settings = true; doneLive(); }
  }, err => { S.live.settings = true; updateSync(); });
}
function applySnap(c, snap) {
  const cur = store(c);
  const next = {};
  snap.docs.forEach(d => { const v = d.data(); if (v) next[d.id] = clone(v); });
  if (snap.metadata.fromCache) Object.keys(cur).forEach(id => { if (!(id in next)) next[id] = cur[id]; }); // never shrink from an unconfirmed view
  Q.forEach(q => { const [qc, id] = q.path.split('/'); if (qc !== c) return; if (q.op === 'del') delete next[id]; else next[id] = clone(q.data); });
  if (c === 'workouts' && S.active) next[S.active.id] = S.active;
  const changed = JSON.stringify(next) !== JSON.stringify(cur);
  if (!changed) return;
  setStore(c, next); saveCache();
  if (c === 'workouts' && S.active && !Object.keys(next).some(id => id !== S.active.id && JSON.stringify(next[id]) !== JSON.stringify(cur[id]))) return; // only own echo changed
  scheduleRender();
}

/* ---------- Exercise matching (library + aliases) ---------- */
const norm = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
const squash = s => norm(s).replace(/ /g, '');
function osa(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  const d = []; for (let i = 0; i <= m; i++) { d[i] = [i]; } for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const cost = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[m][n];
}
function simStr(q, c) {
  if (!q || !c) return 0;
  if (q === c) return 1;
  let s = 1 - osa(q, c) / Math.max(q.length, c.length);
  const short = q.length < c.length ? q : c, long = q.length < c.length ? c : q;
  if (short.length >= 4 && long.includes(short)) s = Math.max(s, 0.7 + 0.25 * (short.length / long.length));
  return s;
}
function scoreEx(q, ex) {
  const qs = squash(q); if (!qs) return 0;
  let best = 0;
  [ex.name].concat(ex.aliases || []).forEach(n => { best = Math.max(best, simStr(qs, squash(n))); });
  // token overlap (word order independent)
  const qt = norm(q).split(' ').filter(t => t.length > 1);
  if (qt.length > 1) {
    const nt = norm([ex.name].concat(ex.aliases || []).join(' ')).split(' ');
    const hit = qt.filter(t => nt.some(x => simStr(t, x) > 0.84)).length / qt.length;
    best = Math.max(best, hit * 0.9);
  }
  return best;
}
function matchExercises(q, pool) {
  const list = (pool || Object.entries(S.ex).filter(([, e]) => !e.archived).map(([id, e]) => Object.assign({id}, e)));
  return list.map(e => ({ex: e, score: scoreEx(q, e)})).filter(r => r.score > 0.35).sort((a, b) => b.score - a.score);
}
function resolveExercise(q, pool) {
  const r = matchExercises(q, pool);
  const top = r[0], second = r[1];
  if (top && top.score >= 0.84 && (!second || top.score - second.score >= 0.08 || top.score === 1 && second.score < 1)) return {status: 'ok', ex: top.ex, options: r.slice(0, 4)};
  if (top && top.score >= 0.55) return {status: 'ask', options: r.slice(0, 4)};
  return {status: 'none', options: r.slice(0, 4)};
}
function exList() { return Object.entries(S.ex).map(([id, e]) => Object.assign({id}, e)); }
function planExerciseIds() {
  const ids = [];
  plansSorted().forEach(p => (p.slots || []).forEach(sl => { [sl.exerciseId, ...(sl.alts || []), ...((sl.combos || []).flatMap(c => c.ids || []))].forEach(id => { if (id && S.ex[id] && !ids.includes(id)) ids.push(id); }); }));
  return ids;
}
function splitLibrary() { // std = in deinen Plänen (Hauptübung zuerst), more = Rest nach Muskelgruppe
  const main = [], seen = new Set();
  plansSorted().forEach(p => (p.slots || []).forEach(sl => { if (sl.exerciseId && S.ex[sl.exerciseId] && !seen.has(sl.exerciseId)) { seen.add(sl.exerciseId); main.push(sl.exerciseId); } }));
  planExerciseIds().forEach(id => { if (!seen.has(id)) { seen.add(id); main.push(id); } });
  const std = main.map(id => Object.assign({id}, S.ex[id])).filter(e => !e.archived);
  const more = exList().filter(e => !e.archived && !seen.has(e.id)).sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.name.localeCompare(b.name, 'de'));
  return {std, more};
}
function groupedHtml(list, itemFn) {
  let s = '', g = null;
  list.forEach(e => { if (e.group !== g) { g = e.group; s += '<div class="lib-group">' + h(g || 'Ohne Gruppe') + '</div>'; } s += itemFn(e); });
  return s;
}
function confirmSheet({title, text, ok, danger, onOk}) {
  openSheet('<h2>' + h(title) + '</h2><p class="muted" style="margin:6px 0 0;font-size:14px;line-height:1.5">' + text + '</p><div class="row" style="margin-top:18px"><button class="btn ghost grow" type="button" data-close="1">Abbrechen</button><button class="btn grow ' + (danger ? 'danger-fill' : 'primary') + '" type="button" id="cfOk">' + h(ok) + '</button></div>', p => {
    p.addEventListener('click', e => { if (e.target.dataset.close) closeSheet(); });
    $('#cfOk', p).onclick = () => { closeSheet(); onOk(); };
  });
}
function learnAlias(exId, typed) {
  const ex = S.ex[exId]; if (!ex || !typed) return;
  const t = typed.trim(); if (t.length < 3) return;
  const all = [ex.name].concat(ex.aliases || []).map(squash);
  if (all.includes(squash(t))) return;
  putDoc('exercises', exId, Object.assign({}, ex, {aliases: (ex.aliases || []).concat(t)}));
}

/* ---------- Metrics ---------- */
const e1 = (kg, reps) => (!reps || reps <= 0) ? 0 : (reps === 1 ? kg : kg * (1 + reps / 30));
function setLoad(ex, s) { const kg = +s.kg || 0; return ex && ex.kind === 'bw' ? kg + (+S.settings.bodyweight || 80) : kg; }
function metricOf(exId, sets) {
  const ex = S.ex[exId]; let m = 0;
  (sets || []).forEach(s => { m = Math.max(m, e1(setLoad(ex, s), +s.reps || 0)); });
  return m;
}
function bestSet(exId, sets) {
  const ex = S.ex[exId]; let b = null, bm = -1;
  (sets || []).forEach(s => { const m = e1(setLoad(ex, s), +s.reps || 0); if (m > bm) { bm = m; b = s; } });
  return b;
}
const tsOf = w => w.startedAt || (w.date + 'T12:00:00');
function doneWorkouts() {
  return Object.entries(S.workouts).map(([id, w]) => Object.assign({id}, w)).filter(w => w.status !== 'active' && !w.sim && (w.entries || []).length && !(S.settings.resetAt && tsOf(w) < S.settings.resetAt)).sort((a, b) => tsOf(b).localeCompare(tsOf(a)));
}
// Plausibel: 1–50 Wdh, 0–500 kg; Hantel-/Maschinenübungen brauchen > 0 kg (z. B. „0 × 15“ = Tippfehler)
function plausibleSet(ex, s) {
  const r = +s.reps, kg = +s.kg || 0;
  if (!isFinite(r) || r < 1 || r > 50 || kg < 0 || kg > 500) return false;
  return !(ex && ex.kind !== 'bw' && kg <= 0);
}
function historyFor(exId) { // ascending, nur plausible Sätze
  const out = [], ex = S.ex[exId];
  doneWorkouts().forEach(w => {
    const sets = []; (w.entries || []).forEach(en => { if (en.exerciseId === exId) sets.push(...(en.sets || []).filter(s => plausibleSet(ex, s))); });
    if (sets.length) out.push({w, ts: tsOf(w), sets, metric: metricOf(exId, sets), best: bestSet(exId, sets), vol: sets.reduce((a, s) => a + (+s.kg || 0) * (+s.reps || 0), 0)});
  });
  return out.reverse();
}
function lastFor(exId, beforeTs) {
  const ws = doneWorkouts();
  for (const w of ws) {
    if (beforeTs && tsOf(w) >= beforeTs) continue;
    const sets = []; (w.entries || []).forEach(en => { if (en.exerciseId === exId) sets.push(...(en.sets || [])); });
    if (sets.length) return {w, sets};
  }
  return null;
}
function computeReport(w) {
  let tonnage = 0, nsets = 0; const per = [], deltas = [], prs = [];
  const ts = tsOf(w);
  const byEx = {};
  (w.entries || []).forEach(en => { if ((en.sets || []).length) (byEx[en.exerciseId] = byEx[en.exerciseId] || []).push(...en.sets); });
  Object.entries(byEx).forEach(([exId, sets]) => {
    sets.forEach(s => { tonnage += (+s.kg || 0) * (+s.reps || 0); nsets++; });
    const m = metricOf(exId, sets);
    const prev = lastFor(exId, ts);
    const pm = prev ? metricOf(exId, prev.sets) : null;
    const allPrev = historyFor(exId).filter(x => x.ts < ts).reduce((a, x) => Math.max(a, x.metric), 0);
    const d = pm ? m / pm - 1 : null;
    if (d != null && isFinite(d)) deltas.push(d);
    const pr = allPrev > 0 && m > allPrev + 0.01;
    if (pr) prs.push(exId);
    per.push({exId, m, pm, d, pr, best: bestSet(exId, sets), n: sets.length});
  });
  const perf = deltas.length ? deltas.reduce((a, b) => a + b, 0) / deltas.length : null;
  const dur = w.endedAt && w.startedAt ? Math.max(1, Math.round((new Date(w.endedAt) - new Date(w.startedAt)) / 60000)) : null;
  return {perf, tonnage: Math.round(tonnage), sets: nsets, dur, per, prs, compared: deltas.length};
}
function stagnation() {
  const out = [];
  Object.keys(S.ex).forEach(id => {
    const hst = historyFor(id); if (hst.length < 4) return;
    // reine Körpergewichtsübungen ohne Zusatzgewicht (z. B. Beinheben 0 × 15) nicht als Stagnation werten
    if (S.ex[id] && S.ex[id].kind === 'bw' && !hst.some(x => x.sets.some(s => +s.kg > 0))) return;
    const last3 = hst.slice(-3), before = hst.slice(0, -3);
    const bestBefore = Math.max(...before.map(x => x.metric));
    if (Math.max(...last3.map(x => x.metric)) <= bestBefore * 1.005) out.push({id, n: 3, best: bestBefore, last: hst[hst.length - 1]});
  });
  return out;
}

/* ---------- Toast / Sheet ---------- */
let toastT = null;
function toast(msg, action, fn) {
  const t = $('#toast'), b = $('#toastBtn');
  $('#toastTxt').textContent = msg; t.hidden = false;
  if (action) { b.hidden = false; b.textContent = action; b.onclick = () => { t.hidden = true; fn(); }; } else b.hidden = true;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, action ? 6000 : 3200);
}
let sheetClose = null, sheetReturn = null, sheetHist = false, ignorePop = false;
// Zurück-Taste (Android) bzw. Zurück-Wischen: schließt das offene Fenster statt die App.
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop = false; return; }
  if (!$('#sheet').hidden) { sheetHist = false; closeSheet(); }
  else if (hubHist && S.ui.tab === 'plans' && S.ui.hub !== 'main') { hubHist = false; S.ui.hub = 'main'; saveUi(); render(); window.scrollTo(0, 0); }
});
function openSheet(html, mount, onClose) {
  const sh = $('#sheet'), p = $('#sheetPanel');
  if (!sheetHist) { try { history.pushState({gtSheet: 1}, ''); sheetHist = true; } catch (e) {} }
  sheetReturn = document.activeElement;
  p.innerHTML = '<div class="sheet-grip"></div>' + html;
  sh.hidden = false; sheetClose = onClose || null;
  if (mount) mount(p);
  const f = p.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 30);
}
function closeSheet() {
  const sh = $('#sheet'); if (sh.hidden) return;
  sh.hidden = true; $('#sheetPanel').innerHTML = '';
  const cb = sheetClose; sheetClose = null; if (cb) cb();
  // Verlaufseintrag wieder entfernen, außer es öffnet sofort das nächste Fenster
  setTimeout(() => { if (sheetHist && $('#sheet').hidden) { sheetHist = false; ignorePop = true; history.back(); } }, 0);
  if (sheetReturn && document.contains(sheetReturn)) try { sheetReturn.focus({preventScroll: true}); } catch (e) {}
}
$('#sheet').addEventListener('click', e => { if (e.target.dataset.close) closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); else if ($('#chat').classList.contains('open')) toggleChat(false); } });

/* ---------- Rendering ---------- */
let rq = false;
function scheduleRender() { if (rq) return; rq = true; requestAnimationFrame(() => { rq = false; render(); }); }
function render() {
  const t = S.ui.tab === 'coach' ? 'train' : S.ui.tab;
  $$('.tab').forEach(b => b.setAttribute('aria-current', b.dataset.tab === S.ui.tab ? 'page' : 'false'));
  $('#view-train').hidden = t !== 'train'; $('#view-progress').hidden = t !== 'progress'; $('#view-plans').hidden = t !== 'plans';
  if (t === 'train') renderTrain(); else if (t === 'progress') renderProgress(); else renderPlans();
  renderChat();
  $$('.seg').forEach(s => { const b = s.querySelector('[aria-pressed="true"]'); if (b && b.offsetLeft + b.offsetWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - 4; });
}
function keepFocus(fn) {
  const a = document.activeElement; const id = a && a.id; let s = null, e = null;
  try { s = a.selectionStart; e = a.selectionEnd; } catch (x) {}
  fn();
  if (id) { const n = document.getElementById(id); if (n && n !== document.activeElement) { n.focus({preventScroll: true}); try { if (s != null) n.setSelectionRange(s, e); } catch (x) {} } }
}
function plansSorted() { return Object.entries(S.plans).filter(([, p]) => p && !p.archived).map(([id, p]) => Object.assign({id}, p)).sort((a, b) => (a.order || 0) - (b.order || 0)); }
function exName(id) { if (!id) return 'Warm-up'; return S.ex[id] ? S.ex[id].name : 'Unbekannte Übung'; }
const GRIP = '<span class="grip" data-drag="1" aria-hidden="true" title="Ziehen zum Verschieben">⠿</span>';
/* Drag & drop: pointer-based, works with touch + mouse. onDone(keys) receives the new order of item data-keys. */
function makeSortable(box, itemSel, onDone) {
  if (!box || box._sortable) return; box._sortable = 1;
  const items = () => Array.from(box.children).filter(c => c.matches(itemSel));
  box.addEventListener('pointerdown', ev => {
    const g = ev.target.closest('[data-drag]'); if (!g || ev.button > 0) return;
    const item = g.closest(itemSel); if (!item || item.parentElement !== box) return;
    ev.preventDefault();
    const sc = box.closest('.sheet-panel');
    const before = items().map(c => c.dataset.key);
    const off = ev.clientY - item.getBoundingClientRect().top;
    let y = ev.clientY, run = true;
    item.classList.add('dragging');
    try { g.setPointerCapture(ev.pointerId); } catch (e) {}
    const sib = (n, dir) => { let s = n[dir]; while (s && !s.matches(itemSel)) s = s[dir]; return s; };
    function place(depth) {
      item.style.transform = '';
      const top = y - off, mid = top + item.offsetHeight / 2;
      const next = sib(item, 'nextElementSibling'), prev = sib(item, 'previousElementSibling');
      if ((depth || 0) < 40) {
        if (next) { const r = next.getBoundingClientRect(); if (mid > r.top + r.height / 2) { next.after(item); return place((depth || 0) + 1); } }
        if (prev) { const r = prev.getBoundingClientRect(); if (mid < r.top + r.height / 2) { prev.before(item); return place((depth || 0) + 1); } }
      }
      item.style.transform = 'translateY(' + Math.round(top - item.getBoundingClientRect().top) + 'px)';
    }
    function loop() {
      if (!run) return;
      const b = sc ? sc.getBoundingClientRect() : {top: 0, bottom: window.innerHeight};
      const edge = 80; let d = 0;
      if (y < b.top + edge) d = -Math.ceil((b.top + edge - y) / 5); else if (y > b.bottom - edge) d = Math.ceil((y - (b.bottom - edge)) / 5);
      if (d) { if (sc) sc.scrollTop += d; else window.scrollBy(0, d); place(); }
      requestAnimationFrame(loop);
    }
    const mv = e => { y = e.clientY; place(); };
    const up = () => {
      run = false;
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      item.classList.remove('dragging'); item.style.transform = '';
      const k = items().map(c => c.dataset.key);
      if (k.join('|') !== before.join('|')) { try { navigator.vibrate && navigator.vibrate(15); } catch (e) {} onDone(k); }
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    requestAnimationFrame(loop);
  });
}
/* Plan order: reorder the given slot ids in place (other slots keep their positions); first change stores defaultOrder. */
function savePlanOrder(planId, slotIds) {
  const p0 = S.plans[planId]; if (!p0 || !p0.slots) return false;
  const p = clone(p0), byId = {}; p.slots.forEach(s => { byId[s.id] = s; });
  const ids = slotIds.filter((id, i, a) => id && byId[id] && a.indexOf(id) === i);
  const pos = p.slots.map((s, i) => ids.includes(s.id) ? i : -1).filter(i => i >= 0);
  pos.forEach((pi, j) => { p.slots[pi] = byId[ids[j]]; });
  if (p.slots.map(s => s.id).join('|') === p0.slots.map(s => s.id).join('|')) return false;
  if (!p.defaultOrder) p.defaultOrder = p0.slots.map(s => s.id);
  putDoc('plans', planId, p); return true;
}
function orderIsDefault(p) {
  if (!p || !p.defaultOrder) return true;
  const cur = (p.slots || []).map(s => s.id), d = p.defaultOrder.filter(id => cur.includes(id));
  return cur.filter(id => d.includes(id)).join('|') === d.join('|');
}
function resetPlanOrder(planId) {
  const p0 = S.plans[planId]; if (!p0 || !p0.defaultOrder) return;
  const p = clone(p0), d = p.defaultOrder, idx = id => { const i = d.indexOf(id); return i < 0 ? 1e6 : i; };
  p.slots = p.slots.map((s, i) => [s, i]).sort((a, b) => (idx(a[0].id) - idx(b[0].id)) || (a[1] - b[1])).map(x => x[0]);
  putDoc('plans', planId, p);
}
function slotEntry(sl) {
  if (sl.type === 'warmup') return {key: uid(), slotId: sl.id, slotLabel: sl.label || 'Warm-up', type: 'warmup', note: sl.note || '', min: sl.min || null, exerciseId: null, target: 0, repRange: '', sets: [], done: false};
  return {key: uid(), slotId: sl.id, slotLabel: sl.label, exerciseId: sl.exerciseId, target: +sl.sets || 3, repRange: sl.reps || '', sets: []};
}
function setsStr(sets, max = 4) { return (sets || []).slice(0, max).map(s => fmt(+s.kg || 0) + '×' + s.reps).join(' · ') + ((sets || []).length > max ? ' …' : ''); }

/* ----- Training: home ----- */
function renderTrain() {
  const v = $('#view-train');
  if (S.active) { keepFocus(() => { v.innerHTML = workoutHtml(); }); afterWorkoutRender(); return; }
  const plans = plansSorted();
  let pid = S.ui.planId || S.settings.lastPlanId;
  if (!plans.find(p => p.id === pid)) pid = plans[0] && plans[0].id;
  S.ui.planId = pid;
  const plan = plans.find(p => p.id === pid);
  const remote = Object.entries(S.workouts).find(([, w]) => w.status === 'active');
  const hist = doneWorkouts().slice(0, 8);
  let html = '<div class="h-date serif">' + h(dLong(new Date().toISOString())) + '</div>';
  html += '<div class="sub">' + (hist[0] ? 'Letzte Einheit: ' + h(dLong(tsOf(hist[0]))) : 'Bereit für die erste Einheit.') + '</div>';
  if (remote) html += '<div class="banner"><div class="grow"><b>Laufendes Training</b><div class="muted" style="font-size:13px">' + h(remote[1].planName || '') + ' · gestartet ' + h(new Date(remote[1].startedAt).toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'})) + '</div></div><button class="btn primary sm" data-act="resume" data-id="' + h(remote[0]) + '">Fortsetzen</button></div>';
  html += '<div class="h-sec">Trainingsplan</div>';
  if (!plans.length) {
    html += '<div class="card empty"><b>Noch kein Trainingsplan</b>' + (S.db && !S.live.plans ? 'Lade Daten aus der Cloud …' : 'Lege deinen ersten Plan an, z. B. „Ganzkörper“ oder „Push“, „Pull“, „Beine“. Oder starte frei.') + '<button class="btn primary" type="button" data-act="create-plan" style="margin-top:14px">' + ICON.plus.replace('<svg', '<svg width="18" height="18"') + 'Trainingsplan anlegen</button></div>';
  } else {
    html += '<div class="seg" role="group" aria-label="Trainingsplan wählen">' + plans.map(p => '<button type="button" data-act="pick-plan" data-id="' + h(p.id) + '" aria-pressed="' + (p.id === pid) + '">' + h(p.name) + '</button>').join('') + '</div>';
    html += '<div class="card pad" style="margin-top:12px"><ul class="plan-list" id="planPreview">';
    (plan.slots || []).forEach(sl => {
      if (sl.type === 'warmup') { html += '<li data-key="' + h(sl.id) + '">' + GRIP + '<span class="v">' + h(warmTxt(sl)) + '</span></li>'; return; }
      if (!sl.exerciseId) return;
      html += '<li data-key="' + h(sl.id) + '">' + GRIP + '<span class="v">' + h(exName(sl.exerciseId)) + '</span></li>';
    });
    html += '</ul>' + (orderIsDefault(plan) ? '' : '<button class="btn ghost sm" type="button" data-act="order-reset" data-id="' + h(plan.id) + '" style="margin:-4px 0 10px">Standard-Reihenfolge wiederherstellen</button>') + '<button class="btn primary big go" data-act="start" type="button">Training starten</button></div>';
  }
  html += '<div class="row" style="margin-top:10px;gap:8px"><button class="btn grow" data-act="start-free" type="button">' + ICON.plus.replace('<svg', '<svg width="18" height="18"') + 'Freies Training</button>' + (plans.length ? '<button class="btn grow" data-act="create-plan" type="button">' + ICON.plus.replace('<svg', '<svg width="18" height="18"') + 'Plan erstellen</button>' : '') + '</div>';
  html += '<div class="h-sec">Verlauf</div>';
  if (!hist.length) html += '<div class="card empty">Noch keine Einheiten. Nach dem ersten Training erscheint hier dein Verlauf mit Report.</div>';
  else html += '<div class="hist">' + hist.map(w => {
    const r = w.report || computeReport(w); const d = new Date(tsOf(w));
    return '<button type="button" data-act="open-report" data-id="' + h(w.id) + '"><div class="d"><b>' + d.getDate() + '</b><span>' + h(d.toLocaleDateString('de-DE', {month: 'short'})) + '</span></div><div class="t"><b>' + h(w.planName || 'Training') + '</b><span>' + r.sets + ' Sätze · ' + fmt(r.tonnage / 1000, 1) + ' t' + (r.dur ? ' · ' + r.dur + ' min' : '') + (r.prs && r.prs.length ? ' · ' + r.prs.length + ' PR' : '') + '</span></div><span class="delta ' + dcls(r.perf) + '">' + fmtPct(r.perf) + '</span></button>';
  }).join('') + '</div>';
  v.innerHTML = html;
  if (plan) makeSortable($('#planPreview'), 'li', k => { if (savePlanOrder(plan.id, k)) toast('Reihenfolge für ' + plan.name + ' gespeichert'); render(); });
}

/* ----- Training: active workout ----- */
function workoutHtml() {
  const a = S.active;
  let html = '<div class="wk-title">' + h(a.planName || 'Training') + '</div>';
  html += '<div class="wk-head"><div class="row between"><div class="wk-meta grow"><span id="elapsed" class="mono">0:00</span> · <span id="wkSets" class="mono">' + setsTxt(a.entries.reduce((n, e) => n + e.sets.length, 0)) + '</span><span id="restInline" class="mono" role="timer" aria-label="Pause">' + restTxt() + '</span></div><button class="btn sm" data-act="finish" type="button">Beenden</button></div>';
  if (S.clar) html += clarHtml(S.clar);
  html += '</div>';
  html += '<div id="wkList">';
  a.entries.forEach(en => { html += exCardHtml(en); });
  html += '</div><div class="wk-foot wk-tools"><button class="btn" data-act="add-entry" type="button">' + ICON.plus.replace('<svg', '<svg width="18" height="18"') + 'Übung</button><button class="btn" data-act="warm-entry" type="button">' + ICON.plus.replace('<svg', '<svg width="18" height="18"') + 'Warm-up</button><button class="btn" data-act="order-sheet" type="button">⠿ Ordnen</button></div>';
  html += '<div class="card pad" style="margin-top:14px;display:grid;gap:10px"><div class="field">Körpergewicht heute<div class="stepline" style="margin-top:6px"><button class="stp" type="button" data-act="bw-step" data-d="-1" aria-label="Körpergewicht verringern">−</button><div class="numf"><label for="wkBw">kg</label><input id="wkBw" name="wkBw" inputmode="decimal" placeholder="–" value="' + h(a.bw == null ? '' : kgStr(a.bw)) + '"></div><button class="stp" type="button" data-act="bw-step" data-d="1" aria-label="Körpergewicht erhöhen">+</button></div></div><label class="field">Notiz<textarea class="inp" id="wkNote" name="wkNote" rows="3" placeholder="Wie fühlst du dich? Müde, fokussiert, Schlaf, Knie …">' + h(a.note || '') + '</textarea></label></div>';
  html += '<div style="margin-top:18px"><button class="btn primary big" data-act="finish" type="button">Training beenden &amp; Report</button></div>';
  return html;
}
function exCardHtml(en) {
  if (en.type === 'warmup') {
    const open = S.ui.warmOpen === en.key, k = h(en.key);
    let w = '<article class="card ex warm' + (en.done ? ' done' : '') + '" id="card-' + k + '" data-key="' + k + '"><div class="row between" style="align-items:center;gap:6px">' + GRIP + '<button class="warm-tap grow" type="button" data-act="warm-open" data-key="' + k + '"><div class="ex-slot">Warm-up</div><h3 class="ex-name">' + (en.done ? '✓ ' + h(warmTxt(en)) : h((en.min || 10) + ' min · antippen')) + '</h3></button><button class="icon-btn" type="button" data-act="del-entry" data-key="' + k + '" aria-label="Entfernen">✕</button></div>';
    if (open) {
      w += '<div class="warm-kinds">' + WARM_KINDS.map(x => '<button type="button" class="wchip' + (en.note === x ? ' on' : '') + '" data-act="warm-kind" data-k="' + h(x) + '" data-key="' + k + '">' + h(x) + '</button>').join('') + '</div>';
      w += '<div class="row" style="align-items:center;gap:8px;margin-top:10px"><button class="btn sm" type="button" data-act="warm-step" data-d="-1" data-key="' + k + '" aria-label="Eine Minute weniger">−</button><input class="inp mini" id="wm-' + k + '" name="wm-' + k + '" inputmode="numeric" value="' + h(en.min || 10) + '" data-wf="min" data-key="' + k + '" aria-label="Minuten"><small class="muted">min</small><button class="btn sm" type="button" data-act="warm-step" data-d="1" data-key="' + k + '" aria-label="Eine Minute mehr">+</button><span class="grow"></span><button class="btn sm primary" type="button" data-act="warm-ok" data-key="' + k + '">OK</button></div>';
    }
    return w + '</article>';
  }
  const ex = S.ex[en.exerciseId];
  const last = lastFor(en.exerciseId, S.active.startedAt);
  const isBw = ex && ex.kind === 'bw';
  const d = S.drafts[en.key] || {};
  const prev = en.sets[en.sets.length - 1];
  const kgDefault = prev ? prev.kg : (last ? last.sets[0].kg : '');
  const kgVal = d.kg != null ? d.kg : (kgDefault === '' || kgDefault == null ? '' : (isBw && !+kgDefault ? '' : kgDefault));
  const repsVal = d.reps != null ? d.reps : (prev ? prev.reps : repsMid(en, last));
  const kgShow = kgVal === '' || kgVal == null ? '' : (typeof kgVal === 'number' ? kgStr(kgVal) : kgVal);
  const done = en.target && en.sets.length >= en.target;
  let html = '<article class="card ex' + (done ? ' done' : '') + '" id="card-' + h(en.key) + '" data-key="' + h(en.key) + '">';
  html += '<div class="row between" style="align-items:flex-start;gap:6px">' + GRIP + '<div class="grow" style="min-width:0">' + (en.slotLabel ? '<div class="ex-slot">' + h(en.slotLabel) + '</div>' : '') + '<h3 class="ex-name">' + h(exName(en.exerciseId)) + '</h3>' + (en.swappedFrom ? '<div class="swapped">statt ' + h(exName(en.swappedFrom)) + '</div>' : '') + '</div>';
  html += '<div class="ex-tools"><button class="icon-btn" type="button" data-act="swap" data-key="' + h(en.key) + '" aria-label="Übung tauschen">' + ICON.swap + '</button><button class="icon-btn" type="button" data-act="del-entry" data-key="' + h(en.key) + '" aria-label="Übung entfernen">✕</button></div></div>';
  html += '<div class="ex-last">' + (last ? 'Letztes Mal · <b>' + h(setsStr(last.sets, 5)) + '</b>' : 'Noch keine Daten für diese Übung') + (ex && ex.note ? '<br>' + h(ex.note) : '') + '</div>';
  if (en.target || en.repRange) html += '<div class="ex-target">Ziel · ' + (en.target ? en.target + ' × ' : '') + h(en.repRange || '') + '</div>';
  html += '<ol class="sets" id="sets-' + h(en.key) + '">' + setsListHtml(en) + '</ol>';
  const k = h(en.key);
  const stepBtn = (f, dir, lbl) => '<button class="stp" type="button" data-act="step" data-key="' + k + '" data-f="' + f + '" data-d="' + dir + '" aria-label="' + lbl + '">' + (dir < 0 ? '−' : '+') + '</button>';
  html += '<form class="setrow" data-key="' + k + '" autocomplete="off"><span class="sn" id="sn-' + k + '">' + (en.sets.length + 1) + '</span><div class="steps">';
  html += '<div class="stepline">' + stepBtn('kg', -1, 'Gewicht verringern') + '<div class="numf"><label for="kg-' + k + '">' + (isBw ? '+ kg' : 'kg') + '</label><input id="kg-' + k + '" name="kg-' + k + '" inputmode="decimal" enterkeyhint="next" value="' + h(kgShow) + '" placeholder="' + (isBw ? '0' : '–') + '"></div>' + stepBtn('kg', 1, 'Gewicht erhöhen') + '</div>';
  html += '<div class="stepline">' + stepBtn('reps', -1, 'Wiederholungen verringern') + '<div class="numf"><label for="reps-' + k + '">Wdh</label><input id="reps-' + k + '" name="reps-' + k + '" inputmode="numeric" enterkeyhint="done" value="' + h(repsVal) + '" placeholder="–"></div>' + stepBtn('reps', 1, 'Wiederholungen erhöhen') + '</div>';
  html += '</div><button class="commit" type="submit" aria-label="Satz speichern">' + ICON.check + '</button></form>';
  html += '</article>';
  return html;
}
function repsMid(en, last) {
  const p = String(en.repRange || '').split(/[–-]/).map(x => parseInt(x, 10)).filter(x => isFinite(x));
  if (p.length >= 2) return Math.round((p[0] + p[1]) / 2);
  if (p.length === 1) return p[0];
  return last ? last.sets[0].reps : '';
}
function setsListHtml(en) {
  return en.sets.map((s, i) => '<li><button type="button" data-act="edit-set" data-key="' + h(en.key) + '" data-i="' + i + '"><span class="sn">' + (i + 1) + '</span><span class="sv">' + (S.ex[en.exerciseId] && S.ex[en.exerciseId].kind === 'bw' ? (+s.kg ? '+' + fmt(+s.kg) + ' kg × ' : 'KG × ') : fmt(+s.kg || 0) + ' kg × ') + s.reps + '</span><span class="se">' + fmt(e1(setLoad(S.ex[en.exerciseId], s), +s.reps), 0) + ' max</span></button></li>').join('');
}
function afterWorkoutRender() { setupMics(); tickElapsed(); makeSortable($('#wkList'), 'article.ex', reorderEntries); }
function reorderEntries(keys) {
  const a = S.active; if (!a) return;
  a.entries.sort((x, y) => keys.indexOf(x.key) - keys.indexOf(y.key));
  saveActive();
  if (a.planId && S.plans[a.planId] && savePlanOrder(a.planId, a.entries.map(e => e.slotId).filter(Boolean))) toast('Reihenfolge gespeichert – gilt auch beim nächsten Mal');
}
function delEntry(key, sure) {
  const a = S.active; const i = a ? a.entries.findIndex(e => e.key === key) : -1; if (i < 0) return;
  const en = a.entries[i], before = clone(a.entries);
  a.entries.splice(i, 1); delete S.drafts[key];
  saveActive(); render();
  toast(exName(en.exerciseId) + ' entfernt' + (en.sets.length ? ' (' + en.sets.length + ' Sätze)' : ''), 'Rückgängig', () => { S.active.entries = before; saveActive(); render(); if (!$('#sheet').hidden) openOrderSheet(); });
}
function swapCombo(key, combo) {
  const a = S.active; const i = a.entries.findIndex(e => e.key === key); if (i < 0) return;
  const en = a.entries[i], ids = (combo.ids || []).filter(id => S.ex[id]); if (!ids.length) return;
  const before = clone(a.entries);
  const neu = ids.map(id => ({key: uid(), slotId: en.slotId, slotLabel: en.slotLabel, exerciseId: id, target: en.target || 3, repRange: en.repRange, sets: [], swappedFrom: en.sets.length ? en.exerciseId : (en.swappedFrom || en.exerciseId)}));
  if (en.sets.length) a.entries.splice(i + 1, 0, ...neu); else { a.entries.splice(i, 1, ...neu); delete S.drafts[key]; }
  saveActive(); render();
  toast(exName(en.exerciseId) + ' → ' + ids.map(exName).join(' + '), 'Rückgängig', () => { S.active.entries = before; saveActive(); render(); });
}
function addSlotToPlan(planId, entryKey) {
  const en = findEntry(entryKey), p0 = S.plans[planId]; if (!en || !p0 || !S.ex[en.exerciseId]) return;
  const p = clone(p0), id = uid();
  p.slots = p.slots || []; p.slots.push({id, label: en.slotLabel || S.ex[en.exerciseId].group || 'Neuer Slot', exerciseId: en.exerciseId, alts: [], sets: 3, reps: '8–12'});
  putDoc('plans', planId, p);
  en.slotId = id; if (!en.slotLabel) en.slotLabel = p.slots[p.slots.length - 1].label; en.repRange = en.repRange || '8–12';
  saveActive(); render(); toast(exName(en.exerciseId) + ' ist jetzt fest in ' + p.name);
}
function openOrderSheet() {
  const a = S.active; if (!a) return;
  const rows = a.entries.map(en => '<div class="orow" data-key="' + h(en.key) + '">' + GRIP + '<span class="on"><b>' + h(en.type === 'warmup' ? warmTxt(en) : exName(en.exerciseId)) + '</b><small>' + h(en.slotLabel || 'frei') + (en.sets.length ? ' · ' + en.sets.length + ' Sätze' : '') + '</small></span>' + (en.type === 'warmup' ? '' : '<button class="icon-btn" type="button" data-act="swap" data-key="' + h(en.key) + '" aria-label="Tauschen">' + ICON.swap + '</button>') + '<button class="icon-btn" type="button" data-act="del-entry" data-key="' + h(en.key) + '" aria-label="Entfernen">✕</button></div>').join('');
  openSheet('<h2>Übungen &amp; Reihenfolge</h2><p class="muted" style="margin:4px 0 0;font-size:13px">⠿ ziehen zum Verschieben. Die Reihenfolge wird im Plan gespeichert.</p><div class="olist" id="olist">' + (rows || '<div class="empty">Noch keine Übungen.</div>') + '</div><div class="row" style="margin-top:14px"><button class="btn grow" type="button" data-act="add-entry">' + ICON.plus.replace('<svg', '<svg width="18" height="18"') + 'Übung hinzufügen</button><button class="btn primary grow" type="button" data-close="1">Fertig</button></div>', p => {
    makeSortable($('#olist', p), '.orow', k => { reorderEntries(k); render(); });
  });
}
function tickElapsed() {
  const el = $('#elapsed'); if (!el || !S.active) return;
  const s = Math.max(0, Math.floor((Date.now() - new Date(S.active.startedAt)) / 1000));
  el.textContent = Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ' h' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
setInterval(tickElapsed, 1000);

let activeT = null;
function saveActive(now) {
  if (!S.active) return;
  LS.set(K.active, S.active);
  S.workouts[S.active.id] = S.active; saveCache();
  clearTimeout(activeT);
  const go = () => { if (S.active) enqueue('workouts/' + S.active.id, 'set', S.active); };
  if (now) go(); else activeT = setTimeout(go, 900);
}
function lastBw() {
  const w = doneWorkouts().find(x => num(x.bw));
  return w ? num(w.bw) : (num(S.settings.bodyweight) || null);
}
function startWorkout(planId, fromRemote) {
  if (fromRemote) { S.active = clone(S.workouts[fromRemote]); S.active.id = fromRemote; }
  else {
    const p = planId ? S.plans[planId] : null;
    S.active = {id: uid(), planId: planId || null, planName: p ? p.name : 'Freies Training', date: todayStr(), startedAt: new Date().toISOString(), status: 'active', note: '', bw: lastBw(),
      entries: p ? (p.slots || []).filter(sl => sl.type === 'warmup' || sl.exerciseId).map(slotEntry) : []};
    if (planId) putSettings({lastPlanId: planId});
  }
  S.drafts = {}; S.clar = null;
  saveActive(true); render(); window.scrollTo(0, 0);
  if (!S.active.entries.length) openPicker({title: 'Erste Übung', onPick: id => addEntry(id)});
}
function addEntry(exId, slotLabel) {
  S.active.entries.push({key: uid(), slotId: null, slotLabel: slotLabel || '', exerciseId: exId, target: 3, repRange: '', sets: []});
  saveActive(); render();
  const k = S.active.entries[S.active.entries.length - 1].key;
  setTimeout(() => { const c = document.getElementById('card-' + k); if (c) c.scrollIntoView({behavior: 'smooth', block: 'center'}); }, 50);
}
function findEntry(key) { return S.active && S.active.entries.find(e => e.key === key); }
function commitSet(key, kg, reps, opts) {
  const en = findEntry(key); if (!en) return false;
  en.sets.push({kg: kg || 0, reps});
  delete S.drafts[key];
  saveActive();
  const ol = document.getElementById('sets-' + key);
  if (ol) {
    ol.innerHTML = setsListHtml(en);
    $('#sn-' + key).textContent = en.sets.length + 1;
    const r = $('#reps-' + key); if (r) r.value = reps;
    const k = $('#kg-' + key); if (k && (!opts || !opts.keepKg)) k.value = (S.ex[en.exerciseId] && S.ex[en.exerciseId].kind === 'bw' && !kg) ? '' : kgStr(kg);
    const card = $('#card-' + key); if (card) card.classList.toggle('done', !!(en.target && en.sets.length >= en.target));
    const ws = $('#wkSets'); if (ws) ws.textContent = setsTxt(S.active.entries.reduce((n, e) => n + e.sets.length, 0));
  } else render();
  if (S.settings.restOn) startRest();
  return true;
}
function swapEntry(key, newId, typed) {
  const a = S.active; const i = a.entries.findIndex(e => e.key === key); if (i < 0) return;
  const en = a.entries[i]; if (en.exerciseId === newId) return;
  const before = clone(a.entries); const oldName = exName(en.exerciseId);
  if (en.sets.length) a.entries.splice(i + 1, 0, {key: uid(), slotId: en.slotId, slotLabel: en.slotLabel, exerciseId: newId, target: en.target, repRange: en.repRange, sets: [], swappedFrom: en.exerciseId});
  else { en.swappedFrom = en.swappedFrom && en.swappedFrom !== newId ? en.swappedFrom : (en.swappedFrom === newId ? null : en.exerciseId); en.exerciseId = newId; if (!en.swappedFrom) delete en.swappedFrom; delete S.drafts[key]; }
  saveActive(); render();
  toast(oldName + ' → ' + exName(newId), 'Rückgängig', () => { S.active.entries = before; saveActive(); render(); });
}

/* ----- Rest timer ----- */
let restEnd = 0, restI = null;
function startRest(extra) {
  restEnd = (extra ? Math.max(restEnd, Date.now()) : Date.now()) + (extra || (+S.settings.restSec || 120)) * 1000;
  restBuzzed = false;
  clearInterval(restI); restI = setInterval(restTick, 250); restTick();
}
let restBuzzed = false;
const WARM_KINDS = ['Fahrrad', 'Laufen', 'Stairmaster', 'Skiergometer', 'Rudern', 'Sonstiges'];
function warmTxt(x) { return (x.note || 'Warm-up') + (x.min ? ' · ' + x.min + ' min' : ''); }
function setsTxt(n) { return n + (n === 1 ? ' Satz' : ' Sätze'); }
function restTxt() {
  if (!restI) return '';
  const left = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000));
  return ' – ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
}
function restTick() {
  const left = Math.ceil((restEnd - Date.now()) / 1000);
  const el = $('#restInline');
  if (el) { el.textContent = restTxt(); el.classList.toggle('over', left <= 0); }
  if (left <= 0 && !restBuzzed) { restBuzzed = true; try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch (e) {} }
  if (left < -20 || !S.active) stopRest();
}
function stopRest() { clearInterval(restI); restI = null; const el = $('#restInline'); if (el) { el.textContent = ''; el.classList.remove('over'); } }
$('#restPlus').onclick = () => startRest(30);
$('#restStop').onclick = stopRest;

/* ---------- Command parser (quick input + chat, offline) ---------- */
const NUMW = {null: 0, eins: 1, ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12, zwölf: 12, dreizehn: 13, vierzehn: 14, fuenfzehn: 15, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19, zwanzig: 20, dreissig: 30, dreißig: 30, vierzig: 40, fuenfzig: 50, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90, hundert: 100};
function wordsToNums(s) { return s.replace(/[a-zäöüß]+/gi, w => (w.toLowerCase() in NUMW) ? String(NUMW[w.toLowerCase()]) : w).replace(/(\d+)\s*komma\s*(\d+)/gi, '$1.$2'); }
function parseSets(str, isBw, curKg) {
  let s = ' ' + wordsToNums(str.toLowerCase()) + ' ';
  s = s.replace(/satz\s*(?:nummer\s*)?\d+\s*[:.]?/g, ' ').replace(/(\d),(\d)/g, '$1.$2');
  s = s.replace(/kilogramm|kilo|kg/g, ' kg ').replace(/\bmal\b|×|\*/g, ' x ').replace(/(\d)\s*x/g, '$1 x ').replace(/x\s*(\d)/g, 'x $1');
  s = s.replace(/wiederholungen|wiederholung|wdh\.?|reps?\b/g, ' ');
  const tok = s.match(/\d+(?:\.\d+)?|\bx\b|\bkg\b/g) || [];
  const isNum = t => /^\d/.test(t);
  const marked = tok.some(t => !isNum(t));
  const nums = tok.filter(isNum).map(Number);
  const sets = [];
  if (!marked) {
    if (isBw) nums.forEach(r => sets.push({kg: 0, reps: r}));
    else if (nums.length === 1 || (nums.length % 2 === 1 && curKg > 0)) nums.forEach(r => sets.push({kg: curKg || 0, reps: r}));
    else for (let i = 0; i + 1 < nums.length; i += 2) sets.push({kg: nums[i], reps: nums[i + 1]});
  } else {
    let i = 0, lastKg = isBw ? 0 : (curKg || 0);
    while (i < tok.length) {
      if (!isNum(tok[i])) { i++; continue; }
      const a = +tok[i]; let j = i + 1, mk = false, mx = false;
      while (j < tok.length && !isNum(tok[j])) { if (tok[j] === 'kg') mk = true; else mx = true; j++; }
      if ((mk || mx) && j < tok.length) { sets.push({kg: a, reps: +tok[j]}); lastKg = a; i = j + 1; }
      else if (mk) { lastKg = a; i = j; }
      else { sets.push({kg: lastKg, reps: a}); i = j; }
    }
  }
  return sets.filter(x => x.reps > 0 && x.reps <= 100 && x.kg >= 0 && x.kg <= 600);
}
const FILL = /\b(heute|bitte|mal|ich|mache|machen|wir|nehme|nehmen|lieber|dann|jetzt|stattdessen|tauschen|ersetzen|wechseln|die|der|das|den|uebung|übung)\b/g;
const clean = s => s.replace(FILL, ' ').replace(/[,.;:!?→>-]+/g, ' ').replace(/\s+/g, ' ').trim();
function entryPool() { return S.active ? S.active.entries.filter(en => en.exerciseId).map(en => Object.assign({id: en.exerciseId, _key: en.key, _slot: en.slotLabel}, S.ex[en.exerciseId] || {name: '?'}, {aliases: ((S.ex[en.exerciseId] || {}).aliases || []).concat(en.slotLabel ? [en.slotLabel] : [])})) : []; }
function bestSplit(words) {
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const L = words.slice(0, i).join(' '), R = words.slice(i).join(' ');
    const lo = matchExercises(L, entryPool())[0], rn = matchExercises(R)[0];
    const sc = (lo ? lo.score : 0) + (rn ? rn.score : 0);
    if (!best || sc > best.sc) best = {sc, old: L, neu: R};
  }
  return best;
}
function parseCommand(raw) {
  const t = raw.trim(); if (!t) return null;
  const n = t.toLowerCase().replace(/\s+/g, ' ');
  let m;
  if ((m = n.match(/^(?:heute\s+)?(?:tausch\w*|ersetz\w*|wechsel\w*)\s+(.+?)\s+(?:gegen|durch|mit|zu|in)\s+(.+)$/))) return {type: 'swap', old: clean(m[1]), neu: clean(m[2])};
  if ((m = n.match(/^(.+?)\s+(?:statt|anstatt|anstelle von|anstelle)\s+(.+)$/)) && !/^(heute|ich|wir)$/.test(m[1].trim())) return {type: 'swap', old: clean(m[2]), neu: clean(m[1])};
  if ((m = n.match(/^(?:heute\s+)?(?:statt|anstatt|anstelle von|anstelle)\s+(.+)$/))) {
    const rest = m[1];
    const sep = rest.split(/\s*(?:,|->|→|\bmache ich\b|\bnehme ich\b|\blieber\b|\bdafür\b|\bheute\b)\s*/).filter(Boolean);
    if (sep.length >= 2) return {type: 'swap', old: clean(sep[0]), neu: clean(sep.slice(1).join(' '))};
    const words = clean(rest).split(' ');
    if (words.length >= 2) { const b = bestSplit(words); return {type: 'swap', old: b.old, neu: b.neu}; }
  }
  if (/\d/.test(wordsToNums(n))) {
    const w = wordsToNums(n);
    const idx = w.search(/\d/);
    let name = w.slice(0, idx).replace(/satz\s*(nummer\s*)?$/,'').replace(/[+:,-]+\s*$/, '').trim();
    name = clean(name);
    return {type: 'log', name, rest: w.slice(idx)};
  }
  return null;
}
// Executes a parsed command. Returns {ok, msg} or asks via clarify(); `ui` = 'quick' | 'chat'
function runCommand(cmd, raw, ui) {
  if (!S.active) return {ok: false, msg: 'Starte zuerst ein Training – dann kann ich tauschen und eintragen.'};
  if (cmd.type === 'swap') {
    const o = resolveExercise(cmd.old, entryPool());
    const target = o.status === 'ok' ? o.ex : null;
    if (!target) {
      if (!o.options.length) return {ok: false, msg: '„' + cmd.old + '“ steht heute nicht im Plan.'};
      askClarify(ui, 'Welche Übung soll ersetzt werden?', o.options.map(x => ({label: x.ex.name + (x.ex._slot ? ' · ' + x.ex._slot : ''), fn: () => runSwapWith(x.ex._key, cmd.neu, ui)})));
      return {ok: true, asked: true};
    }
    return runSwapWith(target._key, cmd.neu, ui);
  }
  if (cmd.type === 'log') {
    let en = null;
    if (cmd.name) {
      const r = resolveExercise(cmd.name, entryPool());
      if (r.status === 'ok') en = findEntry(r.ex._key);
      else {
        const g = resolveExercise(cmd.name);
        if (g.status === 'ok') { addEntry(g.ex.id); en = S.active.entries[S.active.entries.length - 1]; }
        else {
          const opts = (r.options.length ? r.options.map(x => ({label: x.ex.name, fn: () => { learnAlias(x.ex.id, cmd.name); logInto(x.ex._key, cmd.rest, ui); }})) : [])
            .concat(g.options.filter(x => !r.options.some(y => y.ex.id === x.ex.id)).slice(0, 3).map(x => ({label: x.ex.name, fn: () => { learnAlias(x.ex.id, cmd.name); addEntry(x.ex.id); logInto(S.active.entries[S.active.entries.length - 1].key, cmd.rest, ui); }})));
          opts.push({label: '+ „' + cmd.name + '“ neu anlegen', fn: () => openCreateExercise(cmd.name, id => { addEntry(id); logInto(S.active.entries[S.active.entries.length - 1].key, cmd.rest, ui); })});
          askClarify(ui, 'Welche Übung meinst du mit „' + cmd.name + '“?', opts);
          return {ok: true, asked: true};
        }
      }
    } else {
      const f = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-key]');
      const fe = f && findEntry(f.dataset.key);
      en = (fe && fe.exerciseId ? fe : null) || S.active.entries.find(e => e.exerciseId && (!e.target || e.sets.length < e.target)) || S.active.entries.filter(e => e.exerciseId).pop();
      if (!en) return {ok: false, msg: 'Keine Übung im Training.'};
    }
    return logInto(en.key, cmd.rest, ui);
  }
  return {ok: false};
}
function runSwapWith(key, neuName, ui) {
  const r = resolveExercise(neuName);
  const en = findEntry(key);
  if (r.status === 'ok') { swapEntry(key, r.ex.id); return {ok: true, msg: exName(en ? en.swappedFrom || '' : '') ? 'Getauscht: ' + exName(r.ex.id) : 'Getauscht: ' + exName(r.ex.id)}; }
  const opts = r.options.map(x => ({label: x.ex.name, fn: () => { learnAlias(x.ex.id, neuName); swapEntry(key, x.ex.id); say(ui, 'Getauscht: ' + x.ex.name + (squash(neuName) !== squash(x.ex.name) ? ' (merke mir „' + neuName + '“ als gleiche Übung)' : '')); }}));
  opts.push({label: '+ „' + neuName + '“ neu anlegen', fn: () => openCreateExercise(neuName, id => { swapEntry(key, id); say(ui, 'Neu angelegt und getauscht: ' + exName(id)); })});
  askClarify(ui, r.options.length ? 'Meinst du mit „' + neuName + '“ eine dieser Übungen?' : '„' + neuName + '“ kenne ich noch nicht.', opts);
  return {ok: true, asked: true};
}
function logInto(key, rest, ui) {
  const en = findEntry(key); if (!en) return {ok: false, msg: 'Übung nicht gefunden.'};
  const ex = S.ex[en.exerciseId];
  const prev = en.sets[en.sets.length - 1];
  const sets = parseSets(rest, ex && ex.kind === 'bw', prev ? prev.kg : num(($('#kg-' + key) || {}).value));
  if (!sets.length) { const m = 'Keine Sätze erkannt. Beispiel: „80x12 100x8“.'; say(ui, m); return {ok: false, msg: m}; }
  sets.forEach(s => commitSet(key, s.kg, s.reps, {keepKg: false}));
  const msg = exName(en.exerciseId) + ': ' + setsStr(sets, 8) + ' eingetragen';
  return {ok: true, msg};
}
function askClarify(ui, question, options) {
  const opts = options.slice(0, 5).concat([{label: 'Abbrechen', fn: () => {}, ghost: true}]);
  if (ui === 'chat') { pushMsg({role: 'a', text: question, opts: opts}); return; }
  S.clar = {q: question, opts}; render();
}
function clarHtml(c) { return '<div class="clarify" role="group" aria-label="Rückfrage"><p>' + h(c.q) + '</p><div class="chips">' + c.opts.map((o, i) => '<button type="button" class="chip' + (o.ghost ? '' : ' accent') + '" data-act="clar" data-i="' + i + '">' + h(o.label) + '</button>').join('') + '</div></div>'; }
function say(ui, msg) { if (ui === 'chat') pushMsg({role: 'a', text: msg}); else toast(msg); }

/* ---------- Pickers & exercise creation ---------- */
function openPicker({title, onPick, suggest, current, combos, onCombo}) {
  combos = (combos || []).filter(c => (c.ids || []).some(id => S.ex[id]));
  const recent = []; doneWorkouts().slice(0, 6).forEach(w => (w.entries || []).forEach(en => { if (!recent.includes(en.exerciseId) && S.ex[en.exerciseId]) recent.push(en.exerciseId); }));
  const sug = (suggest || []).filter(id => S.ex[id] && id !== current);
  const listHtml = q => {
    if (q) {
      const r = matchExercises(q).slice(0, 8);
      return r.map(x => optHtml(x.ex.id)).join('') + '<button class="opt" type="button" data-new="1"><b>+ „' + h(q) + '“ als neue Übung</b></button>';
    }
    let s = '';
    if (combos.length) s += '<div class="h-sec" style="margin-top:14px">Kombination</div>' + combos.map((c, i) => '<button class="opt" type="button" data-combo="' + i + '"><span class="grow"><b>' + h(c.label || c.ids.map(exName).join(' + ')) + '</b><br><small>' + h(c.ids.filter(id => S.ex[id]).map(exName).join(' + ')) + ' · je eigene Sätze</small></span></button>').join('');
    if (sug.length) s += '<div class="h-sec" style="margin-top:14px">Alternativen</div>' + sug.map(optHtml).join('');
    const rec = recent.filter(id => !sug.includes(id) && id !== current).slice(0, 6);
    if (rec.length) s += '<div class="h-sec" style="margin-top:14px">Zuletzt genutzt</div>' + rec.map(optHtml).join('');
    const shown = new Set([current, ...sug, ...rec]);
    const {std, more} = splitLibrary();
    const sStd = std.filter(e => !shown.has(e.id)), sMore = more.filter(e => !shown.has(e.id));
    if (sStd.length) s += '<div class="h-sec" style="margin-top:14px">Standardübungen · aus deinen Plänen</div>' + sStd.map(e => optHtml(e.id)).join('');
    if (sMore.length) s += '<div class="h-sec" style="margin-top:18px">Weitere Übungen</div>' + groupedHtml(sMore, e => optHtml(e.id));
    return s;
  };
  function optHtml(id) { const e = S.ex[id]; return '<button class="opt" type="button" data-id="' + h(id) + '"><span class="grow"><b>' + h(e.name) + '</b><br><small>' + h(e.group || '') + ((e.sec || []).length ? ' · ' + h(e.sec.join(', ')) : '') + (e.note ? ' · ' + h(e.note) : '') + '</small></span></button>'; }
  openSheet('<h2>' + h(title) + '</h2><input class="inp" id="pickQ" name="pickQ" placeholder="Suchen oder neu eingeben …" autocomplete="off" style="margin-top:10px" autofocus><div id="pickList">' + listHtml('') + '</div>', p => {
    const q = $('#pickQ', p), list = $('#pickList', p);
    q.addEventListener('input', () => { list.innerHTML = listHtml(q.value.trim()); });
    list.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.combo != null) { closeSheet(); if (onCombo) onCombo(combos[+b.dataset.combo]); return; }
      if (b.dataset.new) { const name = q.value.trim(); closeSheet(); openCreateExercise(name, id => onPick(id)); return; }
      const typed = q.value.trim();
      if (typed && squash(typed) !== squash(S.ex[b.dataset.id].name) && resolveExercise(typed).status !== 'ok') learnAlias(b.dataset.id, typed);
      closeSheet(); onPick(b.dataset.id);
    });
  });
}
function exFormHtml(e) {
  return '<div style="display:grid;gap:12px;margin-top:12px">' +
    '<label class="field">Name<input class="inp" id="exName" name="exName" value="' + h(e.name || '') + '" autofocus></label>' +
    '<label class="field">Hauptmuskel<select class="inp" id="exGroup" name="exGroup">' + GROUPS.map(g => '<option' + (g === e.group ? ' selected' : '') + '>' + h(g) + '</option>').join('') + '</select></label>' +
    '<div class="field">Nebenmuskeln <small class="muted">(zählen ½ Satz)</small><div class="warm-kinds" id="exSec" style="margin-top:6px">' + GROUPS.map(g => '<button type="button" class="wchip' + ((e.sec || []).includes(g) ? ' on' : '') + '" data-act="sec-toggle" data-g="' + h(g) + '" aria-pressed="' + (e.sec || []).includes(g) + '">' + h(g) + '</button>').join('') + '</div></div>' +
    '<label class="field">Art<select class="inp" id="exKind" name="exKind">' + Object.entries(KINDS).map(([k, l]) => '<option value="' + k + '"' + (k === (e.kind || 'w') ? ' selected' : '') + '>' + h(l) + '</option>').join('') + '</select></label>' +
    '<label class="field">Andere Namen / Schreibweisen (Komma-getrennt)<input class="inp" id="exAliases" name="exAliases" value="' + h((e.aliases || []).join(', ')) + '"></label>' +
    '<label class="field">Hinweis (z. B. Knie)<input class="inp" id="exNote" name="exNote" value="' + h(e.note || '') + '"></label></div>';
}
function readExForm(p) {
  const group = $('#exGroup', p).value;
  return {name: $('#exName', p).value.trim(), group, sec: $$('#exSec .wchip.on', p).map(b => b.dataset.g).filter(g => g !== group), kind: $('#exKind', p).value, aliases: $('#exAliases', p).value.split(',').map(s => s.trim()).filter(Boolean), note: $('#exNote', p).value.trim(), archived: false};
}
function slugId(name) { let b = norm(name).replace(/ /g, '-').slice(0, 40) || 'uebung'; let id = b, i = 2; while (S.ex[id]) id = b + '-' + i++; return id; }
function openCreateExercise(name, onCreated) {
  const guessGroup = (matchExercises(name)[0] || {}).ex;
  openSheet('<h2>Neue Übung</h2><p class="muted" style="margin:4px 0 0;font-size:13px">Ich prüfe vor dem Anlegen, ob es die Übung unter anderem Namen schon gibt.</p>' + exFormHtml({name, group: guessGroup ? guessGroup.group : 'Rücken'}) + '<div id="dupBox"></div><div class="row" style="margin-top:16px"><button class="btn ghost grow" type="button" data-close="1">Abbrechen</button><button class="btn primary grow" type="button" id="exSave">Anlegen</button></div>', p => {
    let confirmed = false;
    p.addEventListener('click', e => { if (e.target.dataset.close) closeSheet(); });
    $('#exSave', p).onclick = () => {
      const d = readExForm(p); if (!d.name) { $('#exName', p).focus(); return; }
      if (!confirmed) {
        const dup = matchExercises(d.name).filter(x => x.score >= 0.6).slice(0, 3);
        if (dup.length) {
          $('#dupBox', p).innerHTML = '<div class="clarify" style="margin-top:14px"><p>Ähnliche Übung gefunden – ist das dieselbe?</p><div class="chips">' + dup.map(x => '<button type="button" class="chip accent" data-same="' + h(x.ex.id) + '">Ja, = ' + h(x.ex.name) + '</button>').join('') + '<button type="button" class="chip" data-same="">Nein, neu anlegen</button></div></div>';
          $('#dupBox', p).onclick = ev => {
            const b = ev.target.closest('[data-same]'); if (!b) return;
            if (b.dataset.same) { learnAlias(b.dataset.same, d.name); closeSheet(); toast('Gespeichert: „' + d.name + '“ = ' + exName(b.dataset.same)); onCreated && onCreated(b.dataset.same); }
            else { confirmed = true; $('#exSave', p).click(); }
          };
          return;
        }
      }
      const id = slugId(d.name);
      putDoc('exercises', id, d); closeSheet(); toast('Übung angelegt: ' + d.name); onCreated && onCreated(id);
    };
  });
}
function openEditExercise(id) {
  const e = S.ex[id]; const used = historyFor(id).length;
  openSheet('<h2>' + h(e.name) + '</h2><p class="muted" style="margin:4px 0 0;font-size:13px">' + used + ' Einheiten mit Daten</p>' + exFormHtml(e) +
    '<div class="row" style="margin-top:16px;flex-wrap:wrap"><button class="btn ghost" type="button" id="exArch">' + (e.archived ? 'Wiederherstellen' : 'Archivieren') + '</button><button class="btn" type="button" id="exMerge">Zusammenführen …</button><span class="grow"></span><button class="btn primary" type="button" id="exSave">Speichern</button></div>', p => {
    $('#exSave', p).onclick = () => { const d = readExForm(p); if (!d.name) return; d.archived = !!e.archived; putDoc('exercises', id, d); closeSheet(); render(); };
    $('#exArch', p).onclick = () => { putDoc('exercises', id, Object.assign({}, e, {archived: !e.archived})); closeSheet(); toast(e.archived ? 'Wiederhergestellt' : 'Archiviert – Daten bleiben erhalten'); render(); };
    $('#exMerge', p).onclick = () => { closeSheet(); openPicker({title: 'Zusammenführen: ' + e.name + ' ist gleich …', current: id, onPick: tid => mergeExercise(id, tid)}); };
  });
}
function mergeExercise(fromId, toId) {
  if (fromId === toId) return;
  const from = S.ex[fromId], to = S.ex[toId];
  doneWorkouts().forEach(w => {
    let ch = false; const ww = clone(S.workouts[w.id]);
    (ww.entries || []).forEach(en => { if (en.exerciseId === fromId) { en.exerciseId = toId; ch = true; } if (en.swappedFrom === fromId) { en.swappedFrom = toId; ch = true; } });
    if (ch) { delete ww.report; putDoc('workouts', w.id, ww); }
  });
  plansSorted().forEach(pl => {
    let ch = false; const pp = clone(S.plans[pl.id]);
    (pp.slots || []).forEach(sl => { if (sl.exerciseId === fromId) { sl.exerciseId = toId; ch = true; } if ((sl.alts || []).includes(fromId)) { sl.alts = sl.alts.map(a => a === fromId ? toId : a).filter((a, i, arr) => a !== sl.exerciseId && arr.indexOf(a) === i); ch = true; } });
    if (ch) putDoc('plans', pl.id, pp);
  });
  putDoc('exercises', toId, Object.assign({}, to, {aliases: Array.from(new Set((to.aliases || []).concat(from.name, from.aliases || [])))}));
  putDoc('exercises', fromId, Object.assign({}, from, {archived: true, mergedInto: toId}));
  toast(from.name + ' → ' + to.name + ' zusammengeführt'); render();
}

/* ---------- Report ---------- */
function reportHtml(w, r) {
  let html = '<div class="muted" style="font-size:12.5px">' + h(dLong(tsOf(w))) + ' · ' + h(w.planName || '') + '</div>';
  html += '<div class="hero"><b class="' + dcls(r.perf) + '">' + (r.perf == null ? 'Basis' : fmtPct(r.perf)) + '</b><span>' + (r.perf == null ? 'Erste Messung – ab der nächsten Einheit siehst du deine Veränderung.' : 'Leistung vs. letzte Einheit (Ø geschätztes 1RM, ' + r.compared + ' Übungen)') + '</span></div>';
  html += '<div class="tiles"><div class="tile"><b>' + (r.dur || '–') + '</b><span>Minuten</span></div><div class="tile"><b>' + r.sets + '</b><span>Arbeitssätze</span></div><div class="tile"><b>' + fmt(r.tonnage / 1000, 2) + '</b><span>Tonnen bewegt</span></div></div>';
  html += '<ul class="rep-list">' + r.per.map(x => '<li><span class="grow"><b style="font-weight:500">' + h(exName(x.exId)) + '</b>' + (x.pr ? ' <span class="badge">PR</span>' : '') + '<br><small class="muted mono">Bester Satz ' + h(x.best ? fmt(+x.best.kg || 0) + '×' + x.best.reps : '–') + ' · Maxkraft ' + fmt(x.m, 0) + ' kg</small></span><span class="delta ' + dcls(x.d) + '">' + (x.d == null ? 'neu' : fmtPct(x.d)) + '</span></li>').join('') + '</ul>';
  return html;
}
function openReport(id) {
  const w = S.workouts[id]; if (!w) return;
  const r = computeReport(Object.assign({id}, w));
  openSheet('<h2>Report</h2>' + reportHtml(w, r) + (w.note ? '<div class="coach-out">' + h(w.note) + '</div>' : '') +
    '<div id="coachBox">' + (w.coach ? '<div class="h-sec" style="margin-top:18px">Coach</div><div class="coach-out">' + h(w.coach) + '</div>' : '') + '</div>' +
    '<div class="row" style="margin-top:16px;flex-wrap:wrap">' + (S.sample ? '<button class="btn" type="button" id="coachBtn">' + (w.coach ? 'Neu einschätzen' : 'Coach-Einschätzung') + '</button>' : '') + '<button class="btn ghost" type="button" id="repEdit">Bearbeiten</button><span class="grow"></span><button class="btn primary" type="button" data-close="1">Fertig</button></div>', p => {
    p.addEventListener('click', e => { if (e.target.dataset.close) closeSheet(); });
    const cb = $('#coachBtn', p); if (cb) cb.onclick = () => coachComment(id, r, $('#coachBox', p), cb);
    $('#repEdit', p).onclick = () => { closeSheet(); openEditWorkout(id); };
  });
}
function openEditWorkout(id) {
  const w = clone(S.workouts[id]);
  const draw = () => '<h2>Einheit bearbeiten</h2><p class="muted" style="font-size:13px;margin:4px 0 10px">' + h(dLong(tsOf(w))) + '</p>' + w.entries.map((en, ei) => '<div class="slot"><b>' + h(exName(en.exerciseId)) + '</b>' + en.sets.map((s, si) => '<div class="row" style="margin-top:8px"><span class="sn">' + (si + 1) + '</span><input class="inp mini" id="ew-' + ei + '-' + si + '-kg" name="ew-' + ei + '-' + si + '-kg" inputmode="decimal" value="' + h(s.kg) + '" aria-label="kg"><span class="times">×</span><input class="inp mini" id="ew-' + ei + '-' + si + '-r" name="ew-' + ei + '-' + si + '-r" inputmode="numeric" value="' + h(s.reps) + '" aria-label="Wiederholungen"><button class="btn sm ghost danger" type="button" data-del="' + ei + '-' + si + '">Löschen</button></div>').join('') + '</div>').join('') +
    '<div class="row" style="margin-top:16px;flex-wrap:wrap"><button class="btn ghost danger" type="button" id="wDel">Einheit löschen</button><span class="grow"></span><button class="btn primary" type="button" id="wSave">Speichern</button></div>';
  const readInputs = p => w.entries.forEach((en, ei) => en.sets.forEach((s, si) => { const k = num($('#ew-' + ei + '-' + si + '-kg', p).value), r = num($('#ew-' + ei + '-' + si + '-r', p).value); s.kg = k || 0; s.reps = r || s.reps; }));
  const mount = p => {
    p.onclick = e => {
      const d = e.target.closest('[data-del]');
      if (d) { readInputs(p); const [ei, si] = d.dataset.del.split('-').map(Number); w.entries[ei].sets.splice(si, 1); w.entries = w.entries.filter(en => en.sets.length); p.innerHTML = '<div class="sheet-grip"></div>' + draw(); return; }
      if (e.target.id === 'wSave') { readInputs(p); delete w.report; if (!w.entries.length) { delDoc('workouts', id); } else putDoc('workouts', id, w); closeSheet(); render(); toast('Gespeichert'); }
      if (e.target.id === 'wDel') {
        if (e.target.dataset.sure) { delDoc('workouts', id); closeSheet(); render(); toast('Einheit gelöscht'); }
        else { e.target.dataset.sure = '1'; e.target.textContent = 'Wirklich löschen?'; setTimeout(() => { if (e.target.isConnected) { delete e.target.dataset.sure; e.target.textContent = 'Einheit löschen'; } }, 3500); }
      }
    };
  };
  openSheet(draw(), mount);
}
function finishWorkout() {
  const a = S.active; if (!a) return;
  const n = a.entries.reduce((x, e) => x + e.sets.length, 0);
  openSheet('<h2>Training beenden?</h2><p class="sub">' + n + ' Sätze in ' + a.entries.filter(e => e.sets.length).length + ' Übungen. Nicht gemachte Übungen werden nicht gespeichert und verfälschen nichts.</p><div class="row" style="margin-top:16px;flex-wrap:wrap"><button class="btn ghost danger" type="button" id="fDiscard">' + (n ? 'Verwerfen' : 'Ohne Speichern beenden') + '</button><span class="grow"></span><button class="btn ghost" type="button" data-close="1">Weiter trainieren</button><button class="btn primary" type="button" id="fDone"' + (n ? '' : ' disabled') + '>Beenden &amp; Report</button></div>', p => {
    p.addEventListener('click', e => { if (e.target.dataset.close) closeSheet(); });
    $('#fDone', p).onclick = () => {
      clearTimeout(activeT);
      const w = clone(a); w.entries = w.entries.filter(e => e.sets.length).map(e => { const o = {slotId: e.slotId || null, slotLabel: e.slotLabel || '', exerciseId: e.exerciseId, sets: e.sets}; if (e.swappedFrom) o.swappedFrom = e.swappedFrom; return o; });
      w.status = 'done'; w.endedAt = new Date().toISOString();
      const bw = num(($('#wkBw') || {}).value); if (bw) w.bw = bw;
      const r = computeReport(w); w.report = {perf: r.perf, tonnage: r.tonnage, sets: r.sets, dur: r.dur, prs: r.prs, compared: r.compared};
      S.active = null; LS.del(K.active); S.drafts = {}; S.clar = null; stopRest();
      putDoc('workouts', w.id, w); closeSheet(); render(); openReport(w.id);
    };
    $('#fDiscard', p).onclick = e => {
      if (n && !e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'Wirklich verwerfen?'; return; }
      clearTimeout(activeT); const id = a.id; S.active = null; LS.del(K.active); stopRest();
      delDoc('workouts', id); closeSheet(); render();
    };
  });
}

/* ---------- Coach (Prompt kopieren) ---------- */
function profileTxt() {
  const st = S.settings, out = [];
  if ((st.goals || []).length) out.push('Ziele: ' + st.goals.join(', '));
  const lim = (st.limits || []).concat(st.limitsNote ? [st.limitsNote] : []);
  if (lim.length) out.push('Besonderheiten/Einschränkungen: ' + lim.join('; '));
  if (num(st.bodyweight)) out.push('Körpergewicht: ' + kgStr(num(lastBw() || st.bodyweight)) + ' kg');
  if (st.profile) out.push(st.profile);
  return out.join('\n') || 'Keine Profilangaben.';
}
async function coachComment(id, r, box, btn) {
  const w = S.workouts[id];
  const lines = r.per.map(x => '- ' + exName(x.exId) + ': ' + (lastFor(x.exId, tsOf(w)) ? 'vorher ' + setsStr(lastFor(x.exId, tsOf(w)).sets, 6) + ' → ' : '') + 'heute ' + setsStr((w.entries || []).filter(en => en.exerciseId === x.exId).flatMap(en => en.sets), 6) + (x.d != null ? ' (' + fmtPct(x.d) + ')' : ' (neu)') + (x.pr ? ' PR' : '')).join('\n');
  const prompt = 'Du bist ein Kraft- und Hypertrophie-Coach, der sich ausschließlich auf wissenschaftliche Evidenz stützt (Meta-Analysen und kontrollierte Studien, z. B. Schoenfeld, Helms, Nuckols/Stronger by Science, Israetel/RP). Keine Bro-Science, keine Meinungen ohne Beleg. Jede Empfehlung muss auf einem belegten Prinzip beruhen (z. B. progressive Überlastung/Double Progression, 0–3 RIR, 10–20 Sätze pro Muskel und Woche, Training in Dehnung). Nenne das Prinzip kurz in Klammern, z. B. „(Volumen-Dosis-Wirkung, Schoenfeld)“, und nenne Autoren nur, wenn du dir sicher bist, keine erfundenen Quellen. Ist die Datenlage dünn, sag das. Antworte auf Deutsch, knapp (max. 110 Wörter), ohne Floskeln.\n\nProfil:\n' + profileTxt() + '\n\nHeutige Einheit (' + (w.planName || '') + ', ' + (r.dur || '?') + ' min, ' + r.sets + ' Sätze, Leistung ' + fmtPct(r.perf) + '):\n' + lines + (w.note ? '\nNotiz: ' + w.note : '') +
    '\n\nGib: 1 Satz Gesamturteil, dann max. 3 Stichpunkte „Nächstes Mal:“ mit konkreten Gewichten/Wiederholungen (Double Progression). Einschränkungen aus dem Profil beachten.';
  openPromptSheet({
    title: 'Coach-Einschätzung', prompt,
    answerHint: 'Antwort von Claude hier einfügen, dann wird sie beim Training gespeichert.',
    onAnswer: text => { const ww = Object.assign({}, S.workouts[id], {coach: text}); putDoc('workouts', id, ww); setTimeout(() => openReport(id), 0); }
  });
}

/* Coach ohne Claude-Zugriff in der App: Prompt kopieren → in Claude einfügen → Antwort zurück */
function openPromptSheet({title, prompt, answerHint, onAnswer, answerRows}) {
  const html = '<h2>' + h(title) + '</h2>' +
    '<ol class="psteps">' +
    '<li><b>Prompt kopieren</b><span>Deine Daten und die Anweisung für den Coach (' + nf0.format(prompt.length) + ' Zeichen).</span><button class="btn primary" type="button" data-ps="copy" style="width:100%;margin-top:10px">Prompt kopieren</button></li>' +
    '<li><b>In Claude einfügen</b><span>Neuen Chat öffnen, einfügen, absenden.</span><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener" style="width:100%;margin-top:10px;text-decoration:none">Claude öffnen</a></li>' +
    (onAnswer ? '<li><b>Antwort übernehmen</b><span>' + h(answerHint || 'Antwort hier einfügen.') + '</span><textarea class="inp" id="psAnswer" rows="' + (answerRows || 5) + '" placeholder="Antwort einfügen …" style="margin-top:10px"></textarea><div class="row" style="margin-top:8px;gap:8px"><button class="btn" type="button" data-ps="paste" style="flex:1">Aus Zwischenablage</button><button class="btn primary" type="button" data-ps="save" style="flex:1">Übernehmen</button></div><div class="muted" id="psMsg" style="font-size:13px;margin-top:8px"></div></li>' : '') +
    '</ol><button class="btn ghost" type="button" data-close="1" style="width:100%;margin-top:6px">Schließen</button>';
  openSheet(html, panel => {
    panel.addEventListener('click', async e => {
      if (e.target.dataset && e.target.dataset.close) { closeSheet(); return; }
      const b = e.target.closest('[data-ps]'); if (!b) return;
      const msg = $('#psMsg', panel) || {};
      if (b.dataset.ps === 'copy') { if (await copyText(prompt)) { b.textContent = 'Kopiert ✓'; setTimeout(() => { if (b.isConnected) b.textContent = 'Prompt kopieren'; }, 2500); } }
      else if (b.dataset.ps === 'paste') {
        try { const t = await navigator.clipboard.readText(); $('#psAnswer', panel).value = t; msg.textContent = t ? '' : 'Zwischenablage ist leer.'; }
        catch (err) { msg.textContent = 'Einfügen nicht erlaubt – bitte lange ins Feld tippen und „Einfügen“ wählen.'; }
      } else if (b.dataset.ps === 'save') {
        const t = $('#psAnswer', panel).value.trim(); if (!t) { msg.textContent = 'Erst die Antwort einfügen.'; return; }
        try { if (onAnswer(t) !== false) closeSheet(); } catch (err) { msg.textContent = err && err.message ? err.message : 'Antwort passt nicht.'; }
      }
    });
  });
}
async function copyText(text, okMsg) {
  try { await navigator.clipboard.writeText(text); if (okMsg) toast(okMsg); return true; }
  catch (e) {
    try { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); if (ok) { if (okMsg) toast(okMsg); return true; } } catch (e2) {}
    toast('Kopieren nicht möglich'); return false;
  }
}

/* ---------- Chat ---------- */
function pushMsg(m) { S.chat.push(m); S.chat = S.chat.slice(-40); LS.set(K.chat, S.chat.map(x => ({role: x.role, text: x.text}))); renderChat(true); }
function renderChat(scroll) {
  const box = $('#msgs'); if (!box) return;
  let html = '';
  if (!S.chat.length) html = '<div class="msg a">Ich bin dein Coach. Sag mir z. B.:\n• „Heute statt Latzug Langhantelrudern“\n• „Latzug 80x12 100x8 100x7“\n• „Wie lief mein letztes Training?“' + (S.sample ? '' : '\n\n(Fragen beantworten kann ich hier nur mit freigegebenem Claude-Zugriff – Tauschen und Eintragen klappt immer.)') + '</div>';
  html += S.chat.map((m, i) => '<div class="msg ' + (m.role === 'u' ? 'u' : m.role === 'sys' ? 'sys' : 'a') + '" id="m' + i + '">' + h(m.text) + (m.opts ? '<div class="chips">' + m.opts.map((o, j) => '<button type="button" class="chip' + (o.ghost ? '' : ' accent') + '" data-mi="' + i + '" data-oi="' + j + '"' + (m.used ? ' disabled' : '') + '>' + h(o.label) + '</button>').join('') + '</div>' : '') + '</div>').join('');
  box.innerHTML = html;
  if (scroll !== false) box.scrollTop = box.scrollHeight;
  $('#chatSub').textContent = S.sample ? (S.active ? 'Training läuft · ' + (S.active.planName || '') : 'Tauschen, eintragen, fragen') : 'Offline-Modus: tauschen & eintragen';
}
$('#msgs').addEventListener('click', e => {
  const b = e.target.closest('[data-mi]'); if (!b) return;
  const m = S.chat[+b.dataset.mi]; if (!m || m.used || !m.opts) return;
  m.used = true; const o = m.opts[+b.dataset.oi];
  if (!o.ghost) pushMsg({role: 'u', text: o.label}); else renderChat(false);
  o.fn();
});
function toggleChat(open) {
  const c = $('#chat'); c.classList.toggle('open', open);
  if (open) { renderChat(); setTimeout(() => $('#chatInput').focus(), 250); }
}
$('#chatClose').onclick = () => { toggleChat(false); S.ui.tab = S.ui.tab === 'coach' ? 'train' : S.ui.tab; render(); };
$('#chatClear').onclick = () => { S.chat = []; LS.set(K.chat, []); renderChat(); };
let chatCtl = null;
$('#chatForm').addEventListener('submit', e => {
  e.preventDefault();
  const inp = $('#chatInput'); const text = inp.value.trim(); if (!text) return;
  inp.value = ''; $('#chatPartial').textContent = '';
  pushMsg({role: 'u', text});
  handleChat(text);
});
async function handleChat(text) {
  // 1) fast local path (works offline, no cost)
  const cmd = parseCommand(text);
  if (cmd && S.active) {
    const res = runCommand(cmd, text, 'chat');
    if (res.ok) { if (res.msg) pushMsg({role: 'a', text: res.msg}); return; }
  }
  if (cmd && !S.active) { pushMsg({role: 'a', text: 'Starte zuerst ein Training, dann trage ich ein oder tausche.'}); return; }
  // 2) Frage an Claude: Prompt mit Daten kopieren
  const prompt = coachSystem() + '\n\n# Frage\n' + text;
  pushMsg({role: 'a', text: 'Diese Frage beantwortet Claude: Prompt kopieren und in der Claude-App einfügen.', opts: [{label: 'Prompt öffnen', fn: () => openPromptSheet({title: 'Frage an den Coach', prompt})}]});
}
function coachSystem() {
  const lib = exList().filter(e => !e.archived).map(e => e.id + ' | ' + e.name + ' | ' + (e.group || '') + ((e.aliases || []).length ? ' | auch: ' + e.aliases.join(', ') : '')).join('\n');
  const act = S.active ? S.active.entries.filter(en => en.exerciseId).map(en => '- [' + en.key + '] ' + (en.slotLabel || 'frei') + ': ' + exName(en.exerciseId) + ' (' + en.exerciseId + ')' + (en.sets.length ? ' → ' + setsStr(en.sets, 8) : ' → noch keine Sätze')).join('\n') : 'Kein Training aktiv.';
  const recent = doneWorkouts().slice(0, 4).map(w => '- ' + dMed(tsOf(w)) + ' ' + (w.planName || '') + ': ' + (w.entries || []).map(en => exName(en.exerciseId) + ' ' + setsStr(en.sets, 4)).join('; ')).join('\n');
  const plans = plansSorted().map(p => '- ' + p.name + ' (' + p.id + '): ' + (p.slots || []).map(s => s.label + '=' + exName(s.exerciseId)).join(', ')).join('\n');
  return '# Rolle\nDu bist der persönliche, evidenzbasierte Trainer in einer Gym-Tracker-App. Antworte auf Deutsch, sehr knapp (1–3 Sätze), der Nutzer steht im Gym.\n\n# Profil\n' + profileTxt() +
    '\n\n# Regeln\n- Übungsnamen IMMER über die Bibliothek zuordnen (Tippfehler/Varianten wie „Lastzug“ = Latzug). Wenn ein Tool „unklar“ meldet oder du unsicher bist: NICHT raten, sondern kurz nachfragen und Kandidaten nennen.\n- Eine neue Übung nur nach ausdrücklicher Zustimmung anlegen. Nach bestätigter Zuordnung einer neuen Schreibweise: add_alias aufrufen.\n- Tauschen gilt nur für heute; Plan nur dauerhaft ändern, wenn der Nutzer „dauerhaft/ab jetzt/im Plan“ sagt.\n- Einschränkungen aus dem Profil (z. B. Gelenke) beachten.\n- Nie Daten löschen.' +
    '\n\n# Bibliothek (id | Name | Gruppe | Aliase)\n' + lib + '\n\n# Laufendes Training' + (S.active ? ' (' + (S.active.planName || '') + ')' : '') + '\n' + act + '\n\n# Pläne\n' + (plans || '-') + '\n\n# Letzte Einheiten\n' + (recent || '-');
}
function exByAny(q) { if (!q) return {status: 'none', options: []}; if (S.ex[q]) return {status: 'ok', ex: Object.assign({id: q}, S.ex[q])}; return resolveExercise(q); }
function cand(r) { return {status: 'unklar', kandidaten: r.options.map(x => ({id: x.ex.id, name: x.ex.name, aehnlichkeit: Math.round(x.score * 100) + '%'}))}; }
function chatTools() {
  return [
    {name: 'swap_exercise', description: 'Tauscht im laufenden Training eine Übung. old = aktuelle Übung, Slot-Name oder Entry-Key [..]; new = neue Übung (Name oder id). Gibt bei Unklarheit Kandidaten zurück.',
      inputSchema: {type: 'object', properties: {old: {type: 'string'}, new: {type: 'string'}}, required: ['old', 'new']},
      execute: (i) => {
        if (!S.active) throw new Error('Kein Training aktiv');
        let en = findEntry(String(i.old).replace(/[\[\]]/g, ''));
        if (!en) { const o = S.ex[i.old] ? {status: 'ok', ex: entryPool().find(x => x.id === i.old)} : resolveExercise(i.old, entryPool()); if (o.status !== 'ok' || !o.ex) return cand(o); en = findEntry(o.ex._key); }
        const n = exByAny(i.new); if (n.status !== 'ok') return cand(n);
        swapEntry(en.key, n.ex.id); return {ok: true, getauscht: exName(en.swappedFrom || en.exerciseId) + ' → ' + n.ex.name};
      }},
    {name: 'log_sets', description: 'Trägt Sätze für eine Übung im laufenden Training ein (wird ggf. hinzugefügt). Für Körpergewicht-Übungen kg = Zusatzgewicht (0).',
      inputSchema: {type: 'object', properties: {exercise: {type: 'string'}, sets: {type: 'array', items: {type: 'object', properties: {kg: {type: 'number'}, reps: {type: 'integer'}}, required: ['reps']}}}, required: ['exercise', 'sets']},
      execute: (i) => {
        if (!S.active) throw new Error('Kein Training aktiv');
        const r = exByAny(i.exercise); if (r.status !== 'ok') return cand(r);
        let en = S.active.entries.find(e => e.exerciseId === r.ex.id);
        if (!en) { addEntry(r.ex.id); en = S.active.entries[S.active.entries.length - 1]; }
        (i.sets || []).forEach(s => { const reps = Math.round(+s.reps); if (reps > 0) commitSet(en.key, +s.kg || 0, reps); });
        return {ok: true, uebung: exName(en.exerciseId), saetze: en.sets.length};
      }},
    {name: 'add_alias', description: 'Speichert eine andere Schreibweise/Benennung für eine bestehende Übung – nur nachdem der Nutzer die Zuordnung bestätigt hat.',
      inputSchema: {type: 'object', properties: {exercise_id: {type: 'string'}, alias: {type: 'string'}}, required: ['exercise_id', 'alias']},
      execute: (i) => { if (!S.ex[i.exercise_id]) throw new Error('Unbekannte id'); learnAlias(i.exercise_id, i.alias); return {ok: true}; }},
    {name: 'create_exercise', description: 'Legt eine neue Übung an. Nur nach ausdrücklicher Zustimmung, und nur wenn keine bestehende passt.',
      inputSchema: {type: 'object', properties: {name: {type: 'string'}, group: {type: 'string', enum: GROUPS}, kind: {type: 'string', enum: ['w', 'bw']}, aliases: {type: 'array', items: {type: 'string'}}}, required: ['name', 'group']},
      execute: (i) => { const dup = matchExercises(i.name).filter(x => x.score >= 0.84); if (dup.length) return {status: 'existiert_evtl', kandidaten: dup.slice(0, 3).map(x => ({id: x.ex.id, name: x.ex.name}))}; const id = slugId(i.name); putDoc('exercises', id, {name: i.name, group: GROUPS.includes(i.group) ? i.group : 'Rücken', kind: i.kind === 'bw' ? 'bw' : 'w', aliases: i.aliases || [], note: '', archived: false}); return {ok: true, id}; }},
    {name: 'set_plan_exercise', description: 'Ändert DAUERHAFT die Standardübung eines Slots in einem Plan (nur auf ausdrücklichen Wunsch). Die alte Übung wird Alternative.',
      inputSchema: {type: 'object', properties: {plan_id: {type: 'string'}, slot_label: {type: 'string'}, exercise: {type: 'string'}}, required: ['plan_id', 'slot_label', 'exercise']},
      execute: (i) => {
        const p = S.plans[i.plan_id]; if (!p) throw new Error('Plan nicht gefunden');
        const pp = clone(p); const sl = (pp.slots || []).find(s => squash(s.label) === squash(i.slot_label)) || (pp.slots || []).map(s => ({s, sc: simStr(squash(i.slot_label), squash(s.label))})).sort((a, b) => b.sc - a.sc).filter(x => x.sc > 0.6).map(x => x.s)[0];
        if (!sl) return {status: 'slot_unklar', slots: pp.slots.map(s => s.label)};
        const r = exByAny(i.exercise); if (r.status !== 'ok') return cand(r);
        sl.alts = Array.from(new Set([sl.exerciseId].concat(sl.alts || []))).filter(a => a !== r.ex.id); sl.exerciseId = r.ex.id;
        putDoc('plans', i.plan_id, pp); return {ok: true};
      }},
    {name: 'get_history', description: 'Verlauf einer Übung (Datum, Sätze, e1RM), neueste zuerst.',
      inputSchema: {type: 'object', properties: {exercise: {type: 'string'}, limit: {type: 'integer'}}, required: ['exercise']},
      execute: (i) => { const r = exByAny(i.exercise); if (r.status !== 'ok') return cand(r); return historyFor(r.ex.id).reverse().slice(0, Math.min(12, +i.limit || 6)).map(x => ({datum: x.ts.slice(0, 10), saetze: setsStr(x.sets, 8), e1rm: Math.round(x.metric)})); }}
  ];
}

/* ---------- Dictation ---------- */
let micTarget = null, micAuto = false;
function setupMics() {
  $$('.mic').forEach(b => { b.hidden = !S.dict; if (!b.innerHTML) b.innerHTML = ICON.mic; b.classList.toggle('on', !!(S.dict && S.dict.active() && micTarget === b.dataset.mic)); });
}
document.addEventListener('click', e => {
  const b = e.target.closest('.mic'); if (!b || !S.dict) return;
  if (S.dict.active()) { S.dict.stop(); return; }
  micTarget = b.dataset.mic; micAuto = true;
  S.dict.start().catch(err => {
    const c = err && err.code;
    if (c === 'not_granted' || c === 'unavailable') { S.dict = null; setupMics(); toast('Diktat nicht verfügbar – nutze das Mikro deiner Tastatur.'); }
    else if (c !== 'stopped' && c !== 'dismissed') toast('Diktat gerade nicht möglich.');
  });
});
function initDictation(d) {
  S.dict = d; setupMics();
  d.onPartial(({text}) => { const p = micTarget === 'chatInput' ? $('#chatPartial') : $('#quickPartial'); if (p) p.textContent = text; });
  d.onFinal(({text}) => { const inp = document.getElementById(micTarget); if (!inp) return; inp.value = (inp.value ? inp.value + text : text.replace(/^\s+/, '')); });
  d.onState(({state, reason}) => {
    setupMics();
    if (state === 'idle') {
      $$('.partial').forEach(p => { p.textContent = ''; });
      if (reason === 'unavailable' || reason === 'not_granted') { S.dict = null; setupMics(); }
      const inp = document.getElementById(micTarget);
      if (micAuto && inp && inp.value.trim() && (reason === 'stopped' || reason === 'viewer_stopped')) { const f = inp.closest('form'); if (f) f.requestSubmit(); }
      micAuto = false;
    }
  });
}

/* ---------- Progress view ---------- */
function renderProgress() {
  const v = $('#view-progress');
  const ws = doneWorkouts();
  const rs = S.settings.resetAt;
  const resetCard = '<div class="h-sec" style="margin-top:28px">Daten</div><div class="card pad"><b style="font-weight:600">Fortschritt zurücksetzen</b><div class="muted" style="font-size:13px;margin-top:4px;line-height:1.45">' + (rs ? 'Zurückgesetzt am ' + h(new Date(rs).toLocaleString('de-DE', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'})) + '. Ältere Einheiten werden ignoriert, aber nicht gelöscht.' : 'Z. B. nach Testdaten: Ab dann zählen nur noch neue Einheiten. Nichts wird gelöscht.') + '</div><div class="row data-acts">' + (rs ? '<button class="btn sm ghost" type="button" data-act="progress-unreset">Rückgängig</button>' : '') + '<button class="btn sm danger" type="button" data-act="progress-reset">Zurücksetzen</button></div>' + (S.downloads ? '<button class="btn save-local" type="button" data-act="local-save">Lokal speichern</button><div id="saveMsg" class="muted" style="font-size:13px;margin-top:8px;text-align:center"></div>' : '') + '</div>';
  if (!ws.length) { v.innerHTML = '<div class="h-date serif">Fortschritt</div><div class="card empty" style="margin-top:16px"><b>Noch keine Daten</b>' + (rs ? 'Seit dem Zurücksetzen noch keine Einheit. ' : '') + 'Nach deinen ersten Einheiten siehst du hier Kraftverlauf, Volumen pro Muskelgruppe und Stagnationen.</div>' + (rs || Object.keys(S.workouts).length ? resetCard : ''); return; }
  const now = Date.now(), d28 = now - 28 * 864e5;
  const last4 = ws.filter(w => new Date(tsOf(w)) >= d28);
  // Leistung ggü. Start: je Übung Ø Maxkraft der ersten 3 Einheiten (Basis) vs. Ø der letzten bis zu 3 Einheiten, dann Ø über alle Übungen
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const exStats = Object.keys(S.ex).map(id => {
    const hst = historyFor(id); if (!hst.length) return null;
    const k = Math.min(3, hst.length - 1), cur = hst[hst.length - 1].metric;
    const base = k > 0 ? mean(hst.slice(0, k).map(x => x.metric)) : null;
    const now3 = k > 0 ? mean(hst.slice(Math.max(k, hst.length - 3)).map(x => x.metric)) : null;
    const prev = hst.length > 1 ? hst[hst.length - 2].metric : null;
    return {id, n: hst.length, cur, pr: Math.max(...hst.map(x => x.metric)), trend: prev ? cur / prev - 1 : null, vsStart: base ? now3 / base - 1 : null};
  }).filter(Boolean);
  const startDs = exStats.map(x => x.vsStart).filter(x => x != null && isFinite(x));
  const vsStart = startDs.length ? mean(startDs) : null;
  // Kraft 30D: je Übung bestes eMax im letzten abgeschlossenen Kalendermonat vs. bestes eMax im Monat davor, dann Ø über alle Übungen mit Daten in beiden Monaten
  const nowD = new Date(), mA = new Date(nowD.getFullYear(), nowD.getMonth() - 2, 1), mB = new Date(nowD.getFullYear(), nowD.getMonth() - 1, 1), mC = new Date(nowD.getFullYear(), nowD.getMonth(), 1);
  const monDs = [];
  Object.keys(S.ex).forEach(id => {
    let a = 0, b = 0;
    historyFor(id).forEach(x => { const t = new Date(x.ts); if (t >= mA && t < mB) a = Math.max(a, x.metric); else if (t >= mB && t < mC) b = Math.max(b, x.metric); });
    if (a > 0 && b > 0) monDs.push(b / a - 1);
  });
  const k30 = monDs.length ? mean(monDs) : null;
  const monName = d => d.toLocaleDateString('de-DE', {month: 'short'}).replace('.', '');
  const k30Lbl = monName(mB) + ' vs. ' + monName(mA);
  const exWithData = exStats.map(x => ({id: x.id, n: x.n})).sort((a, b) => b.n - a.n || exName(a.id).localeCompare(exName(b.id), 'de'));
  if (!S.ui.progEx || !exWithData.find(x => x.id === S.ui.progEx)) S.ui.progEx = exWithData[0] && exWithData[0].id;
  let html = '<div class="h-date serif">Fortschritt</div><div class="sub">' + ws.length + ' Einheiten seit ' + h(dMed(tsOf(ws[ws.length - 1]))) + '</div>';
  html += '<div class="tiles" style="margin-top:16px"><div class="tile"><b>' + last4.length + '</b><span>Einheiten<br>4 Wochen</span></div><div class="tile" title="Bestes eMax je Übung im ' + h(k30Lbl) + ' (abgeschlossene Monate), Ø über ' + monDs.length + ' Übungen"><b class="' + dcls(k30) + '" style="white-space:nowrap">' + (k30 == null ? '–' : fmtPct(k30).replace(/\s/g, '')) + '</b><span>Kraft<br>' + h(k30Lbl) + '</span></div><div class="tile"><b>' + fmt(last4.reduce((a, w) => a + ((w.report || computeReport(w)).tonnage || 0), 0) / 1000, 1) + '</b><span>Tonnen<br>4 Wochen</span></div></div>';
  // exercise chart (wird nach „Sätze pro Woche“ eingefügt)
  let chartHtml = '<div class="card pad" style="margin-top:12px"><div><div class="h-sec" style="margin:0">Kraftverlauf</div><div class="muted" style="font-size:12.5px">Maxkraft = geschätztes Maximalgewicht für 1 Wiederholung, berechnet aus Gewicht × Wdh. des besten Satzes</div></div><div class="seg prog-seg" role="group" aria-label="Darstellung" style="margin-top:12px"><button type="button" data-act="pview" data-v="chart" aria-pressed="' + (S.ui.progView !== 'table') + '">Diagramm</button><button type="button" data-act="pview" data-v="table" aria-pressed="' + (S.ui.progView === 'table') + '">Tabelle</button></div>';
  chartHtml += '<select class="inp" id="progEx" name="progEx" style="margin-top:10px;width:100%;max-width:100%" aria-label="Übung wählen">' + exWithData.map(x => '<option value="' + h(x.id) + '"' + (x.id === S.ui.progEx ? ' selected' : '') + '>' + h(exName(x.id)) + ' (' + x.n + ')</option>').join('') + '</select>';
  chartHtml += '<div id="progChart" class="chart-wrap"></div></div>';
  // muscle groups
  const perGroup = {}; GROUPS.forEach(g => perGroup[g] = 0);
  last4.forEach(w => (w.entries || []).forEach(en => { const ex = S.ex[en.exerciseId] || {}, n = (en.sets || []).length; if (ex.group && perGroup[ex.group] != null) perGroup[ex.group] += n; (ex.sec || []).forEach(g => { if (g !== ex.group && perGroup[g] != null) perGroup[g] += n / 2; }); }));
  const weeks = Math.max(1, Math.min(4, (now - Math.min(...last4.map(w => +new Date(tsOf(w))), now)) / (7 * 864e5) + 0.5)) || 1;
  const gRows = GROUPS.map(g => ({g, v: perGroup[g] / (last4.length ? Math.max(1, Math.round(weeks)) : 1)})).filter(x => x.v > 0 || ['Brust', 'Rücken', 'Schultern', 'Bizeps', 'Trizeps', 'Quadrizeps', 'Beinbeuger', 'Gesäß'].includes(x.g));
  const maxV = Math.max(22, ...gRows.map(x => x.v));
  html += '<div class="card pad" style="margin-top:8px"><div class="h-sec" style="margin:0">Sätze pro Woche · Muskelgruppe</div><div class="muted" style="font-size:12.5px;margin-bottom:12px">Ø der letzten 4 Wochen · Hauptmuskel 1 Satz, Nebenmuskel ½ · gestrichelt: 10–20 Sätze (Hypertrophie-Richtwert)</div><div class="bars">' +
    gRows.map(x => '<div class="bar" title="' + h(x.g) + ': ' + fmt(x.v) + ' Sätze/Woche"><span>' + h(x.g) + '</span><div class="track"><div class="band" style="left:' + (10 / maxV * 100) + '%;width:' + (10 / maxV * 100) + '%"></div><div class="fill" style="width:' + Math.max(x.v ? 1.5 : 0, x.v / maxV * 100) + '%"></div></div><span class="val">' + fmt(x.v) + '</span></div>').join('') + '</div></div>';
  // exercises
  if (exStats.length) {
    const rows = exStats.slice().sort((a, b) => b.n - a.n || exName(a.id).localeCompare(exName(b.id), 'de'));
    html += '<div class="card pad" style="margin-top:12px"><div class="h-sec" style="margin:0">Übungen</div><div class="muted" style="font-size:12.5px;margin-bottom:6px">eMax = geschätztes Maximalgewicht (kg) der letzten Einheit · Trend = eMax letzte Einheit ggü. der Einheit davor, in %</div><table class="tbl ex-tbl"><colgroup><col><col style="width:52px"><col style="width:62px"></colgroup><thead><tr><th>Übung</th><th class="r">eMax</th><th class="r">Trend</th></tr></thead><tbody>' +
      rows.map(x => '<tr><td title="' + h(exName(x.id)) + '">' + h(exName(x.id)) + '</td><td class="r">' + fmt(x.cur, 0) + '</td><td class="r"><span class="delta ' + dcls(x.trend) + '">' + (x.trend == null ? '–' : fmtPct(x.trend)) + '</span></td></tr>').join('') + '</tbody></table></div>';
  }
  // stagnation
  const st = stagnation();
  html += '<div class="card pad" style="margin-top:12px"><div class="h-sec" style="margin:0 0 4px">Stagnation</div>' + (st.length ? st.map(x => '<div class="stag">' + ICON.warn + '<div class="grow"><b>' + h(exName(x.id)) + '</b> <span class="badge warn">' + x.n + ' Einheiten ohne Bestwert</span><div class="muted" style="font-size:13px;margin-top:4px">Bestwert Maxkraft ' + fmt(x.best, 0) + ' kg · zuletzt ' + h(S.ex[x.id] && S.ex[x.id].kind === 'bw' ? x.last.sets.slice(0, 4).map(s => (+s.kg ? '+' + fmt(+s.kg) : 'KG') + '×' + s.reps).join(' · ') : setsStr(x.last.sets, 4)) + '. Optionen: Wiederholungsbereich wechseln, Satzzahl anpassen oder Variante tauschen.</div></div></div>').join('') : '<div class="row muted" style="padding:10px 0"><span class="badge good">OK</span> Keine Übung stagniert (≥ 3 Einheiten ohne Bestwert).</div>') + '</div>';
  // bodyweight
  const bwPts = ws.filter(w => num(w.bw) > 0).slice().reverse().map(w => ({t: +new Date(tsOf(w)), y: num(w.bw), label: dMed(tsOf(w)), sub: w.planName || ''}));
  html += '<div class="card pad" style="margin-top:12px"><div class="h-sec" style="margin:0">Körpergewicht</div>';
  if (!bwPts.length) html += '<div class="muted" style="font-size:13px;margin-top:6px">Noch keine Werte. Trag dein Gewicht im Training unten ins Feld „Körpergewicht heute“ ein.</div></div>';
  else {
    const cur = bwPts[bwPts.length - 1].y, ago = t => { const c = now - t * 864e5; const p = bwPts.filter(x => x.t <= c); return p.length ? p[p.length - 1].y : null; };
    const d4 = ago(28), d12 = ago(84), dd = (a, b) => b == null ? '–' : (a - b >= 0 ? '+' : '−') + fmt(Math.abs(a - b), 1) + ' kg';
    html += '<div class="muted" style="font-size:12.5px">Aus den Trainingseinheiten · ' + bwPts.length + ' Messungen</div><div class="tiles" style="margin-top:12px"><div class="tile"><b>' + fmt(cur, 1) + '</b><span>kg aktuell</span></div><div class="tile"><b>' + dd(cur, d4) + '</b><span>ggü. vor 4 Wo.</span></div><div class="tile"><b>' + dd(cur, d12 != null ? d12 : bwPts[0].y) + '</b><span>' + (d12 != null ? 'ggü. vor 12 Wo.' : 'seit Start') + '</span></div></div><div id="bwChart" class="chart-wrap"></div></div>';
  }
  html += chartHtml;
  // notes & mood
  const noted = ws.filter(w => (w.note || '').trim());
  const na = S.settings.noteAnalysis;
  html += '<div class="card pad" style="margin-top:12px"><div class="row between" style="gap:10px;flex-wrap:wrap"><div><div class="h-sec" style="margin:0">Notizen &amp; Befinden</div><div class="muted" style="font-size:12.5px">' + noted.length + ' Einheiten mit Notiz</div></div>' + (S.sample && noted.length ? '<button class="btn sm" type="button" data-act="note-analysis">' + (na ? 'Neu analysieren' : 'Analyse erstellen') + '</button>' : '') + '</div>';
  html += '<div id="noteAnalysis">' + (na && na.text ? '<div class="coach-out analysis">' + h(na.text) + '</div><div class="muted" style="font-size:12px;margin-top:6px">Stand ' + h(dMed(na.at)) + ' · ' + na.n + ' Notizen ausgewertet</div>' : '') + '</div>';
  if (!noted.length) html += '<div class="muted" style="font-size:13px;margin-top:8px">Schreib im Training ins Notizfeld, wie du dich fühlst (z. B. „müde“, „fokussiert“, „schlecht geschlafen“). Ab ein paar Einträgen kann der Coach Muster mit deiner Leistung abgleichen.</div>';
  else html += '<div class="notes-list">' + noted.slice(0, S.ui.allNotes ? 999 : 6).map(w => { const r = w.report || computeReport(w); return '<div class="note-row"><span class="nd">' + h(dMed(tsOf(w))) + '</span><span class="nt">' + h(w.note) + '</span><span class="delta ' + dcls(r.perf) + '">' + fmtPct(r.perf) + '</span></div>'; }).join('') + '</div>' + (noted.length > 6 && !S.ui.allNotes ? '<button class="btn ghost sm" type="button" data-act="all-notes">Alle ' + noted.length + ' Notizen</button>' : '');
  if (!S.sample && noted.length) html += '<div class="muted" style="font-size:12px;margin-top:8px">Die Analyse braucht den Claude-Zugriff (Coach). Alternativ im Claude-Code-Chat „Analyse“ schreiben.</div>';
  html += '</div>';
  html += resetCard;
  v.innerHTML = html;
  drawProgChart();
  drawBwChart(bwPts);
}
function drawBwChart(pts) {
  const box = $('#bwChart'); if (!box) return;
  lineChart(box, pts, {aria: 'Verlauf Körpergewicht', note: '', noPr: true, minSpan: 2});
}
async function noteAnalysis(btn) {
  if (!S.sample) return;
  const ws = doneWorkouts(), cut = Date.now() - 183 * 864e5;
  const rows = ws.filter(w => new Date(tsOf(w)) >= cut).slice().reverse();
  const noted = rows.filter(w => (w.note || '').trim());
  if (!noted.length) return;
  const lines = rows.map(w => { const r = w.report || computeReport(w); return '- ' + dMed(tsOf(w)) + ' · ' + (w.planName || '') + ' · Leistung ' + fmtPct(r.perf) + ' · ' + r.sets + ' Sätze · ' + (r.dur || '?') + ' min' + (num(w.bw) ? ' · ' + fmt(num(w.bw), 1) + ' kg KG' : '') + ((w.note || '').trim() ? ' · Notiz: „' + w.note.trim() + '“' : ''); }).join('\n');
  const st = stagnation().map(x => exName(x.id) + ' (' + x.n + ' Einh. ohne Bestwert)').join(', ') || 'keine';
  const prompt = 'Du bist ein evidenzbasierter Kraft- und Hypertrophie-Coach. Antworte auf Deutsch, knapp, konkret, ohne Floskeln, max. 80 Wörter. Keine Einleitung, kein Fazit. Je Punkt 1 Satz, Zahlen statt Adjektive.\n\nProfil:\n' + profileTxt() + '\n\nTrainingseinheiten der letzten 6 Monate (chronologisch, Leistung = Ø e1RM-Änderung ggü. letzter Einheit):\n' + lines + '\n\nAktuelle Stagnation: ' + st +
    '\n\nWerte die Notizen zum Befinden aus. Format: genau diese 4 Zeilen, Klartext ohne Markdown (keine Sternchen, keine Rauten):\nBefinden: Trend mit Zeitraum (z. B. „seit Okt. motivierter“).\nLeistung: Zusammenhang Befinden ↔ Leistung in % (z. B. „müde Tage Ø −3 %“); falls nicht belegbar: „Datenlage zu dünn“.\nAuffällig: Stagnation, Schmerzen, Schlaf oder Körpergewicht, nur wenn relevant, sonst „nichts“.\nTipp: 1–2 konkrete Maßnahmen.\nErfinde nichts, beziehe dich nur auf die Daten.';
  openPromptSheet({
    title: 'Notizen auswerten', prompt,
    answerHint: 'Antwort von Claude hier einfügen, sie erscheint dann unter „Notizen & Befinden“.',
    onAnswer: text => { putSettings({noteAnalysis: {text, at: new Date().toISOString(), n: noted.length}}); render(); }
  });
}
function drawProgChart() {
  const box = $('#progChart'); if (!box) return;
  const id = S.ui.progEx; if (!id) { box.innerHTML = ''; return; }
  const hs = historyFor(id);
  if (S.ui.progView === 'table') {
    box.innerHTML = '<table class="tbl" style="margin-top:10px"><thead><tr><th>Sätze</th><th class="r">Maxkraft</th></tr></thead><tbody>' + hs.slice().reverse().map(x => '<tr><td class="mono" style="font-size:12.5px">' + h(setsStr(x.sets, 6)) + '</td><td class="r">' + fmt(x.metric, 1) + ' kg</td></tr>').join('') + '</tbody></table>';
    return;
  }
  lineChart(box, hs.map(x => ({t: +new Date(x.ts), y: x.metric, label: dMed(x.ts), sub: setsStr(x.sets, 4)})));
}
function lineChart(box, pts, o) {
  o = o || {};
  const W = Math.max(280, box.clientWidth || 600), H = 230, m = {l: 40, r: 16, t: 18, b: 28};
  if (!pts.length) { box.innerHTML = ''; return; }
  if (pts.length === 1) { box.innerHTML = '<div class="empty">' + (o.noPr ? 'Ein Wert: ' + fmt(pts[0].y, 1) : 'Eine Einheit: Maxkraft ' + fmt(pts[0].y, 0)) + ' kg. Ab zwei Werten erscheint der Verlauf.</div>'; return; }
  let lo = Math.min(...pts.map(p => p.y)), hi = Math.max(...pts.map(p => p.y));
  const span = Math.max(o.minSpan || 4, hi - lo); lo = Math.max(0, lo - span * 0.18); hi = hi + span * 0.18;
  const step = [1, 2, 2.5, 5, 10, 20, 25, 50, 100].find(s => (hi - lo) / s <= 5) || 100;
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1;
  const X = t => m.l + (t1 === t0 ? 0.5 : (t - t0) / (t1 - t0)) * (W - m.l - m.r);
  const Y = y => m.t + (1 - (y - lo) / (hi - lo)) * (H - m.t - m.b);
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + h(o.aria || 'Verlauf geschätztes 1RM') + '">';
  for (let y = lo; y <= hi + 1e-9; y += step) svg += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(y) + '" y2="' + Y(y) + '" stroke="var(--line)" stroke-width="1"/><text x="' + (m.l - 8) + '" y="' + (Y(y) + 4) + '" text-anchor="end" font-size="11" fill="var(--ink3)" font-family="Geist Mono, monospace">' + fmt(y, 0) + '</text>';
  const xi = [0, Math.floor((pts.length - 1) / 2), pts.length - 1].filter((v, i, a) => a.indexOf(v) === i);
  xi.forEach(i => { svg += '<text x="' + X(pts[i].t) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle') + '" font-size="11" fill="var(--ink3)">' + h(pts[i].label) + '</text>'; });
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
  const area = d + ' L' + X(pts[pts.length - 1].t).toFixed(1) + ' ' + (H - m.b) + ' L' + X(pts[0].t).toFixed(1) + ' ' + (H - m.b) + ' Z';
  svg += '<path d="' + area + '" fill="var(--accent)" opacity=".08"/>';
  svg += '<path d="' + d + '" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  let best = -1; const prIdx = [];
  if (!o.noPr) pts.forEach((p, i) => { if (p.y > best + 0.01) { if (i) prIdx.push(i); best = p.y; } });
  pts.forEach((p, i) => { svg += '<circle cx="' + X(p.t) + '" cy="' + Y(p.y) + '" r="4" fill="' + (prIdx.includes(i) ? 'var(--accent)' : 'var(--surface)') + '" stroke="' + (prIdx.includes(i) ? 'var(--surface)' : 'var(--accent)') + '" stroke-width="2"/>'; });
  const lp = pts[pts.length - 1];
  svg += '<text x="' + Math.min(X(lp.t), W - m.r) + '" y="' + (Y(lp.y) - 12) + '" text-anchor="end" font-size="12" font-weight="600" fill="var(--ink)" font-family="Geist Mono, monospace">' + fmt(lp.y, o.noPr ? 1 : 0) + ' kg</text>';
  svg += '<line id="xh" x1="0" x2="0" y1="' + m.t + '" y2="' + (H - m.b) + '" stroke="var(--ink3)" stroke-dasharray="3 3" visibility="hidden"/><circle id="xp" r="6" fill="var(--accent)" stroke="var(--surface)" stroke-width="2" visibility="hidden"/>';
  svg += '<rect x="' + m.l + '" y="0" width="' + (W - m.l - m.r) + '" height="' + H + '" fill="transparent" id="hit"/></svg><div class="tip" id="tip" hidden></div>';
  const note = o.note != null ? o.note : 'Gefüllte Punkte = neuer Bestwert';
  box.innerHTML = svg + (note ? '<div class="muted" style="font-size:12px;margin-top:6px">' + h(note) + '</div>' : '');
  const s = box.querySelector('svg'), hit = $('#hit', box), tip = $('#tip', box), xh = $('#xh', box), xp = $('#xp', box);
  const move = ev => {
    const r = s.getBoundingClientRect(); const sx = (ev.clientX - r.left) * (W / r.width);
    let bi = 0, bd = 1e9; pts.forEach((p, i) => { const dd = Math.abs(X(p.t) - sx); if (dd < bd) { bd = dd; bi = i; } });
    const p = pts[bi]; const px = X(p.t), py = Y(p.y);
    xh.setAttribute('x1', px); xh.setAttribute('x2', px); xh.setAttribute('visibility', 'visible');
    xp.setAttribute('cx', px); xp.setAttribute('cy', py); xp.setAttribute('visibility', 'visible');
    tip.hidden = false; tip.innerHTML = h(p.label) + ' · <b>' + fmt(p.y, 1) + ' kg</b><br><span style="opacity:.75">' + h(p.sub) + '</span>';
    const left = px * (r.width / W); tip.style.left = Math.min(Math.max(left, 70), r.width - 70) + 'px'; tip.style.top = (py * (r.height / H)) + 'px';
  };
  const leave = ev => { if (ev && ev.pointerType && ev.pointerType !== 'mouse') return; tip.hidden = true; xh.setAttribute('visibility', 'hidden'); xp.setAttribute('visibility', 'hidden'); };
  // Ganze Grafik ist Tipp-/Zieh-Fläche; Touch: horizontal ziehen bewegt die Linie, vertikal scrollt die Seite
  s.style.touchAction = 'pan-y'; s.style.cursor = 'crosshair';
  s.addEventListener('pointermove', move); s.addEventListener('pointerdown', move); s.addEventListener('pointerleave', leave);
}
let rsT; window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (S.ui.tab === 'progress') renderProgress(); }, 150); });
/* Desktop: Plan-Leiste mit Mausrad und Ziehen seitlich scrollen */
document.addEventListener('wheel', e => {
  const s = e.target.closest && e.target.closest('.seg');
  if (!s || s.scrollWidth <= s.clientWidth + 1 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault(); s.scrollBy({left: e.deltaY > 0 ? s.clientWidth / 2 : -s.clientWidth / 2, behavior: 'smooth'});
}, {passive: false});
let segDrag = null;
document.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  const s = e.target.closest && e.target.closest('.seg');
  if (s && s.scrollWidth > s.clientWidth + 1) segDrag = {s, x: e.clientX, l: s.scrollLeft, moved: false};
});
document.addEventListener('pointermove', e => {
  if (!segDrag) return;
  const dx = e.clientX - segDrag.x;
  if (!segDrag.moved && Math.abs(dx) > 5) { segDrag.moved = true; segDrag.s.style.scrollSnapType = 'none'; segDrag.s.classList.add('grab'); }
  if (segDrag.moved) segDrag.s.scrollLeft = segDrag.l - dx;
});
document.addEventListener('pointerup', () => {
  if (!segDrag) return;
  const d = segDrag; segDrag = null;
  d.s.style.scrollSnapType = ''; d.s.classList.remove('grab');
  if (d.moved) { const kill = ev => { ev.stopPropagation(); ev.preventDefault(); }; window.addEventListener('click', kill, {capture: true, once: true}); setTimeout(() => window.removeEventListener('click', kill, true), 50); }
});

/* ---------- Plans view ---------- */
const HUB = {plans: 'Pläne', ex: 'Übungen', settings: 'Einstellungen', backup: 'Backup', legend: 'Legende'};
let hubHist = false;
function hubGo(view) {
  S.ui.hub = view; saveUi();
  if (view !== 'main' && !hubHist) { try { history.pushState({gtHub: 1}, ''); hubHist = true; } catch (e) {} }
  render(); window.scrollTo(0, 0);
}
function hubBack() { if (hubHist) { hubHist = false; ignorePop = true; history.back(); } S.ui.hub = 'main'; saveUi(); render(); window.scrollTo(0, 0); }
const GOALS = ['Muskelaufbau', 'Kraft', 'Ausdauer', 'Abnehmen', 'Fitness', 'Flexibilität'];
const LIMITS = ['knieschonend', 'schulterschonend', 'rückenschonend', 'ellbogenschonend', 'handgelenkschonend', 'Bandscheibe'];
const LEGEND = [
  ['Arbeitssatz', 'Ein Satz mit Gewicht und Wiederholungen. Warm-up zählt nicht.'],
  ['Maxkraft / eMax', 'Geschätztes Maximalgewicht für 1 Wiederholung aus dem besten Satz: Gewicht × (1 + Wdh/30), nach Epley. Bei Körpergewichtsübungen zählt das Körpergewicht mit.'],
  ['Trend / Leistung', 'Veränderung der Maxkraft gegenüber der letzten Einheit derselben Übung, in %. Im Report der Durchschnitt aller vergleichbaren Übungen.'],
  ['PR', 'Persönlicher Rekord: höchste Maxkraft, die du bei dieser Übung je erreicht hast.'],
  ['Tonnage', 'Summe aus Gewicht × Wiederholungen aller Sätze, in Tonnen.'],
  ['Sätze pro Woche', 'Arbeitssätze je Muskelgruppe, Ø der letzten 4 Wochen. Hauptmuskel zählt 1, Nebenmuskel ½ Satz. Richtwert für Muskelaufbau: 10–20 pro Woche.'],
  ['Haupt- / Nebenmuskel', 'Jede Übung hat einen Hauptmuskel und optional Nebenmuskeln, z. B. Kreuzheben: Beinbeuger, dazu Gesäß und unterer Rücken. Einstellbar unter Übungen.'],
  ['Double Progression', 'Erst die Wiederholungen bis zur Obergrenze steigern (z. B. 3×12), dann das Gewicht um 2,5–5 % erhöhen und wieder unten anfangen.'],
  ['Stagnation', '3 Einheiten in Folge ohne neue Bestleistung (ab 4 Einheiten). Dann Wiederholungsbereich ändern oder Übung tauschen.'],
  ['⇄  Tauschen', 'Übung im Training ersetzen, z. B. wenn ein Gerät belegt ist. Die Historie bleibt bei der Übung, die du tatsächlich gemacht hast.'],
  ['⠿  Verschieben', 'Gedrückt halten und ziehen, um die Reihenfolge zu ändern.'],
  ['Farben', 'Grün = besser als letztes Mal, Rot = schwächer, Orange = Aktion.']
];
function newPlan() {
  const id = uid();
  putDoc('plans', id, {name: 'Neuer Plan', order: plansSorted().length, slots: []});
  S.ui.tab = 'plans'; S.ui.editPlanId = id; hubGo('plans');
  setTimeout(() => { const n = $('#planName'); if (n) { n.focus(); n.select(); } }, 60);
  toast('Plan angelegt – gib ihm einen Namen');
}
function openPlanSortSheet(pid) {
  const p = S.plans[pid]; if (!p) return;
  const rows = (p.slots || []).map(sl => '<div class="orow" data-key="' + h(sl.id) + '">' + GRIP + '<span class="grow">' + h(sl.type === 'warmup' ? warmTxt(sl) : exName(sl.exerciseId)) + '</span></div>').join('');
  openSheet('<h2>Reihenfolge · ' + h(p.name) + '</h2><p class="muted" style="margin:4px 0 0;font-size:13px">⠿ gedrückt halten und ziehen.</p><div class="olist" id="psList">' + (rows || '<div class="empty">Noch keine Übungen.</div>') + '</div><div class="row" style="margin-top:14px">' + (orderIsDefault(p) ? '' : '<button class="btn ghost grow" type="button" id="psReset">Standard-Reihenfolge</button>') + '<button class="btn primary grow" type="button" data-close="1">Fertig</button></div>', sh => {
    sh.addEventListener('click', e => { if (e.target.dataset.close) closeSheet(); });
    makeSortable($('#psList', sh), '.orow', k => { savePlanOrder(pid, k); render(); });
    const r = $('#psReset', sh); if (r) r.onclick = () => { resetPlanOrder(pid); render(); openPlanSortSheet(pid); };
  }, () => render());
}
function renderPlans() {
  const v = $('#view-plans');
  const hub = HUB[S.ui.hub] ? S.ui.hub : 'main';
  keepFocus(() => {
    let html;
    if (hub === 'main') html = '<div class="h-date serif">Zentrale</div>' + hubMainHtml();
    else {
      html = '<div class="hub-head"><button class="icon-btn" type="button" data-act="hub-back" aria-label="Zurück zur Zentrale"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><div class="h-date serif">' + h(HUB[hub]) + '</div></div>';
      if (hub === 'plans') html += hubPlansHtml();
      else if (hub === 'ex') html += hubExHtml();
      else if (hub === 'settings') html += hubSettingsHtml();
      else if (hub === 'backup') html += hubBackupHtml();
      else html += '<div class="card pad" style="margin-top:14px"><dl class="legend">' + LEGEND.map(([k, d]) => '<dt>' + h(k) + '</dt><dd>' + h(d) + '</dd>').join('') + '</dl></div>';
    }
    v.innerHTML = html;
  });
  const c = $('#codeBig'); if (c) bindLongPress(c, () => copyText(CODE, 'Logbuch-Code kopiert'));
}
function hubMainHtml() {
  const chev = '<svg class="chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const row = (view, ico, title, sub) => '<button class="z-row" type="button" data-act="hub" data-v="' + view + '"><span class="z-ico">' + ZI[ico] + '</span><span class="z-txt"><b>' + title + '</b><span>' + sub + '</span></span>' + chev + '</button>';
  const plans = plansSorted(), nEx = exList().filter(e => !e.archived).length, st = S.settings;
  const setSub = [num(st.bodyweight) ? kgStr(num(st.bodyweight)) + ' kg' : 'Gewicht', (st.goals || []).join(', '), 'Pausentimer ' + (st.restOn ? 'an' : 'aus')].filter(Boolean).join(' · ');
  return '<div class="z-list hub-list">' + row('plans', 'plans', 'Pläne', plans.length ? plans.map(p => p.name).join(' · ') : 'Noch kein Trainingsplan') + row('ex', 'dumbbell', 'Übungen', nEx + ' Übungen, Muskelgruppen, Schreibweisen') + '</div>' +
    '<div class="z-list hub-list">' + row('settings', 'settings', 'Einstellungen', setSub) + row('backup', 'download', 'Backup', 'Exportieren und importieren') + row('legend', 'legend', 'Legende', 'Begriffe und Kennzahlen erklärt') + '</div>';
}
function hubPlansHtml() {
  const plans = plansSorted();
  let pid = S.ui.editPlanId; if (!plans.find(p => p.id === pid)) pid = plans[0] && plans[0].id; S.ui.editPlanId = pid;
  const p = plans.find(x => x.id === pid);
  const plusSm = ICON.plus.replace('<svg', '<svg width="18" height="18"');
  if (!p) return '<div class="card empty" style="margin-top:14px"><b>Noch kein Trainingsplan</b>Ein Plan ist eine feste Übungsfolge, z. B. „Ganzkörper A“ oder „Push“.<button class="btn primary" type="button" data-act="new-plan" style="margin-top:14px">' + plusSm + 'Trainingsplan anlegen</button></div>';
  let html = '<div class="row plan-pick"><div class="plan-select grow"><select id="planSel" name="planSel" aria-label="Trainingsplan wählen">' + plans.map(x => '<option value="' + h(x.id) + '"' + (x.id === pid ? ' selected' : '') + '>' + h(x.name) + '</option>').join('') + '</select><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></div><button class="icon-btn" type="button" data-act="new-plan" aria-label="Neuer Trainingsplan">' + ICON.plus + '</button></div>';
  html += '<div class="card pad" style="margin-top:12px"><label class="field">Name des Trainingsplans<input class="inp" id="planName" name="planName" value="' + h(p.name) + '" data-pid="' + h(p.id) + '"></label>';
  const nEx = (p.slots || []).filter(s => s.exerciseId).length;
  html += '<div class="row between" style="margin-top:14px;align-items:center"><span class="muted" style="font-size:13px">' + nEx + (nEx === 1 ? ' Übung' : ' Übungen') + ' · ca. ' + planMinutes(p) + ' min</span>' + ((p.slots || []).length > 1 ? '<button class="btn sm" type="button" data-act="plan-sort">⠿ Sortieren</button>' : '') + '</div><div id="slotList">';
  (p.slots || []).forEach((sl, i) => {
    const del = '<button class="icon-btn" type="button" data-act="slot-del" data-i="' + i + '" aria-label="Übung entfernen">✕</button>';
    if (sl.type === 'warmup') { html += '<div class="slot" data-si="' + i + '" data-key="' + h(sl.id) + '"><div class="row" style="align-items:center"><span class="grow" style="font-size:16px;font-weight:700">Warm-up</span><label class="field" style="flex-direction:row;align-items:center;gap:6px"><input class="inp mini" id="sl-' + h(sl.id) + '-min" name="sl-' + h(sl.id) + '-min" inputmode="numeric" value="' + h(sl.min || '') + '" placeholder="10" data-f="min" aria-label="Minuten">min</label>' + del + '</div></div>'; return; }
    html += '<div class="slot" data-si="' + i + '" data-key="' + h(sl.id) + '"><div class="row" style="align-items:center;gap:8px">';
    html += '<button class="slot-ex grow" type="button" data-act="slot-ex" data-i="' + i + '" aria-label="Übung tauschen">' + (sl.exerciseId ? '<b>' + h(exName(sl.exerciseId)) + '</b>' : '<b class="ph">Bitte auswählen</b>') + ICON.swap.replace('<svg', '<svg width="18" height="18"') + '</button>' + del + '</div>';
    html += '<div class="row slot-nums"><div class="field">Sätze<div class="mini-step"><button class="stp" type="button" data-act="slot-step" data-i="' + i + '" data-d="-1" aria-label="Weniger Sätze">−</button><b>' + h(sl.sets || 3) + '</b><button class="stp" type="button" data-act="slot-step" data-i="' + i + '" data-d="1" aria-label="Mehr Sätze">+</button></div></div><label class="field">Wdh<input class="inp mini" style="width:96px" id="sl-' + h(sl.id) + '-reps" name="sl-' + h(sl.id) + '-reps" value="' + h(sl.reps || '') + '" data-f="reps"></label></div>';
    html += '</div>';
  });
  html += '</div><button class="btn" type="button" data-act="slot-add" style="margin-top:12px;width:100%">' + plusSm + 'Übung hinzufügen</button><button class="btn" type="button" data-act="warm-add" style="margin-top:8px;width:100%">' + plusSm + 'Warm-up hinzufügen</button><button class="btn ghost danger" type="button" data-act="plan-del" data-id="' + h(p.id) + '" style="margin-top:8px;width:100%">Plan „' + h(p.name) + '“ entfernen</button></div>';
  return html;
}
function hubExHtml() {
  const q = S.ui.libQ || '';
  const libItem = e => '<button class="lib-item" type="button" data-act="lib-edit" data-id="' + h(e.id) + '"><span class="grow"><span' + (e.archived ? ' class="muted"' : '') + '>' + h(e.name) + (e.archived ? ' (archiviert)' : '') + '</span><br><small>' + h(e.group || '–') + ((e.sec || []).length ? ' · auch ' + h(e.sec.join(', ')) : '') + '</small></span><small>' + historyFor(e.id).length + '×</small></button>';
  const lib = q ? matchExercises(q, exList()).map(x => x.ex) : [];
  let html = '<div class="h-sec">Übungsbibliothek · ' + exList().filter(e => !e.archived).length + '</div><div class="card pad"><div class="row"><input class="inp grow" id="libQ" name="libQ" placeholder="Suchen (auch Tippfehler) …" value="' + h(q) + '" autocomplete="off"><button class="btn primary" type="button" data-act="lib-new">Neu</button></div><div style="margin-top:6px">';
  if (q) lib.forEach(e => { html += libItem(e); });
  else {
    const {std, more} = splitLibrary(), arch = exList().filter(e => e.archived);
    if (std.length) html += '<div class="lib-cap">In deinen Plänen · ' + std.length + '</div>' + std.map(libItem).join('');
    if (more.length) html += '<div class="lib-cap">Weitere Übungen · ' + more.length + '</div>' + groupedHtml(more, libItem);
    if (arch.length) html += '<div class="lib-cap">Archiviert</div>' + arch.map(libItem).join('');
    lib.push(...std, ...more, ...arch);
  }
  if (!lib.length) html += '<div class="empty">' + (q ? 'Nichts gefunden.' : (S.db && !S.live.exercises ? 'Lade Bibliothek …' : 'Bibliothek ist leer.')) + '</div>';
  return html + '</div></div>';
}
function hubSettingsHtml() {
  const st = S.settings, ro = !!st.restOn;
  const chips = (list, sel, act) => '<div class="warm-kinds" style="margin-top:8px">' + list.map(x => '<button type="button" class="wchip' + (sel.includes(x) ? ' on' : '') + '" data-act="' + act + '" data-v="' + h(x) + '" aria-pressed="' + sel.includes(x) + '">' + h(x) + '</button>').join('') + '</div>';
  let html = '<div class="h-sec">Gewicht</div><div class="card pad"><div class="field">Körpergewicht (kg)<div class="stepline" style="margin-top:6px"><button class="stp" type="button" data-act="bodyw-step" data-d="-1" aria-label="Körpergewicht verringern">−</button><div class="numf"><label for="bodyW">kg</label><input id="bodyW" name="bodyW" inputmode="decimal" value="' + h(st.bodyweight ? kgStr(st.bodyweight) : '') + '" placeholder="–"></div><button class="stp" type="button" data-act="bodyw-step" data-d="1" aria-label="Körpergewicht erhöhen">+</button></div></div><div class="muted" style="font-size:12.5px;margin-top:8px">Startwert. Im Training trägst du dein aktuelles Gewicht ein, die App schlägt immer das letzte vor.</div></div>';
  html += '<div class="h-sec">Ziel</div><div class="card pad"><div class="muted" style="font-size:13px">Mehrfachauswahl möglich.</div>' + chips(GOALS, st.goals || [], 'goal-toggle') + '</div>';
  html += '<div class="h-sec">Besonderheiten</div><div class="card pad"><div class="muted" style="font-size:13px">Was soll der Coach beachten?</div>' + chips(LIMITS, st.limits || [], 'limit-toggle') + '<label class="field" style="margin-top:12px">Eigene Besonderheiten<input class="inp" id="limitsNote" name="limitsNote" value="' + h(st.limitsNote || '') + '" placeholder="z. B. linke Schulter nach OP"></label><label class="field" style="margin-top:12px">Weitere Infos für den Coach (Schwachstellen, Erfahrung …)<textarea class="inp" id="profile" name="profile" rows="4">' + h(st.profile || '') + '</textarea></label></div>';
  html += '<div class="h-sec">Pausentimer</div><div class="card pad"><div class="row between"><span class="grow"><b style="font-weight:700">Pausentimer</b><br><small class="muted">' + (ro ? 'Startet nach jedem Satz, in allen Plänen.' : 'Aus.') + '</small></span><button type="button" class="switch" role="switch" data-act="rest-toggle" aria-checked="' + ro + '" aria-label="Pausentimer"><i></i></button></div>' + (ro ? '<label class="field" style="margin-top:12px">Pausenlänge (Sekunden)<input class="inp" id="restSec" name="restSec" inputmode="numeric" value="' + h(st.restSec) + '"></label>' : '') + '</div>';
  const zr = (act, ico, title, sub) => '<button class="z-row" type="button" data-act="' + act + '"><span class="z-ico">' + ZI[ico] + '</span><span class="z-txt"><b>' + title + '</b><span>' + sub + '</span></span></button>';
  html += '<div class="h-sec">Logbuch</div><div class="card pad"><div class="muted" style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700">Dein Logbuch-Code</div><button type="button" class="code-big" id="codeBig" data-act="copy-code" aria-label="Logbuch-Code, gedrückt halten zum Kopieren">' + h(CODE || '–') + '</button>';
  html += '<div class="sub" style="font-size:13.5px;margin-top:8px">Gedrückt halten kopiert den Code. Mit ihm holst du dein Logbuch auf jedes Gerät zurück. Gut aufbewahren und nicht weitergeben.</div>';
  html += '<div class="z-list" style="margin-top:12px">' + zr('reload-app', 'reload', 'Neu laden', 'Version ' + APP_VERSION + ' · lädt Updates sofort') + zr('switch-log', 'swap', 'Logbuch wechseln', 'Anderen Code eingeben oder neues Logbuch anlegen') + '</div></div>';
  return html;
}
function hubBackupHtml() {
  const b = LS.get(K.backup, null);
  const zr = (act, ico, title, sub) => '<button class="z-row" type="button" data-act="' + act + '"><span class="z-ico">' + ZI[ico] + '</span><span class="z-txt"><b>' + title + '</b><span>' + sub + '</span></span></button>';
  let html = '<div class="h-sec">Backup</div><div class="card pad"><div class="sub" style="font-size:13.5px">Alles wird zuerst <b>auf diesem Gerät</b> gespeichert und automatisch in die Cloud synchronisiert, auch nach einer Offline-Phase. Ein Export zusätzlich schützt dich, falls beides ausfällt.</div>';
  html += '<div class="tiles" style="margin:14px 0 4px"><div class="tile"><b>' + Q.length + '</b><span>ausstehend</span></div><div class="tile"><b>' + (b ? Object.keys(b.workouts || {}).length : 0) + '</b><span>Einheiten lokal</span></div><div class="tile"><b style="font-size:14px;padding:4px 0">' + (S.settings.lastExportAt ? h(new Date(S.settings.lastExportAt).toLocaleDateString('de-DE', {day: '2-digit', month: '2-digit', year: '2-digit'})) : '–') + '</b><span>letzter Export</span></div></div>';
  html += '<div class="z-cap">Exportieren</div><div class="z-list">' + zr('export', 'download', 'Herunterladen', 'Als Datei (.json) speichern') + zr('export-copy', 'copy', 'Kopieren', 'In die Zwischenablage, z. B. für eine Notiz') + '</div>';
  html += '<div class="z-cap">Importieren</div><div class="z-list"><label class="z-row" for="importFile"><span class="z-ico">' + ZI.upload + '</span><span class="z-txt"><b>Datei wählen</b><span>Backup-Datei (.json oder .txt) einlesen</span></span></label><input type="file" id="importFile" name="importFile" accept=".json,.txt,application/json,text/plain" hidden>' + zr('import-paste', 'paste', 'Aus Zwischenablage', 'Kopiertes Backup einfügen') + zr('restore', 'reload', 'Lokale Sicherung hochladen', 'Falls in der Cloud etwas fehlt') + '</div>';
  html += '<div class="muted" style="font-size:12.5px;margin-top:10px">Import führt zusammen: Vorhandenes bleibt, nichts wird doppelt angelegt.</div><div id="backupMsg" class="muted" style="font-size:13px;margin-top:8px"></div></div>';
  return html;
}
// Gedrückt halten (≈ 0,5 s) löst fn aus; normales Tippen nicht.
let codePressed = false;
function bindLongPress(el, fn) {
  // Ausgelöst wird beim Loslassen: Erst dann erlaubt der Browser (v. a. Android) den Zugriff auf die Zwischenablage.
  let tm = null, armed = false;
  const cancel = () => { clearTimeout(tm); tm = null; armed = false; el.classList.remove('pressing', 'armed'); };
  el.addEventListener('pointerdown', () => { codePressed = false; armed = false; el.classList.add('pressing'); tm = setTimeout(() => { armed = true; el.classList.add('armed'); try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} }, 500); });
  el.addEventListener('pointerup', () => { const go = armed; cancel(); if (go) { codePressed = true; fn(); } });
  ['pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, cancel));
  el.addEventListener('contextmenu', e => e.preventDefault());
}
function editPlan(fn) { const id = S.ui.editPlanId; const p = clone(S.plans[id]); fn(p); putDoc('plans', id, p); }

// Grobe Dauer: ≈ 2,5 min je Arbeitssatz inkl. Pause und Wechsel, plus Warm-up
function planMinutes(p) { return Math.round((p.slots || []).reduce((a, s) => a + (s.type === 'warmup' ? (+s.min || 0) : (+s.sets || 3) * 2.5), 0)); }

/* ---------- Backup export/import ---------- */
// Format: {app:'gym-logbuch', schema:2, exportedAt, code, exercises:{id:doc}, plans, workouts, settings}
function exportData() { return {app: 'gym-logbuch', schema: 2, version: APP_VERSION, exportedAt: new Date().toISOString(), code: CODE, exercises: S.ex, plans: S.plans, workouts: S.workouts, settings: S.settings}; }
const exportJson = () => JSON.stringify(exportData(), null, 1);
function backupMsg(txt) { const m = $('#backupMsg'); if (m) m.textContent = txt; else toast(txt); }
function doExport() {
  // Herunterladen als Datei (.json). Auf dem iPhone öffnet sich die Vorschau, dort „Teilen → In Dateien sichern“.
  try {
    const blob = new Blob([exportJson()], {type: 'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gym-logbuch-backup-' + todayStr() + '.json';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    putSettings({lastExportAt: new Date().toISOString()});
    backupMsg('Backup heruntergeladen.');
  } catch (e) { backupMsg('Herunterladen nicht möglich – nutze „Kopieren“.'); }
}
async function doCopyExport() {
  if (await copyText(exportJson())) { putSettings({lastExportAt: new Date().toISOString()}); backupMsg('Backup in die Zwischenablage kopiert, z. B. in eine Notiz einfügen.'); }
}
// Liest Backups dieser App (schema 2), der Claude-Artifact-Version (version 1) und der Claude-Backup-Aufgabe (Listen mit id).
function normBackup(o) {
  if (!o || typeof o !== 'object') throw new Error('Keine Backup-Datei');
  const toMap = v => Array.isArray(v) ? Object.fromEntries(v.filter(x => x && x.id).map(x => { const c = Object.assign({}, x); const id = c.id; delete c.id; return [id, c]; })) : (v || {});
  const isOurs = o.app === 'gym-logbuch' || (o.exercises && (o.workouts || o.plans));
  if (!isOurs) throw new Error('Keine Gym-Logbuch-Datei');
  let st = o.settings; if (Array.isArray(st)) st = (st.find(x => x && x.id === 'main') || st[0] || null);
  if (st && st.id) { st = Object.assign({}, st); delete st.id; }
  return {exercises: toMap(o.exercises), plans: toMap(o.plans), workouts: toMap(o.workouts), settings: st || null};
}
function importObj(o) {
  const d = normBackup(o);
  const fresh = !Object.keys(S.workouts).length; // neues Logbuch: Einstellungen komplett übernehmen
  let n = 0;
  [['exercises', d.exercises], ['plans', d.plans], ['workouts', d.workouts]].forEach(([c, m]) => Object.entries(m || {}).forEach(([id, doc]) => {
    if (!doc || doc.status === 'active') return;
    if (JSON.stringify(store(c)[id]) !== JSON.stringify(doc)) { putDoc(c, id, doc); n++; }
  }));
  if (d.settings) {
    const keep = ['profile', 'bodyweight', 'restOn', 'restSec', 'noteAnalysis', 'resetAt', 'resetPrev', 'goals', 'limits', 'limitsNote'];
    const patch = {}; keep.forEach(k => { if (d.settings[k] !== undefined && (fresh || S.settings[k] == null || S.settings[k] === '')) patch[k] = d.settings[k]; });
    if (Object.keys(patch).length) putSettings(patch);
  }
  return n;
}
function importText(txt) {
  let o; try { o = JSON.parse(String(txt || '').trim().replace(/^\uFEFF/, '')); } catch (e) { throw new Error('Kein gültiges Backup (JSON).'); }
  const n = importObj(o); render();
  backupMsg(n ? n + ' Einträge übernommen. Bestehende Daten bleiben erhalten.' : 'Nichts Neues – alles schon vorhanden.');
}
async function importFromClipboard() {
  try { const t = await navigator.clipboard.readText(); if (!t.trim()) { backupMsg('Zwischenablage ist leer.'); return; } importText(t); }
  catch (e) {
    if (e && e.message && !/denied|allowed|permission/i.test(e.message) && e.name !== 'NotAllowedError') { backupMsg('Import fehlgeschlagen: ' + e.message); return; }
    openSheet('<h2>Backup einfügen</h2><p class="muted" style="font-size:13px;margin:4px 0 10px">Lange ins Feld tippen und „Einfügen“ wählen.</p><textarea class="inp" id="impTxt" rows="6"></textarea><div class="row" style="margin-top:12px"><button class="btn ghost grow" type="button" data-close="1">Abbrechen</button><button class="btn primary grow" type="button" id="impGo">Importieren</button></div><div class="muted" id="impMsg" style="font-size:13px;margin-top:8px"></div>', p => {
      p.addEventListener('click', ev => { if (ev.target.dataset.close) closeSheet(); });
      $('#impGo', p).onclick = () => { try { importText($('#impTxt', p).value); closeSheet(); } catch (err) { $('#impMsg', p).textContent = err.message; } };
    });
  }
}

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act;
  if (a === 'pick-plan') { S.ui.planId = t.dataset.id; saveUi(); render(); }
  else if (a === 'start') startWorkout(S.ui.planId);
  else if (a === 'start-free') startWorkout(null);
  else if (a === 'resume') startWorkout(null, t.dataset.id);
  else if (a === 'open-report') openReport(t.dataset.id);
  else if (a === 'finish') finishWorkout();
  else if (a === 'add-entry') openPicker({title: 'Übung hinzufügen', onPick: id => {
    addEntry(id); const pid = S.active.planId, k = S.active.entries[S.active.entries.length - 1].key;
    if (pid && S.plans[pid]) toast(exName(id) + ' hinzugefügt (nur heute)', 'Fest in Plan', () => addSlotToPlan(pid, k));
  }});
  else if (a === 'swap') {
    const en = findEntry(t.dataset.key); if (!en) return; const plan = S.active.planId && S.plans[S.active.planId];
    const sl = plan && (plan.slots || []).find(s => s.id === en.slotId);
    const others = plansSorted().flatMap(p => (p.slots || []).filter(s => s.label === en.slotLabel && s.exerciseId).flatMap(s => [s.exerciseId].concat(s.alts || [])));
    openPicker({title: 'Tauschen' + (en.slotLabel ? ' · ' + en.slotLabel : ''), current: en.exerciseId, suggest: Array.from(new Set((sl && sl.exerciseId ? [sl.exerciseId].concat(sl.alts || []) : []).concat(others))), combos: sl ? sl.combos : null, onCombo: c => swapCombo(en.key, c), onPick: id => swapEntry(en.key, id)});
  }
  else if (a === 'del-entry') {
    const en = findEntry(t.dataset.key); if (!en) return;
    if (en.sets.length && !t.dataset.sure) { t.dataset.sure = '1'; t.textContent = '?'; t.classList.add('on'); toast('Hat schon ' + en.sets.length + ' Sätze – nochmal tippen zum Entfernen'); setTimeout(() => { if (t.isConnected) { delete t.dataset.sure; t.textContent = '✕'; t.classList.remove('on'); } }, 3000); return; }
    const inSheet = !!t.closest('#sheet'); delEntry(en.key); if (inSheet) openOrderSheet();
  }
  else if (a === 'warm-open') { S.ui.warmOpen = S.ui.warmOpen === t.dataset.key ? null : t.dataset.key; render(); }
  else if (a === 'warm-kind') { const en = findEntry(t.dataset.key); if (en) { en.note = t.dataset.k; saveActive(); render(); } }
  else if (a === 'step') {
    const key = t.dataset.key, f = t.dataset.f, inp = $('#' + (f === 'kg' ? 'kg-' : 'reps-') + key);
    if (inp) {
      const stepV = f === 'kg' ? 2.5 : 1, cur = num(inp.value);
      let v = (cur == null ? 0 : cur) + stepV * (+t.dataset.d);
      v = f === 'kg' ? Math.max(0, Math.round(v * 100) / 100) : Math.max(1, Math.round(v));
      inp.value = f === 'kg' ? kgStr(v) : String(v);
      (S.drafts[key] = S.drafts[key] || {})[f] = inp.value;
    }
  }
  else if (a === 'bw-step') {
    const inp = $('#wkBw');
    if (inp && S.active) {
      const cur = num(inp.value) != null ? num(inp.value) : (lastBw() || 80);
      const v = Math.max(30, Math.round((cur + 0.5 * (+t.dataset.d)) * 2) / 2);
      inp.value = kgStr(v); S.active.bw = v; saveActive();
    }
  }
  else if (a === 'warm-step') { const en = findEntry(t.dataset.key); if (en) { const inp = $('#wm-' + t.dataset.key); const cur = Math.round(num(inp && inp.value) || en.min || 10); en.min = Math.max(1, cur + (+t.dataset.d)); saveActive(); render(); } }
  else if (a === 'warm-ok') { const en = findEntry(t.dataset.key); if (en) { const inp = $('#wm-' + t.dataset.key); en.min = Math.max(1, Math.round(num(inp && inp.value) || en.min || 10)); if (!en.note) en.note = 'Sonstiges'; en.done = true; S.ui.warmOpen = null; saveActive(); render(); } }
  else if (a === 'order-sheet') openOrderSheet();
  else if (a === 'order-reset') { resetPlanOrder(t.dataset.id); render(); toast('Standard-Reihenfolge wiederhergestellt'); }
  else if (a === 'edit-set') {
    const en = findEntry(t.dataset.key), i = +t.dataset.i, s = en.sets[i];
    openSheet('<h2>Satz ' + (i + 1) + ' · ' + h(exName(en.exerciseId)) + '</h2><div class="row" style="margin-top:14px"><div class="numf grow"><label for="esKg">kg</label><input id="esKg" name="esKg" inputmode="decimal" value="' + h(s.kg) + '"></div><span class="times">×</span><div class="numf grow"><label for="esReps">Wdh</label><input id="esReps" name="esReps" inputmode="numeric" value="' + h(s.reps) + '" autofocus></div></div><div class="row" style="margin-top:16px"><button class="btn ghost danger" type="button" id="esDel">Satz löschen</button><span class="grow"></span><button class="btn primary" type="button" id="esSave">Speichern</button></div>', p => {
      $('#esSave', p).onclick = () => { const r = num($('#esReps', p).value); if (!r) return; s.kg = num($('#esKg', p).value) || 0; s.reps = Math.round(r); saveActive(); closeSheet(); render(); };
      $('#esDel', p).onclick = () => { en.sets.splice(i, 1); saveActive(); closeSheet(); render(); };
    });
  }
  else if (a === 'clar') { const c = S.clar; S.clar = null; const o = c && c.opts[+t.dataset.i]; render(); if (o) o.fn(); }
  else if (a === 'pview') { S.ui.progView = t.dataset.v; saveUi(); renderProgress(); }
  else if (a === 'note-analysis') noteAnalysis(t);
  else if (a === 'all-notes') { S.ui.allNotes = true; renderProgress(); }
  else if (a === 'edit-plan') { S.ui.editPlanId = t.dataset.id; saveUi(); render(); }
  else if (a === 'plan-del') {
    const id = t.dataset.id, p = S.plans[id]; if (!p) return;
    const n = Object.values(S.workouts).filter(w => w.planId === id && w.status !== 'active').length;
    confirmSheet({title: 'Plan „' + p.name + '“ entfernen?', text: 'Der Plan verschwindet aus Training und Plänen.' + (n ? ' Deine ' + n + ' Einheit(en) mit diesem Plan bleiben im Verlauf und in der Auswertung erhalten.' : ''), ok: 'Ja, entfernen', danger: true, onOk: () => {
      const q = clone(p); q.archived = true; q.archivedAt = new Date().toISOString(); putDoc('plans', id, q);
      if (S.ui.editPlanId === id) S.ui.editPlanId = null; if (S.ui.planId === id) S.ui.planId = null; saveUi(); render();
      toast('„' + p.name + '“ entfernt', 'Rückgängig', () => { const r = clone(S.plans[id]); delete r.archived; delete r.archivedAt; putDoc('plans', id, r); S.ui.editPlanId = id; saveUi(); render(); });
    }});
  }
  else if (a === 'progress-reset') {
    const n = doneWorkouts().length;
    confirmSheet({title: 'Fortschritt zurücksetzen?', text: 'Alle ' + n + ' bisherigen Einheiten werden ab jetzt in Fortschritt, Verlauf, Vorschlägen und Reports ignoriert – ideal nach Testdaten. Gelöscht wird nichts; du kannst das jederzeit rückgängig machen.', ok: 'Zurücksetzen', danger: true, onOk: () => {
      putSettings({resetAt: new Date().toISOString(), resetPrev: S.settings.resetAt || null}); render(); toast('Fortschritt zurückgesetzt');
    }});
  }
  else if (a === 'progress-unreset') { putSettings({resetAt: S.settings.resetPrev || null, resetPrev: null}); render(); toast('Zurücksetzen aufgehoben'); }
  else if (a === 'new-plan' || a === 'create-plan') newPlan();
  else if (a === 'hub') hubGo(t.dataset.v);
  else if (a === 'hub-back') hubBack();
  else if (a === 'plan-sort') openPlanSortSheet(S.ui.editPlanId);
  else if (a === 'slot-step') { const i = +t.dataset.i; editPlan(p => { const s = p.slots[i]; s.sets = Math.min(10, Math.max(1, (+s.sets || 3) + (+t.dataset.d))); }); render(); }
  else if (a === 'bodyw-step') { const v = Math.max(30, Math.round(((num(S.settings.bodyweight) || 80) + 0.5 * (+t.dataset.d)) * 2) / 2); putSettings({bodyweight: v}); render(); }
  else if (a === 'goal-toggle' || a === 'limit-toggle') { const k = a === 'goal-toggle' ? 'goals' : 'limits', v = t.dataset.v, cur = S.settings[k] || []; putSettings({[k]: cur.includes(v) ? cur.filter(x => x !== v) : cur.concat(v)}); render(); }
  else if (a === 'sec-toggle') { const on = !t.classList.contains('on'); t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); }
  else if (a === 'slot-up') { const i = +t.dataset.i; editPlan(p => { const s = p.slots.splice(i, 1)[0]; p.slots.splice(i - 1, 0, s); }); render(); }
  else if (a === 'slot-del') {
    if (!t.dataset.sure) { t.dataset.sure = '1'; t.textContent = '?'; t.classList.add('on'); setTimeout(() => { if (t.isConnected) { delete t.dataset.sure; t.textContent = '✕'; t.classList.remove('on'); } }, 3000); return; }
    const i = +t.dataset.i; editPlan(p => { p.slots.splice(i, 1); }); render();
  }
  else if (a === 'warm-add') { editPlan(p => { p.slots = p.slots || []; p.slots.unshift({id: uid(), type: 'warmup', label: 'Warm-up', exerciseId: null, note: '', min: 10}); }); render(); }
  else if (a === 'warm-entry' && S.active) { S.active.entries.unshift({key: uid(), slotId: null, slotLabel: 'Warm-up', type: 'warmup', note: '', min: 10, exerciseId: null, target: 0, repRange: '', sets: [], done: false}); saveActive(); render(); }
  else if (a === 'slot-add') openPicker({title: 'Übung für neuen Slot', onPick: id => { editPlan(p => { p.slots = p.slots || []; p.slots.push({id: uid(), label: S.ex[id].group || 'Neuer Slot', exerciseId: id, alts: [], sets: 3, reps: '8–12'}); }); render(); }});
  else if (a === 'slot-ex') { const i = +t.dataset.i; const sl = S.plans[S.ui.editPlanId].slots[i]; openPicker({title: sl.label ? 'Übung · ' + sl.label : 'Übung wählen', current: sl.exerciseId, suggest: sl.alts, onPick: id => { editPlan(p => { const s = p.slots[i]; const oldG = s.exerciseId && S.ex[s.exerciseId] ? S.ex[s.exerciseId].group : null; if (!s.label || s.label === oldG) s.label = S.ex[id].group || s.label; s.alts = (s.alts || []).filter(x => x !== id); s.exerciseId = id; }); render(); }}); }
  else if (a === 'alt-add') { const i = +t.dataset.i; const sl = S.plans[S.ui.editPlanId].slots[i]; openPicker({title: 'Alternative · ' + sl.label, current: sl.exerciseId, onPick: id => { editPlan(p => { const s = p.slots[i]; s.alts = Array.from(new Set((s.alts || []).concat(id))).filter(x => x !== s.exerciseId); }); render(); }}); }
  else if (a === 'combo-del') { const i = +t.dataset.i, ci = +t.dataset.ci; editPlan(p => { p.slots[i].combos = (p.slots[i].combos || []).filter((_, j) => j !== ci); }); render(); }
  else if (a === 'alt-del') { const i = +t.dataset.i, id = t.dataset.id; editPlan(p => { p.slots[i].alts = (p.slots[i].alts || []).filter(x => x !== id); }); render(); }
  else if (a === 'lib-new') openCreateExercise(($('#libQ') || {}).value || '', () => render());
  else if (a === 'lib-edit') openEditExercise(t.dataset.id);
  else if (a === 'rest-on') { putSettings({restOn: t.dataset.v === '1'}); render(); }
  else if (a === 'rest-toggle') { const on = !S.settings.restOn; putSettings({restOn: on}); if (!on) stopRest(); render(); toast(on ? 'Pausentimer an – gilt für alle Pläne' : 'Pausentimer aus'); }
  else if (a === 'theme') { S.ui.theme = t.dataset.v; saveUi(); applyTheme(); render(); }
  else if (a === 'export') doExport();
  else if (a === 'export-copy') doCopyExport();
  else if (a === 'import-paste') importFromClipboard();
  else if (a === 'local-save') doExport();
  else if (a === 'copy-code') { if (!codePressed) toast('Gedrückt halten, um den Code zu kopieren'); codePressed = false; }
  else if (a === 'reload-app') location.reload();
  else if (a === 'switch-log') confirmSheet({title: 'Logbuch wechseln?', text: 'Du kannst danach einen anderen Code eingeben oder ein neues Logbuch anlegen. Die Daten dieses Logbuchs bleiben in der Cloud und auf diesem Gerät erhalten. Notiere dir vorher den Code: <b>' + h(CODE || '') + '</b>', ok: 'Wechseln', onOk: () => { LS.del('gt.code'); location.reload(); }});
  else if (a === 'restore') {
    const b = LS.get(K.backup, null); if (!b) { backupMsg('Keine lokale Sicherung vorhanden.'); return; }
    const n = importObj({app: 'gym-logbuch', exercises: b.ex, plans: b.plans, workouts: b.workouts});
    backupMsg(n ? n + ' Einträge aus der lokalen Sicherung übernommen.' : 'Cloud und lokale Sicherung sind identisch.');
  }
});
$$('.tab').forEach(b => b.addEventListener('click', () => {
  const t = b.dataset.tab;
  if (t === 'coach') { toggleChat(true); S.ui.tab = 'coach'; render(); return; }
  toggleChat(false);
  if (t === 'plans' || S.ui.tab === 'plans') { if (hubHist) { hubHist = false; ignorePop = true; history.back(); } S.ui.hub = 'main'; } // Zentrale öffnet immer mit der Übersicht
  S.ui.tab = t; saveUi(); render(); window.scrollTo(0, 0);
}));
document.addEventListener('submit', e => {
  const f = e.target;
  if (f.classList.contains('setrow')) {
    e.preventDefault();
    const key = f.dataset.key, kgI = $('#kg-' + key), rI = $('#reps-' + key);
    const reps = num(rI.value);
    if (document.activeElement === kgI && !reps) { rI.focus(); return; }
    if (!reps) { rI.focus(); return; }
    commitSet(key, num(kgI.value) || 0, Math.round(reps));
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  } else if (f.id === 'quickForm') {
    e.preventDefault();
    const inp = $('#quickInput'); const text = inp.value.trim(); if (!text) return;
    S.clar = null;
    const cmd = parseCommand(text);
    if (!cmd) { toast('Nicht erkannt. Beispiele: „Latzug 80x12 100x8“ · „statt Latzug Klimmzüge“'); return; }
    inp.value = '';
    const r = runCommand(cmd, text, 'quick');
    if (r.msg) toast(r.msg);
    if (!r.ok && !r.asked) inp.value = text;
  }
});
// Tastatur am Handy: Layout mitschrumpfen lassen und angepinnte Leiste am sichtbaren Bereich halten
(function () {
  try {
    const mv = document.querySelector('meta[name="viewport"]');
    if (mv && !/interactive-widget/.test(mv.content)) mv.content += ',interactive-widget=resizes-content';
  } catch (e) {}
  const vv = window.visualViewport; if (!vv) return;
  let raf = 0;
  const sync = () => { raf = 0; const off = Math.max(0, Math.round(vv.offsetTop)); document.documentElement.style.setProperty('--vvTop', off + 'px'); };
  const q = () => { if (!raf) raf = requestAnimationFrame(sync); };
  vv.addEventListener('resize', q); vv.addEventListener('scroll', q); sync();
})();
document.addEventListener('input', e => {
  const t = e.target;
  const m = t.id && t.id.match(/^(kg|reps)-(.+)$/);
  if (m && findEntry(m[2])) { (S.drafts[m[2]] = S.drafts[m[2]] || {})[m[1]] = t.value; }
  if (t.id === 'libQ') { S.ui.libQ = t.value; renderPlans(); }
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === 'Enter' && t.id && t.id.startsWith('kg-')) { e.preventDefault(); const r = $('#reps-' + t.id.slice(3)); if (r) r.focus(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'progEx') { S.ui.progEx = t.value; saveUi(); drawProgChart(); }
  else if (t.id === 'planSel') { S.ui.editPlanId = t.value; saveUi(); render(); }
  else if (t.id === 'limitsNote') putSettings({limitsNote: t.value.trim()});
  else if (t.id === 'planName') { const v = t.value.trim(); if (v) editPlan(p => { p.name = v; }); }
  else if (t.dataset.f && t.closest('.slot')) { const i = +t.closest('.slot').dataset.si; const f = t.dataset.f; editPlan(p => { const s = p.slots[i]; if (f === 'sets') s.sets = Math.max(1, Math.round(num(t.value) || 3)); else if (f === 'min') s.min = Math.max(0, Math.round(num(t.value) || 0)) || null; else s[f] = t.value.trim(); }); }
  else if (t.id === 'restSec') { const v = Math.round(num(t.value) || 120); putSettings({restSec: Math.min(600, Math.max(15, v))}); }
  else if (t.id === 'bodyW') { const v = num(t.value); if (v) putSettings({bodyweight: Math.round(v * 10) / 10}); }
  else if (t.id === 'profile') putSettings({profile: t.value});
  else if (t.id === 'wkBw' && S.active) { S.active.bw = num(t.value); saveActive(); }
  else if (t.id === 'wkNote' && S.active) { S.active.note = t.value; saveActive(); }
  else if (t.dataset.wf && S.active) { const en = findEntry(t.dataset.key); if (en) { if (t.dataset.wf === 'min') en.min = Math.max(0, Math.round(num(t.value) || 0)) || null; else en.note = t.value.trim(); saveActive(); } }
  else if (t.id === 'importFile' && t.files[0]) {
    const fr = new FileReader();
    fr.onload = () => { try { importText(fr.result); } catch (err) { backupMsg('Import fehlgeschlagen: ' + err.message); } t.value = ''; };
    fr.readAsText(t.files[0]);
  }
});
function applyTheme() { document.documentElement.setAttribute('data-theme', 'dark'); }

/* ---------- Diktat (Spracherkennung des Browsers) ---------- */
function makeSpeech() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  let rec = null, on = false, reason = null; const L = {partial: [], final: [], state: []};
  const emit = (k, v) => L[k].forEach(f => { try { f(v); } catch (e) {} });
  return {
    active: () => on,
    start() {
      return new Promise((res, rej) => {
        try {
          rec = new SR(); rec.lang = 'de-DE'; rec.interimResults = true; rec.continuous = false; reason = null;
          rec.onstart = () => { on = true; emit('state', {state: 'listening'}); res(); };
          rec.onresult = e => { let fin = '', part = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) fin += r[0].transcript; else part += r[0].transcript; } if (part) emit('partial', {text: part}); if (fin) emit('final', {text: fin}); };
          rec.onerror = ev => { reason = (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') ? 'not_granted' : ev.error; if (!on) rej({code: reason}); };
          rec.onend = () => { const was = on; on = false; if (was) emit('state', {state: 'idle', reason: reason || 'stopped'}); };
          rec.start();
        } catch (e) { rej({code: 'unavailable'}); }
      });
    },
    stop() { try { if (rec) rec.stop(); } catch (e) {} return Promise.resolve(); },
    onPartial: f => L.partial.push(f), onFinal: f => L.final.push(f), onState: f => L.state.push(f)
  };
}

/* ---------- Einrichtung (Logbuch-Code) ---------- */
const cloud = () => window.__cloudP || Promise.reject(new Error('Cloud-Modul fehlt'));
function showSetup(step, info) {
  const box = $('#setup'); box.hidden = false; document.body.classList.add('setup-open');
  const logo = '<img class="setup-logo" src="icons/icon-192.png" alt="" width="88" height="88">';
  if (step === 'done') {
    box.innerHTML = '<div class="setup-in">' + logo + '<h1>Dein Logbuch ist bereit</h1><p class="sub">Das ist dein persönlicher Code. Damit kommst du auf jedem Gerät wieder an deine Daten, auch nach einem Handywechsel.</p><button type="button" class="code-big" id="suCopy">' + h(info) + '</button><p class="muted" style="font-size:13px">Antippen kopiert den Code. Du findest ihn später unter Pläne → Logbuch.</p><button class="btn primary big" type="button" id="suGo">Los geht\'s</button></div>';
    $('#suCopy').onclick = () => copyText(info, 'Code kopiert');
    $('#suGo').onclick = () => location.reload();
    return;
  }
  box.innerHTML = '<div class="setup-in">' + logo + '<h1>Gym Logbuch</h1><p class="sub">Training erfassen, Fortschritt sehen. Deine Daten liegen auf diesem Gerät und sicher in der Cloud.</p>' +
    '<button class="btn primary big" type="button" id="suNew">Neues Logbuch anlegen</button>' +
    '<div class="setup-or"><span>oder</span></div>' +
    '<label class="field" for="suCode">Ich habe schon einen Code</label><div class="row" style="gap:8px"><input class="inp grow" id="suCode" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" style="font-size:18px;letter-spacing:.06em;text-transform:uppercase"><button class="btn" type="button" id="suOpen">Öffnen</button></div>' +
    '<div class="muted" id="suMsg" style="font-size:13.5px;min-height:20px;margin-top:12px"></div><p class="muted" style="font-size:12.5px;margin-top:18px">Die Einrichtung braucht einmal Internet, danach funktioniert die App auch offline.</p></div>';
  const msg = t => { $('#suMsg').textContent = t; };
  const busy = on => { $('#suNew').disabled = on; $('#suOpen').disabled = on; };
  $('#suNew').onclick = async () => {
    busy(true); msg('Lege dein Logbuch an …');
    try {
      const C = await cloud(); await C.init();
      const seed = await fetch('seed.json').then(r => r.json());
      const code = await C.createLogbook(seed);
      LS.set('gt.code', code); showSetup('done', code);
    } catch (e) { console.error(e); busy(false); msg('Das hat nicht geklappt (' + ((e && (e.code || e.message)) || 'Fehler') + '). Bist du online?'); }
  };
  $('#suOpen').onclick = async () => {
    const C = await cloud().catch(() => null);
    const code = C ? C.normCode($('#suCode').value) : null;
    if (!code) { msg('Der Code hat 12 Zeichen, z. B. ABCD-EFGH-JKLM.'); return; }
    busy(true); msg('Suche Logbuch …');
    try {
      await C.init();
      if (!(await C.checkCode(code))) { busy(false); msg('Zu diesem Code gibt es kein Logbuch.'); return; }
      LS.set('gt.code', code); location.reload();
    } catch (e) { console.error(e); busy(false); msg('Keine Verbindung (' + ((e && (e.code || e.message)) || 'Fehler') + '). Bitte online erneut versuchen.'); }
  };
  $('#suCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('#suOpen').click(); });
}

let connecting = false;
async function connectCloud() {
  if (S.db || connecting) return;
  connecting = true;
  try {
    const C = await cloud(); await C.init();
    S.db = C.makeDb(CODE); subscribe(); flush();
  } catch (e) { console.warn('Cloud nicht erreichbar', e); S.syncErr = 'offline'; setTimeout(connectCloud, 30000); }
  connecting = false; updateSync(); scheduleRender();
}
window.addEventListener('online', () => connectCloud());

/* ---------- Boot ---------- */
applyTheme();
if (S.ui.tab === 'coach') S.ui.tab = 'train';
S.ui.hub = 'main'; // Zentrale startet immer mit der Übersicht
{ const sp = makeSpeech(); if (sp) initDictation(sp); }
if (!CODE) showSetup();
else { render(); updateSync(); connectCloud(); }
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
window.__gt = {S, parseCommand, parseSets, resolveExercise, importText};
})();
