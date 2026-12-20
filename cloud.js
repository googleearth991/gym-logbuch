// Cloud-Anbindung: Firebase (anonyme Anmeldung + Firestore mit Offline-Speicher).
// Stellt app.js dieselbe Schnittstelle bereit wie früher die Artifact-Datenbank:
//   db.doc('workouts/<id>').set(data) / .delete() / .onSnapshot(fn, err)
//   db.collection('workouts').onSnapshot(fn, err)
// Alles liegt unter logs/<Logbuch-Code>/… – jedes Logbuch ist eine eigene, private Datenbank.
import { FIREBASE_CONFIG } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.0/';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O/1/I
let F = null, initP = null;

async function init() {
  if (F) return F;
  if (initP) return initP;
  initP = (async () => {
    const [app, auth, fs] = await Promise.all([
      import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js'),
    ]);
    const a = app.getApps().length ? app.getApp() : app.initializeApp(FIREBASE_CONFIG); // bei Neuversuch wiederverwenden
    const au = auth.getAuth(a);
    await new Promise((res) => { const un = auth.onAuthStateChanged(au, () => { un(); res(); }); });
    if (!au.currentUser) await auth.signInAnonymously(au);
    const db = fs.initializeFirestore(a, {
      ignoreUndefinedProperties: true,
      localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }),
    });
    F = { fs, db, uid: au.currentUser.uid };
    return F;
  })();
  try { return await initP; } catch (e) { initP = null; throw e; }
}

// Firestore-Fehlercodes in die Schreibweise der App übersetzen (invalid-argument → invalid_argument)
const fixErr = (e) => { const err = e || {}; return { code: String(err.code || 'error').replace(/-/g, '_'), message: err.message || String(e) }; };
const wrapDoc = (d) => ({ id: d.id, exists: d.exists(), data: () => d.data(), metadata: d.metadata });

function makeDb(code) {
  const { fs, db } = F;
  const ref = (path) => fs.doc(db, 'logs', code, ...path.split('/'));
  const inflight = new Map(); // gleiche Schreibvorgänge nicht mehrfach puffern, solange offline
  return {
    code,
    doc(path) {
      const r = ref(path);
      return {
        set(data) {
          const js = JSON.stringify(data), cur = inflight.get(path);
          if (cur && cur.js === js) return cur.p;
          const p = fs.setDoc(r, data).catch((e) => { throw fixErr(e); })
            .finally(() => { if (inflight.get(path) && inflight.get(path).p === p) inflight.delete(path); });
          inflight.set(path, { js, p });
          return p;
        },
        delete() {
          const cur = inflight.get(path);
          if (cur && cur.js === '__del') return cur.p;
          const p = fs.deleteDoc(r).catch((e) => { throw fixErr(e); })
            .finally(() => { if (inflight.get(path) && inflight.get(path).p === p) inflight.delete(path); });
          inflight.set(path, { js: '__del', p });
          return p;
        },
        onSnapshot(fn, err) {
          return fs.onSnapshot(r, { includeMetadataChanges: true }, (d) => fn(wrapDoc(d)), (e) => err && err(fixErr(e)));
        },
      };
    },
    collection(c) {
      const col = fs.collection(db, 'logs', code, c);
      return {
        onSnapshot(fn, err) {
          return fs.onSnapshot(col, { includeMetadataChanges: true },
            (s) => fn({ docs: s.docs.map(wrapDoc), metadata: s.metadata }), (e) => err && err(fixErr(e)));
        },
      };
    },
  };
}

function newCode() {
  const b = new Uint8Array(12); crypto.getRandomValues(b);
  const s = Array.from(b, (x) => ALPHA[x % 32]).join('');
  return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8, 12);
}
export function normCode(raw) {
  const t = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (t.length !== 12 || [...t].some((ch) => !ALPHA.includes(ch))) return null;
  return t.slice(0, 4) + '-' + t.slice(4, 8) + '-' + t.slice(8, 12);
}
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), ms))]);

// Gibt es ein Logbuch mit diesem Code? (braucht Internet)
async function checkCode(code) {
  await init();
  const d = await withTimeout(F.fs.getDocFromServer(F.fs.doc(F.db, 'logs', code)), 15000);
  return d.exists();
}

// Neues Logbuch anlegen und mit Startdaten (Übungen, Pläne, Einstellungen) füllen
async function createLogbook(seed) {
  await init();
  const { fs, db, uid } = F;
  let code = newCode();
  for (let i = 0; i < 3 && (await checkCode(code)); i++) code = newCode();
  await withTimeout(fs.setDoc(fs.doc(db, 'logs', code), { app: 'gym-logbuch', createdAt: Date.now(), createdBy: uid }), 20000);
  const ops = [];
  Object.entries(seed.exercises || {}).forEach(([id, d]) => ops.push(['exercises', id, d]));
  Object.entries(seed.plans || {}).forEach(([id, d]) => ops.push(['plans', id, d]));
  if (seed.settings) ops.push(['settings', 'main', seed.settings]);
  for (let i = 0; i < ops.length; i += 400) {
    const b = fs.writeBatch(db);
    ops.slice(i, i + 400).forEach(([c, id, d]) => b.set(fs.doc(db, 'logs', code, c, id), d));
    await withTimeout(b.commit(), 30000);
  }
  return code;
}

window.GymCloud = { init, makeDb: (code) => makeDb(code), checkCode, createLogbook, normCode, uid: () => F && F.uid };
if (window.__cloudReady) window.__cloudReady(window.GymCloud);
